import type {
  GooglePlacePhotoItem,
  GooglePlaceReviewItem,
  GooglePlaceRichDetails,
  OsmPlace,
  PlaceCategory,
} from '../types/osm';
import { calculateDistanceKm, sanitizeExternalUrl } from './osm/overpass';
import {
  canConsumeGoogleQuota,
  consumeGoogleQuota,
  isGoogleShutoffActive,
  tripMonthlyGoogleShutoff,
} from './googleQuotaGuard';

// In-memory session deduplication only (never persisted to localStorage to respect GMP caching terms)
const nearbyMemoryCache = new window.Map<string, OsmPlace[]>();
const nearbyInFlight = new window.Map<string, Promise<OsmPlace[]>>();
const detailsMemoryCache = new window.Map<string, GooglePlaceRichDetails | null>();
const detailsInFlight = new window.Map<string, Promise<GooglePlaceRichDetails | null>>();
const latchedFailedKeys = new Set<string>();

export function isGoogleMapsApiKeyConfigured(): boolean {
  if (String(import.meta.env.VITE_DISABLE_GOOGLE_MAPS || '').trim().toLowerCase() === 'true') {
    return false;
  }
  const key = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  return key.length > 10 && key !== 'GOOGLE_MAPS_API_KEY';
}

export function getGoogleMapsApiKey(): string {
  return (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
}

export function isGoogleQuotaExhausted(): boolean {
  return isGoogleShutoffActive();
}

export function markGoogleQuotaExhausted(): void {
  tripMonthlyGoogleShutoff('api_quota', true);
}

function inspectAndHandleApiError(err: unknown, requestKey?: string): 'quota' | 'field_or_perm' | 'fatal' | 'other' {
  const msg = err instanceof Error ? err.message : String(err || '');
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? String((err as { status?: unknown }).status ?? '')
      : '';
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const combined = `${msg} ${status} ${code}`;

  if (
    /429|RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT|OverQuotaMapError|QuotaExceededError|quota/i.test(
      combined
    )
  ) {
    tripMonthlyGoogleShutoff('api_quota', true);
    if (requestKey) latchedFailedKeys.add(requestKey);
    return 'quota';
  }

  if (/BillingNotEnabled|RefererNotAllowed|InvalidKey|ApiNotActivated/i.test(combined)) {
    tripMonthlyGoogleShutoff('billing_disabled', true);
    if (requestKey) latchedFailedKeys.add(requestKey);
    return 'fatal';
  }

  if (/403|400|PERMISSION_DENIED|REQUEST_DENIED|INVALID_ARGUMENT|INVALID_REQUEST|field/i.test(combined)) {
    return 'field_or_perm';
  }

  return 'other';
}

function extractLocationLatLng(
  loc: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined
): { lat: number; lng: number } | null {
  if (!loc) return null;
  if (typeof (loc as google.maps.LatLng).lat === 'function') {
    const lat = (loc as google.maps.LatLng).lat();
    const lng = (loc as google.maps.LatLng).lng();
    if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
    return null;
  }
  const lit = loc as google.maps.LatLngLiteral;
  if (typeof lit.lat === 'number' && typeof lit.lng === 'number') {
    return { lat: lit.lat, lng: lit.lng };
  }
  return null;
}

function classifyGooglePlace(
  name: string,
  primaryType?: string | null,
  types?: string[] | null,
  primaryTypeDisplayName?: string | null,
  editorialSummary?: string | null
): {
  primaryCategory: Exclude<PlaceCategory, 'all'>;
  matchingCategories: Exclude<PlaceCategory, 'all'>[];
  tagLabel: string;
  rawTag: string;
} | null {
  const typeSet = new Set<string>([
    ...(types || []).map((t) => t.toLowerCase()),
    ...(primaryType ? [primaryType.toLowerCase()] : []),
  ]);

  const combined = `${name} ${primaryTypeDisplayName || ''} ${editorialSummary || ''}`.toLowerCase();
  const mentionsSafari =
    /safari|leopard|wildlife|sanctuary|jungle|conservation|gypsy|panther/.test(combined);
  const mentionsResort =
    /resort|retreat|palace|lodge|villa|farm\s*stay|farmstay|spa|heritage|gar[h]|kothi|bungalow|sanctuary/.test(
      combined
    );
  const mentionsCamp = /\bcamp\b|camping|tent|tented|glamping|wilderness/.test(combined);
  const mentionsHotel =
    /hotel|guest\s*house|homestay|motel|inn|niwas|haveli|castle|stay|cottage|rooms|residency|palace/.test(
      combined
    );
  const mentionsDining = /restaurant|dhaba|cafe|bistro|kitchen|eatery|dining|bhojnalaya/.test(
    combined
  );
  const mentionsAttraction =
    /dam|view\s*point|hill|temple|lake|reservoir|fort|park|point|falls|waterfall/.test(combined);

  const isLodgingType =
    typeSet.has('resort_hotel') ||
    typeSet.has('hotel') ||
    typeSet.has('lodging') ||
    typeSet.has('bed_and_breakfast') ||
    typeSet.has('guest_house') ||
    typeSet.has('motel') ||
    typeSet.has('hostel') ||
    typeSet.has('cottage') ||
    typeSet.has('farmstay') ||
    typeSet.has('inn') ||
    typeSet.has('extended_stay_hotel') ||
    typeSet.has('private_guest_room');
  const isCampType = typeSet.has('campground') || typeSet.has('camping_cabin') || typeSet.has('rv_park');
  const isFoodType =
    typeSet.has('restaurant') ||
    typeSet.has('cafe') ||
    typeSet.has('indian_restaurant') ||
    typeSet.has('vegetarian_restaurant') ||
    typeSet.has('fast_food_restaurant') ||
    typeSet.has('coffee_shop');
  const isNatureOrAttractionType =
    typeSet.has('tourist_attraction') ||
    typeSet.has('national_park') ||
    typeSet.has('wildlife_park') ||
    typeSet.has('wildlife_refuge') ||
    typeSet.has('park') ||
    typeSet.has('hiking_area') ||
    typeSet.has('historical_landmark') ||
    typeSet.has('observation_deck');
  const isTourAgency = typeSet.has('tour_agency') || typeSet.has('travel_agency');

  // Exclude unrelated civic/commercial spots (banks, schools, hospitals, petrol pumps)
  if (
    !isLodgingType &&
    !isCampType &&
    !isFoodType &&
    !isNatureOrAttractionType &&
    !(isTourAgency && mentionsSafari) &&
    !mentionsSafari &&
    !mentionsResort &&
    !mentionsCamp &&
    !mentionsHotel &&
    !mentionsDining &&
    !mentionsAttraction
  ) {
    return null;
  }

  let primaryCategory: Exclude<PlaceCategory, 'all'> = 'hotels';
  const matching = new Set<Exclude<PlaceCategory, 'all'>>();

  if (typeSet.has('resort_hotel') || (isLodgingType && mentionsResort)) {
    primaryCategory = 'resorts';
    matching.add('resorts');
    matching.add('hotels');
  } else if (isCampType || (mentionsCamp && !mentionsDining)) {
    primaryCategory = 'camping';
    matching.add('camping');
    if (isLodgingType || mentionsResort) matching.add('resorts');
  } else if (
    (mentionsSafari && (isTourAgency || isNatureOrAttractionType || !isLodgingType)) ||
    typeSet.has('wildlife_park') ||
    typeSet.has('wildlife_refuge')
  ) {
    primaryCategory = 'safari';
    matching.add('safari');
  } else if (isLodgingType || mentionsHotel) {
    primaryCategory = 'hotels';
    matching.add('hotels');
  } else if (isFoodType || mentionsDining) {
    primaryCategory = 'restaurants';
    matching.add('restaurants');
  } else if (isNatureOrAttractionType || mentionsAttraction) {
    primaryCategory = 'tourist_places';
    matching.add('tourist_places');
  } else if (mentionsResort) {
    primaryCategory = 'resorts';
    matching.add('resorts');
    matching.add('hotels');
  } else {
    primaryCategory = 'tourist_places';
    matching.add('tourist_places');
  }

  if (mentionsSafari) matching.add('safari');
  if (mentionsResort) {
    matching.add('resorts');
    matching.add('hotels');
  }
  if (mentionsCamp) matching.add('camping');
  if (isFoodType || mentionsDining) matching.add('restaurants');
  if (isNatureOrAttractionType) matching.add('tourist_places');

  const tagLabel =
    primaryTypeDisplayName?.trim() ||
    (primaryCategory === 'resorts'
      ? 'Resort'
      : primaryCategory === 'camping'
        ? 'Camp'
        : primaryCategory === 'safari'
          ? 'Safari & Wildlife'
          : primaryCategory === 'restaurants'
            ? 'Restaurant'
            : primaryCategory === 'tourist_places'
              ? 'Tourist Place'
              : 'Hotel');

  return {
    primaryCategory,
    matchingCategories: Array.from(matching),
    tagLabel,
    rawTag: primaryType ? `google:${primaryType}` : 'google:place',
  };
}

function mapGooglePlaceToOsmPlace(
  place: google.maps.places.Place,
  centerLat: number,
  centerLng: number
): OsmPlace | null {
  const name = (place.displayName || '').trim();
  const coords = extractLocationLatLng(place.location);
  if (!name || !coords) return null;
  const id = place.id || `${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${coords.lat.toFixed(4)}_${coords.lng.toFixed(4)}`;

  const classified = classifyGooglePlace(
    name,
    place.primaryType,
    place.types,
    place.primaryTypeDisplayName,
    place.editorialSummary
  );
  if (!classified) return null;

  const distanceKm = calculateDistanceKm(centerLat, centerLng, coords.lat, coords.lng);
  const weekdayHours = place.regularOpeningHours?.weekdayDescriptions;
  const openingHours =
    weekdayHours && weekdayHours.length > 0 ? weekdayHours[0] : undefined;

  return {
    id: `gmaps/${id}`,
    osmType: 'node',
    osmId: 0,
    name,
    isUnnamed: false,
    primaryCategory: classified.primaryCategory,
    matchingCategories: classified.matchingCategories,
    osmTagLabel: classified.tagLabel,
    rawOsmTag: classified.rawTag,
    lat: coords.lat,
    lng: coords.lng,
    distanceKm,
    address: place.formattedAddress || undefined,
    phone: place.nationalPhoneNumber || place.internationalPhoneNumber || undefined,
    website: sanitizeExternalUrl(place.websiteURI || undefined),
    openingHours,
    weekdayHours,
    editorialSummary: place.editorialSummary || undefined,
    description: place.editorialSummary || undefined,
    osmUrl:
      place.googleMapsURI ||
      `https://www.google.com/maps/search/?api=1&query=${coords.lat.toFixed(6)},${coords.lng.toFixed(6)}`,
    source: 'google',
    googlePlaceId: id,
    googleMapsUri: place.googleMapsURI || undefined,
    rating: typeof place.rating === 'number' ? place.rating : undefined,
    userRatingCount:
      typeof place.userRatingCount === 'number' ? place.userRatingCount : undefined,
    businessStatus: place.businessStatus ? String(place.businessStatus) : undefined,
    googleTypes: place.types ? [...place.types] : undefined,
  };
}

// Full search fields (includes ratings, contact & hours where permitted by the active key)
const SEARCH_FIELDS = [
  'id',
  'displayName',
  'location',
  'formattedAddress',
  'primaryType',
  'primaryTypeDisplayName',
  'types',
  'rating',
  'userRatingCount',
  'nationalPhoneNumber',
  'websiteURI',
  'googleMapsURI',
  'businessStatus',
  'regularOpeningHours',
];

// Universal fallback fields supported on every Places API (New) key tier (including Demo Keys)
const SAFE_SEARCH_FIELDS = [
  'id',
  'displayName',
  'location',
  'formattedAddress',
  'primaryType',
  'primaryTypeDisplayName',
  'types',
  'googleMapsURI',
  'businessStatus',
];

// Minimal fields from official Place.searchNearby / Place.searchByText documentation
const MINIMAL_SEARCH_FIELDS = [
  'displayName',
  'location',
  'formattedAddress',
  'googleMapsURI',
];

/**
 * Queries Places API (New) via Maps JS SDK (`Place.searchNearby` + `Place.searchByText`)
 * to enrich areas where OpenStreetMap has sparse rural coverage (e.g. Bijapur, Bera, Sena).
 * Uses `Place` class from `useMapsLibrary('places')` — zero legacy APIs, zero CORS issues.
 */
export async function fetchGooglePlacesNearby(
  placesLib: google.maps.PlacesLibrary,
  options: {
    lat: number;
    lng: number;
    radiusMeters: number;
    areaLabel: string;
    lang?: 'en' | 'hi';
    forceRefresh?: boolean;
  }
): Promise<OsmPlace[]> {
  if (!isGoogleMapsApiKeyConfigured() || isGoogleShutoffActive()) {
    return [];
  }

  const { lat, lng, radiusMeters, areaLabel, lang = 'en', forceRefresh = false } = options;
  const safeRadius = Math.max(2000, Math.min(radiusMeters, 50000));
  const requestKey = `gnearby_${lat.toFixed(2)}_${lng.toFixed(2)}_${Math.round(safeRadius / 1000)}_${lang}`;

  if (latchedFailedKeys.has(requestKey) && !forceRefresh) {
    return [];
  }

  if (!forceRefresh) {
    const cached = nearbyMemoryCache.get(requestKey);
    if (cached) return cached;
    const active = nearbyInFlight.get(requestKey);
    if (active) return active;
  }

  const promise = (async (): Promise<OsmPlace[]> => {
    const { Place } = placesLib;
    const language = lang === 'hi' ? 'hi' : 'en';
    const shortArea = areaLabel.split(',')[0]?.trim() || 'Jawai';
    const maxAllowedKm = (safeRadius / 1000) * 1.25;

    const mergedById = new window.Map<string, OsmPlace>();

    const addPlaces = (items: google.maps.places.Place[] | undefined) => {
      if (!Array.isArray(items)) return;
      for (const raw of items) {
        const mapped = mapGooglePlaceToOsmPlace(raw, lat, lng);
        if (!mapped) continue;
        if (typeof mapped.distanceKm === 'number' && mapped.distanceKm > maxAllowedKm) {
          continue;
        }
        if (!mergedById.has(mapped.id)) {
          mergedById.set(mapped.id, mapped);
        }
      }
    };

    // Call 1: Nearby Search (New) for lodging, resorts, camps, restaurants & attractions
    if (consumeGoogleQuota('placesSearch')) {
      const nearbyBase = {
        locationRestriction: {
          center: { lat, lng },
          radius: safeRadius,
        },
        includedTypes: [
          'hotel',
          'resort_hotel',
          'lodging',
          'campground',
          'bed_and_breakfast',
          'guest_house',
          'restaurant',
          'cafe',
          'tourist_attraction',
        ],
        maxResultCount: 20,
        language,
        region: 'in',
      };
      try {
        const nearbyRes = await Place.searchNearby({
          ...nearbyBase,
          fields: SEARCH_FIELDS,
        });
        addPlaces(nearbyRes?.places);
      } catch (err) {
        const kind = inspectAndHandleApiError(err, requestKey);
        if (kind === 'quota' || kind === 'fatal') return [];
        try {
          const fallbackRes = await Place.searchNearby({
            ...nearbyBase,
            fields: SAFE_SEARCH_FIELDS,
          });
          addPlaces(fallbackRes?.places);
        } catch (err2) {
          const kind2 = inspectAndHandleApiError(err2, requestKey);
          if (kind2 === 'quota' || kind2 === 'fatal') return [];
          try {
            const minimalRes = await Place.searchNearby({
              locationRestriction: nearbyBase.locationRestriction,
              includedPrimaryTypes: ['hotel', 'resort_hotel', 'lodging', 'restaurant', 'tourist_attraction'],
              maxResultCount: 20,
              fields: MINIMAL_SEARCH_FIELDS,
            });
            addPlaces(minimalRes?.places);
          } catch (err3) {
            const kind3 = inspectAndHandleApiError(err3, requestKey);
            if (kind3 === 'quota' || kind3 === 'fatal') return [];
          }
        }
      }
    }

    // Call 2: Text Search (New) when Call 1 found fewer than 12 places
    if (!isGoogleShutoffActive() && mergedById.size < 12 && consumeGoogleQuota('placesSearch')) {
      const textBase = {
        textQuery: `hotel resort leopard camp safari near ${shortArea} Jawai Rajasthan`,
        locationBias: {
          center: { lat, lng },
          radius: safeRadius,
        },
        maxResultCount: 20,
        language,
        region: 'in',
      };
      try {
        const textRes = await Place.searchByText({
          ...textBase,
          fields: SEARCH_FIELDS,
        });
        addPlaces(textRes?.places);
      } catch (err) {
        const kind = inspectAndHandleApiError(err, requestKey);
        if ((kind === 'quota' || kind === 'fatal') && mergedById.size === 0) return [];
        try {
          const fallbackText = await Place.searchByText({
            ...textBase,
            fields: SAFE_SEARCH_FIELDS,
          });
          addPlaces(fallbackText?.places);
        } catch (err2) {
          const kind2 = inspectAndHandleApiError(err2, requestKey);
          if ((kind2 === 'quota' || kind2 === 'fatal') && mergedById.size === 0) return [];
          try {
            const minimalText = await Place.searchByText({
              textQuery: textBase.textQuery,
              locationBias: { lat, lng },
              maxResultCount: 20,
              fields: MINIMAL_SEARCH_FIELDS,
            });
            addPlaces(minimalText?.places);
          } catch (err3) {
            const kind3 = inspectAndHandleApiError(err3, requestKey);
            if ((kind3 === 'quota' || kind3 === 'fatal') && mergedById.size === 0) return [];
          }
        }
      }
    }

    const results = Array.from(mergedById.values()).sort(
      (a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999)
    );

    if (results.length > 0) {
      nearbyMemoryCache.set(requestKey, results);
    }
    return results;
  })().finally(() => {
    nearbyInFlight.delete(requestKey);
  });

  nearbyInFlight.set(requestKey, promise);
  return promise;
}

function normalizePlaceName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(the|hotel|resort|resorts|camp|camps|jawai|bera|rajasthan|pvt|ltd|and)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Merges OpenStreetMap places (kept first) with Google Maps Places (deduplicated).
 * Enriches matching OSM records with Google ratings, phone, website, and place ID.
 */
export function mergeOsmAndGooglePlaces(
  osmPlaces: OsmPlace[],
  googlePlaces: OsmPlace[]
): OsmPlace[] {
  const result: OsmPlace[] = osmPlaces.map((p) => ({
    ...p,
    source: p.source || 'osm',
  }));

  for (const gPlace of googlePlaces) {
    const gNorm = normalizePlaceName(gPlace.name);

    const existingIdx = result.findIndex((existing) => {
      if (existing.googlePlaceId && existing.googlePlaceId === gPlace.googlePlaceId) {
        return true;
      }
      const eNorm = normalizePlaceName(existing.name);
      const distKm = calculateDistanceKm(existing.lat, existing.lng, gPlace.lat, gPlace.lng);
      if (gNorm && eNorm && (gNorm === eNorm || gNorm.includes(eNorm) || eNorm.includes(gNorm))) {
        return distKm <= 1.2;
      }
      if (distKm <= 0.12 && existing.primaryCategory === gPlace.primaryCategory) {
        return true;
      }
      return false;
    });

    if (existingIdx !== -1) {
      const existing = result[existingIdx];
      const mergedCategories = Array.from(
        new Set([...existing.matchingCategories, ...gPlace.matchingCategories])
      );
      result[existingIdx] = {
        ...existing,
        source: 'hybrid',
        matchingCategories: mergedCategories,
        googlePlaceId: gPlace.googlePlaceId,
        googleMapsUri: gPlace.googleMapsUri,
        rating: gPlace.rating ?? existing.rating,
        userRatingCount: gPlace.userRatingCount ?? existing.userRatingCount,
        businessStatus: gPlace.businessStatus ?? existing.businessStatus,
        address: existing.address || gPlace.address,
        phone: existing.phone || gPlace.phone,
        website: existing.website || gPlace.website,
        openingHours: existing.openingHours || gPlace.openingHours,
        weekdayHours: gPlace.weekdayHours || existing.weekdayHours,
        editorialSummary: gPlace.editorialSummary || existing.editorialSummary,
        description: existing.description || gPlace.description,
        googleTypes: gPlace.googleTypes || existing.googleTypes,
      };
    } else {
      result.push(gPlace);
    }
  }

  return result.sort((a, b) => {
    if (a.isUnnamed !== b.isUnnamed) return a.isUnnamed ? 1 : -1;
    return (a.distanceKm ?? 999) - (b.distanceKm ?? 999);
  });
}

function buildAmenitiesList(place: google.maps.places.Place, lang: 'en' | 'hi'): string[] {
  const amenities: string[] = [];
  const isHi = lang === 'hi';

  const parking = place.parkingOptions;
  if (parking) {
    if (parking.hasFreeParkingLot || parking.hasFreeStreetParking || parking.hasFreeGarageParking) {
      amenities.push(isHi ? 'निःशुल्क पार्किंग उपलब्ध' : 'Free parking available');
    } else if (parking.hasValetParking || parking.hasPaidParkingLot) {
      amenities.push(isHi ? 'पार्किंग सुविधा उपलब्ध' : 'Parking available');
    }
  }

  const acc = place.accessibilityOptions;
  if (acc) {
    if (acc.hasWheelchairAccessibleEntrance) {
      amenities.push(isHi ? 'व्हीलचेयर सुलभ प्रवेश' : 'Wheelchair-accessible entrance');
    }
    if (acc.hasWheelchairAccessibleParking) {
      amenities.push(isHi ? 'व्हीलचेयर पार्किंग' : 'Wheelchair-accessible parking');
    }
  }

  if (place.isGoodForChildren) {
    amenities.push(isHi ? 'परिवार और बच्चों के लिए उपयुक्त' : 'Family & kid friendly');
  }
  if (place.isGoodForGroups) {
    amenities.push(isHi ? 'समूहों (Groups) के लिए उपयुक्त' : 'Good for groups');
  }
  if (place.hasOutdoorSeating) {
    amenities.push(isHi ? 'खुले में बैठने की व्यवस्था (Outdoor seating)' : 'Outdoor seating');
  }
  if (place.isReservable) {
    amenities.push(isHi ? 'एडवांस बुकिंग / रिज़र्वेशन उपलब्ध' : 'Accepts reservations');
  }
  if (place.hasDineIn) {
    amenities.push(isHi ? 'डाइन-इन (Dine-in) सुविधा' : 'Dine-in available');
  }
  if (place.servesBreakfast) {
    amenities.push(isHi ? 'नाश्ता (Breakfast) उपलब्ध' : 'Serves breakfast');
  }
  if (place.servesLunch) {
    amenities.push(isHi ? 'लंच उपलब्ध' : 'Serves lunch');
  }
  if (place.servesDinner) {
    amenities.push(isHi ? 'डिनर उपलब्ध' : 'Serves dinner');
  }
  if (place.servesVegetarianFood) {
    amenities.push(isHi ? 'शाकाहारी भोजन (Vegetarian) उपलब्ध' : 'Vegetarian food options');
  }
  if (place.allowsDogs) {
    amenities.push(isHi ? 'पेट-फ्रेंडली (Pets allowed)' : 'Pet-friendly');
  }

  return amenities;
}

const CORE_DETAIL_FIELDS = [
  'id',
  'displayName',
  'formattedAddress',
  'nationalPhoneNumber',
  'internationalPhoneNumber',
  'websiteURI',
  'googleMapsURI',
  'rating',
  'userRatingCount',
  'businessStatus',
  'primaryTypeDisplayName',
  'editorialSummary',
  'regularOpeningHours',
  'accessibilityOptions',
  'parkingOptions',
  'allowsDogs',
  'isGoodForChildren',
  'isGoodForGroups',
  'hasOutdoorSeating',
  'isReservable',
  'hasDineIn',
  'servesBreakfast',
  'servesLunch',
  'servesDinner',
  'servesVegetarianFood',
];

const SAFE_DETAIL_FIELDS = [
  'id',
  'displayName',
  'formattedAddress',
  'nationalPhoneNumber',
  'websiteURI',
  'googleMapsURI',
  'rating',
  'userRatingCount',
  'businessStatus',
  'primaryTypeDisplayName',
  'regularOpeningHours',
];

const BASIC_DETAIL_FIELDS = [
  'id',
  'displayName',
  'formattedAddress',
  'googleMapsURI',
  'businessStatus',
  'primaryTypeDisplayName',
];

/**
 * Fetches rich on-site place details (summary, ratings, phone, website, weekly hours,
 * amenities, and photos/reviews when permitted by the active API key) using Places API (New).
 */
export async function fetchGooglePlaceDetails(
  placesLib: google.maps.PlacesLibrary,
  place: OsmPlace,
  lang: 'en' | 'hi' = 'en',
  forceRefresh = false
): Promise<GooglePlaceRichDetails | null> {
  if (
    !isGoogleMapsApiKeyConfigured() ||
    isGoogleShutoffActive() ||
    !canConsumeGoogleQuota('placeDetails') ||
    place.isDemo
  ) {
    return null;
  }

  const cacheKey = `gdetail_${place.googlePlaceId || place.id}_${lang}`;
  if (latchedFailedKeys.has(cacheKey) && !forceRefresh) {
    return null;
  }

  if (!forceRefresh) {
    if (detailsMemoryCache.has(cacheKey)) {
      return detailsMemoryCache.get(cacheKey) ?? null;
    }
    const active = detailsInFlight.get(cacheKey);
    if (active) return active;
  }

  const promise = (async (): Promise<GooglePlaceRichDetails | null> => {
    const { Place } = placesLib;
    const language = lang === 'hi' ? 'hi' : 'en';

    try {
      let targetPlace: google.maps.places.Place | null = null;

      if (place.googlePlaceId) {
        targetPlace = new Place({
          id: place.googlePlaceId,
          requestedLanguage: language,
          requestedRegion: 'IN',
        });
      } else if (consumeGoogleQuota('placesSearch')) {
        // Resolve OSM place to its Google Place ID via bounded Text Search (New)
        const query = `${place.name} ${place.address || 'Jawai Rajasthan'}`.trim();
        const searchRes = await Place.searchByText({
          textQuery: query,
          fields: ['id', 'displayName', 'location'],
          locationBias: {
            center: { lat: place.lat, lng: place.lng },
            radius: 2500,
          },
          maxResultCount: 1,
          language,
          region: 'IN',
        });
        const candidate = searchRes?.places?.[0];
        if (candidate?.id) {
          const coords = extractLocationLatLng(candidate.location);
          const distKm = coords
            ? calculateDistanceKm(place.lat, place.lng, coords.lat, coords.lng)
            : 0;
          // Only attach if reasonably close (< 5 km) so we never show wrong place info
          if (distKm <= 5) {
            targetPlace = new Place({
              id: candidate.id,
              requestedLanguage: language,
              requestedRegion: 'IN',
            });
          }
        }
      }

      if (!targetPlace || !consumeGoogleQuota('placeDetails')) {
        detailsMemoryCache.set(cacheKey, null);
        return null;
      }

      // 1. Fetch rich details with graceful field-tier fallback so Demo Keys never fail
      try {
        await targetPlace.fetchFields({ fields: CORE_DETAIL_FIELDS });
      } catch (err) {
        const kind = inspectAndHandleApiError(err, cacheKey);
        if (kind === 'quota' || kind === 'fatal') return null;
        try {
          await targetPlace.fetchFields({ fields: SAFE_DETAIL_FIELDS });
        } catch (err2) {
          const kind2 = inspectAndHandleApiError(err2, cacheKey);
          if (kind2 === 'quota' || kind2 === 'fatal') return null;
          await targetPlace.fetchFields({ fields: BASIC_DETAIL_FIELDS });
        }
      }

      let isOpenNow: boolean | undefined;
      try {
        if (typeof targetPlace.isOpen === 'function') {
          const openResult = await targetPlace.isOpen();
          if (typeof openResult === 'boolean') {
            isOpenNow = openResult;
          }
        }
      } catch {
        // Optional open-now check
      }

      // 2. Optionally attempt photos & reviews in an isolated catch
      // (Demo Key excludes photos & reviews; fail silently without triggering quota alerts)
      const photos: GooglePlacePhotoItem[] = [];
      const reviews: GooglePlaceReviewItem[] = [];
      try {
        await targetPlace.fetchFields({ fields: ['photos', 'reviews'] });
        if (Array.isArray(targetPlace.photos)) {
          for (const photo of targetPlace.photos.slice(0, 6)) {
            const uri = photo.getURI({ maxWidth: 800, maxHeight: 500 });
            if (uri) {
              const attr = photo.authorAttributions?.[0];
              photos.push({
                uri,
                authorName: attr?.displayName || undefined,
                authorUri: sanitizeExternalUrl(attr?.uri || undefined),
              });
            }
          }
        }
        if (Array.isArray(targetPlace.reviews)) {
          for (const rev of targetPlace.reviews.slice(0, 5)) {
            const text = (rev.text || '').trim();
            if (!text) continue;
            reviews.push({
              authorName: rev.authorAttribution?.displayName || (lang === 'hi' ? 'यात्री' : 'Guest'),
              authorUri: sanitizeExternalUrl(rev.authorAttribution?.uri || undefined),
              rating: typeof rev.rating === 'number' ? rev.rating : undefined,
              relativeTime: rev.relativePublishTimeDescription || undefined,
              text: text.slice(0, 420),
            });
          }
        }
      } catch {
        // Silently ignore if active key tier does not include photos/reviews
      }

      const details: GooglePlaceRichDetails = {
        placeId: targetPlace.id,
        displayName: targetPlace.displayName || undefined,
        formattedAddress: targetPlace.formattedAddress || undefined,
        nationalPhoneNumber: targetPlace.nationalPhoneNumber || undefined,
        internationalPhoneNumber: targetPlace.internationalPhoneNumber || undefined,
        websiteUri: sanitizeExternalUrl(targetPlace.websiteURI || undefined),
        googleMapsUri: sanitizeExternalUrl(targetPlace.googleMapsURI || undefined),
        rating: typeof targetPlace.rating === 'number' ? targetPlace.rating : undefined,
        userRatingCount:
          typeof targetPlace.userRatingCount === 'number'
            ? targetPlace.userRatingCount
            : undefined,
        businessStatus: targetPlace.businessStatus
          ? String(targetPlace.businessStatus)
          : undefined,
        primaryTypeDisplayName: targetPlace.primaryTypeDisplayName || undefined,
        editorialSummary: targetPlace.editorialSummary || undefined,
        weekdayDescriptions: targetPlace.regularOpeningHours?.weekdayDescriptions
          ? [...targetPlace.regularOpeningHours.weekdayDescriptions]
          : undefined,
        isOpenNow,
        amenities: buildAmenitiesList(targetPlace, lang),
        photos,
        reviews,
      };

      detailsMemoryCache.set(cacheKey, details);
      return details;
    } catch (err) {
      inspectAndHandleApiError(err, cacheKey);
      return null;
    }
  })().finally(() => {
    detailsInFlight.delete(cacheKey);
  });

  detailsInFlight.set(cacheKey, promise);
  return promise;
}
