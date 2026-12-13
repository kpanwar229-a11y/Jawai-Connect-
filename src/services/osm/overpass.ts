import type { OsmPlace, PlaceCategory } from '../../types/osm';

export const JAWAI_DAM_CENTER = {
  label: 'Jawai Dam Region, Rajasthan',
  lat: 25.0938,
  lng: 73.1518,
  zoom: 11,
  radiusMeters: 25000,
};

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://z.overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

const NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search';

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes polite client cache
const CACHE_PREFIX = 'jawai_connect_osm_v2_';
const memoryCache = new Map<
  string,
  { timestamp: number; places: OsmPlace[]; source: 'overpass' | 'nominatim' | 'hybrid' }
>();

let lastOverpassRequestAt = 0;

interface RawOverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface RawOverpassResponse {
  elements?: RawOverpassElement[];
  error?: string;
  remark?: string;
}

interface RawNominatimPoi {
  place_id: number | string;
  osm_type?: 'node' | 'way' | 'relation';
  osm_id?: number;
  lat: string;
  lon: string;
  category?: string;
  type?: string;
  name?: string;
  display_name?: string;
  address?: Record<string, string>;
  extratags?: Record<string, string> | null;
}

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function sanitizeExternalUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^www\./i.test(trimmed)
      ? `https://${trimmed}`
      : trimmed;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function buildOsmAddress(tags: Record<string, string>): string | undefined {
  if (tags['addr:full'] && tags['addr:full'].trim()) {
    return tags['addr:full'].trim();
  }
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:suburb'] || tags['addr:hamlet'] || tags['addr:village'],
    tags['addr:city'] || tags['addr:town'],
    tags['addr:district'],
    tags['addr:state'],
    tags['addr:postcode'],
  ]
    .map((p) => p?.trim())
    .filter((p): p is string => Boolean(p));

  if (parts.length === 0) return undefined;
  return Array.from(new Set(parts)).join(', ');
}

function buildNominatimAddress(
  address?: Record<string, string>,
  displayName?: string
): string | undefined {
  if (address) {
    const parts = [
      address.road,
      address.hamlet || address.village || address.suburb,
      address.town || address.city,
      address.state_district,
      address.state,
      address.postcode,
    ]
      .map((p) => p?.trim())
      .filter((p): p is string => Boolean(p));
    if (parts.length > 0) {
      return Array.from(new Set(parts)).join(', ');
    }
  }
  if (displayName) {
    const segments = displayName
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (segments.length > 1) {
      return segments.slice(1).join(', ');
    }
  }
  return undefined;
}

function classifyTags(tags: Record<string, string>): {
  primaryCategory: Exclude<PlaceCategory, 'all'>;
  matchingCategories: Exclude<PlaceCategory, 'all'>[];
  osmTagLabel: string;
  rawOsmTag: string;
} | null {
  const tourism = tags.tourism || '';
  const amenity = tags.amenity || '';
  const leisure = tags.leisure || '';
  const office = tags.office || '';
  const boundary = tags.boundary || '';
  const waterway = tags.waterway || '';
  const naturalTag = tags.natural || '';
  const building = tags.building || '';
  const shop = tags.shop || '';

  const combinedText = `${tags.name || ''} ${tags['name:en'] || ''} ${tags.description || ''} ${tags.operator || ''}`.toLowerCase();
  const mentionsSafari = /safari|leopard|wildlife|sanctuary|jungle|conservation/.test(combinedText);
  const mentionsResort = /resort|retreat|palace|lodge|villa|farm\s*stay/.test(combinedText);
  const mentionsCamp = /\bcamp\b|camping|tent|tented/.test(combinedText);
  const mentionsHotel = /hotel|guest\s*house|homestay|motel|inn|niwas|haveli|castle/.test(combinedText);
  const mentionsDining = /restaurant|dhaba|cafe|bistro|kitchen|eatery/.test(combinedText);

  let primaryCategory: Exclude<PlaceCategory, 'all'> | null = null;
  let osmTagLabel = '';
  let rawOsmTag = '';
  const matching = new Set<Exclude<PlaceCategory, 'all'>>();

  if (tourism === 'resort' || leisure === 'resort') {
    primaryCategory = 'resorts';
    osmTagLabel = 'Resort';
    rawOsmTag = tourism === 'resort' ? 'tourism=resort' : 'leisure=resort';
    matching.add('resorts');
    matching.add('hotels');
  } else if (tourism === 'hotel' || building === 'hotel') {
    primaryCategory = mentionsResort ? 'resorts' : 'hotels';
    osmTagLabel = mentionsResort ? 'Resort · Hotel' : 'Hotel';
    rawOsmTag = tourism === 'hotel' ? 'tourism=hotel' : 'building=hotel';
    matching.add('hotels');
    if (mentionsResort) matching.add('resorts');
  } else if (tourism === 'motel') {
    primaryCategory = 'hotels';
    osmTagLabel = 'Motel';
    rawOsmTag = 'tourism=motel';
    matching.add('hotels');
  } else if (tourism === 'guest_house' || tourism === 'hostel' || tourism === 'apartment') {
    primaryCategory = 'hotels';
    osmTagLabel = tourism === 'guest_house' ? 'Guest House' : 'Stay';
    rawOsmTag = `tourism=${tourism}`;
    matching.add('hotels');
  } else if (tourism === 'chalet') {
    primaryCategory = 'hotels';
    osmTagLabel = 'Chalet';
    rawOsmTag = 'tourism=chalet';
    matching.add('hotels');
  } else if (tourism === 'camp_site' || tourism === 'caravan_site') {
    primaryCategory = 'camping';
    osmTagLabel = 'Camping Site';
    rawOsmTag = `tourism=${tourism}`;
    matching.add('camping');
  } else if (tourism === 'wilderness_hut') {
    primaryCategory = mentionsResort ? 'resorts' : mentionsSafari ? 'safari' : 'camping';
    osmTagLabel = mentionsResort ? 'Wilderness Resort' : 'Wilderness Camp';
    rawOsmTag = 'tourism=wilderness_hut';
    matching.add('camping');
    matching.add('safari');
    if (mentionsResort) {
      matching.add('resorts');
      matching.add('hotels');
    }
  } else if (amenity === 'restaurant' || amenity === 'cafe' || amenity === 'fast_food') {
    primaryCategory = 'restaurants';
    osmTagLabel = amenity === 'cafe' ? 'Cafe' : 'Restaurant';
    rawOsmTag = `amenity=${amenity}`;
    matching.add('restaurants');
  } else if (tourism === 'attraction') {
    primaryCategory = mentionsSafari ? 'safari' : 'tourist_places';
    osmTagLabel = mentionsSafari ? 'Safari Attraction' : 'Tourist Attraction';
    rawOsmTag = 'tourism=attraction';
    matching.add('tourist_places');
  } else if (tourism === 'viewpoint' || tourism === 'picnic_site') {
    primaryCategory = 'tourist_places';
    osmTagLabel = tourism === 'viewpoint' ? 'Viewpoint' : 'Scenic Spot';
    rawOsmTag = `tourism=${tourism}`;
    matching.add('tourist_places');
  } else if (leisure === 'nature_reserve' || (boundary === 'protected_area' && mentionsSafari)) {
    primaryCategory = 'safari';
    osmTagLabel = 'Conservation Reserve';
    rawOsmTag = leisure === 'nature_reserve' ? 'leisure=nature_reserve' : 'boundary=protected_area';
    matching.add('safari');
    matching.add('tourist_places');
  } else if (office === 'guide' || (shop === 'travel_agency' && mentionsSafari)) {
    primaryCategory = 'safari';
    osmTagLabel = 'Tour & Safari Guide';
    rawOsmTag = office === 'guide' ? 'office=guide' : 'shop=travel_agency';
    matching.add('safari');
  } else if (waterway === 'dam') {
    primaryCategory = 'tourist_places';
    osmTagLabel = 'Dam Landmark';
    rawOsmTag = 'waterway=dam';
    matching.add('tourist_places');
  } else if (naturalTag && mentionsSafari) {
    primaryCategory = 'safari';
    osmTagLabel = 'Wildlife Reserve Area';
    rawOsmTag = `natural=${naturalTag}`;
    matching.add('safari');
    matching.add('tourist_places');
  } else if (tags.name) {
    // Fallback for rural Indian places where mappers tagged a generic object with a descriptive name
    if (mentionsSafari) {
      primaryCategory = 'safari';
      osmTagLabel = 'Safari & Wildlife Area';
      rawOsmTag = 'openstreetmap=named_place';
      matching.add('safari');
    } else if (mentionsResort) {
      primaryCategory = 'resorts';
      osmTagLabel = 'Resort';
      rawOsmTag = 'openstreetmap=named_place';
      matching.add('resorts');
      matching.add('hotels');
    } else if (mentionsCamp) {
      primaryCategory = 'camping';
      osmTagLabel = 'Camp Site';
      rawOsmTag = 'openstreetmap=named_place';
      matching.add('camping');
    } else if (mentionsHotel) {
      primaryCategory = 'hotels';
      osmTagLabel = 'Hotel / Stay';
      rawOsmTag = 'openstreetmap=named_place';
      matching.add('hotels');
    } else if (mentionsDining) {
      primaryCategory = 'restaurants';
      osmTagLabel = 'Restaurant';
      rawOsmTag = 'openstreetmap=named_place';
      matching.add('restaurants');
    }
  }

  if (!primaryCategory) return null;

  if (mentionsSafari) matching.add('safari');
  if (mentionsResort) matching.add('resorts');
  if (mentionsCamp) matching.add('camping');

  return {
    primaryCategory,
    matchingCategories: Array.from(matching),
    osmTagLabel,
    rawOsmTag,
  };
}

function buildOverpassQuery(lat: number, lng: number, radiusMeters: number): string {
  const safeRadius = Math.max(2000, Math.min(radiusMeters, 45000));
  return `
[out:json][timeout:14];
(
  nwr["tourism"~"^(hotel|motel|guest_house|chalet|camp_site|resort|attraction|viewpoint|wilderness_hut|hostel|apartment|caravan_site|picnic_site)$"](around:${safeRadius},${lat},${lng});
  nwr["leisure"~"^(resort|nature_reserve)$"](around:${safeRadius},${lat},${lng});
  nwr["amenity"~"^(restaurant|cafe|fast_food)$"](around:${safeRadius},${lat},${lng});
  nwr["office"="guide"](around:${safeRadius},${lat},${lng});
  nwr["boundary"="protected_area"](around:${safeRadius},${lat},${lng});
  nwr["waterway"="dam"](around:${safeRadius},${lat},${lng});
  nwr["name"~"hotel|resort|safari|leopard|camp|lodge|retreat|homestay|haveli|niwas|villa|palace|farmstay|farm stay|tent|wilderness|dhaba|castle|cottage",i](around:${safeRadius},${lat},${lng});
);
out center tags 250;
`.trim();
}

function getCacheKey(lat: number, lng: number, radiusMeters: number): string {
  return `${CACHE_PREFIX}${lat.toFixed(2)}_${lng.toFixed(2)}_${Math.round(radiusMeters / 1000)}`;
}

function readCache(
  key: string
): { places: OsmPlace[]; source: 'overpass' | 'nominatim' | 'hybrid' } | null {
  const mem = memoryCache.get(key);
  if (mem && Date.now() - mem.timestamp < CACHE_TTL_MS) {
    return { places: mem.places, source: mem.source };
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      timestamp: number;
      places: OsmPlace[];
      source: 'overpass' | 'nominatim' | 'hybrid';
    };
    if (
      Date.now() - parsed.timestamp < CACHE_TTL_MS &&
      Array.isArray(parsed.places) &&
      parsed.places.length > 0
    ) {
      memoryCache.set(key, parsed);
      return { places: parsed.places, source: parsed.source || 'overpass' };
    }
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage issues
  }
  return null;
}

function writeCache(
  key: string,
  places: OsmPlace[],
  source: 'overpass' | 'nominatim' | 'hybrid'
): void {
  if (places.length === 0) return; // Never cache empty results so retries stay fresh
  const entry = { timestamp: Date.now(), places, source };
  memoryCache.set(key, entry);
  try {
    window.localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors
  }
}

function computeViewbox(lat: number, lng: number, radiusMeters: number): string {
  const latDelta = radiusMeters / 111320;
  const lngDelta = radiusMeters / (111320 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  const left = (lng - lngDelta).toFixed(5);
  const top = (lat + latDelta).toFixed(5);
  const right = (lng + lngDelta).toFixed(5);
  const bottom = (lat - latDelta).toFixed(5);
  return `${left},${top},${right},${bottom}`;
}

function sortPlaces(places: OsmPlace[]): OsmPlace[] {
  return [...places].sort((a, b) => {
    if (a.isUnnamed !== b.isUnnamed) return a.isUnnamed ? 1 : -1;
    return (a.distanceKm ?? 0) - (b.distanceKm ?? 0);
  });
}

async function queryOverpassMirrors(
  lat: number,
  lng: number,
  radiusMeters: number,
  signal?: AbortSignal
): Promise<OsmPlace[]> {
  const now = Date.now();
  const elapsed = now - lastOverpassRequestAt;
  if (elapsed < 900) {
    await new Promise((resolve) => setTimeout(resolve, 900 - elapsed));
  }
  lastOverpassRequestAt = Date.now();

  const query = buildOverpassQuery(lat, lng, radiusMeters);
  let lastError: Error | null = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    if (signal?.aborted) throw new Error('Request cancelled');

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 11000);
    const onExternalAbort = () => controller.abort();
    signal?.addEventListener('abort', onExternalAbort);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          Accept: 'application/json',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Overpass endpoint returned ${response.status}`);
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('json')) {
        throw new Error('Overpass endpoint returned non-JSON response');
      }

      const data = (await response.json()) as RawOverpassResponse;
      if (data.error || !Array.isArray(data.elements)) {
        throw new Error(data.error || 'Invalid Overpass response');
      }

      const seenIds = new Set<string>();
      const places: OsmPlace[] = [];

      for (const el of data.elements) {
        const tags = el.tags;
        if (!tags) continue;

        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        if (typeof elLat !== 'number' || typeof elLng !== 'number') continue;

        const classified = classifyTags(tags);
        if (!classified) continue;

        const uid = `${el.type}/${el.id}`;
        if (seenIds.has(uid)) continue;
        seenIds.add(uid);

        const rawName = (tags.name || tags['name:en'] || '').trim();
        const isUnnamed = !rawName;
        const name = rawName || `Unnamed ${classified.osmTagLabel}`;

        const phone = (tags.phone || tags['contact:phone'] || '').trim() || undefined;
        const email = (tags.email || tags['contact:email'] || '').trim() || undefined;
        const website = sanitizeExternalUrl(tags.website || tags['contact:website']);
        const openingHours = (tags.opening_hours || '').trim() || undefined;
        const description = (tags.description || tags['description:en'] || '').trim() || undefined;
        const operator = (tags.operator || '').trim() || undefined;
        const cuisine = (tags.cuisine || '').replace(/;/g, ', ').trim() || undefined;
        const internetAccess = (tags.internet_access || '').trim() || undefined;
        const wheelchair = (tags.wheelchair || '').trim() || undefined;
        const address = buildOsmAddress(tags);

        places.push({
          id: uid,
          osmType: el.type,
          osmId: el.id,
          name,
          isUnnamed,
          primaryCategory: classified.primaryCategory,
          matchingCategories: classified.matchingCategories,
          osmTagLabel: classified.osmTagLabel,
          rawOsmTag: classified.rawOsmTag,
          lat: elLat,
          lng: elLng,
          distanceKm: calculateDistanceKm(lat, lng, elLat, elLng),
          address,
          phone,
          email,
          website,
          openingHours,
          description,
          operator,
          cuisine,
          internetAccess,
          wheelchair,
          osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
        });
      }

      return sortPlaces(places);
    } catch (err) {
      if (signal?.aborted) throw new Error('Request cancelled');
      lastError = err instanceof Error ? err : new Error('Overpass query failed');
    } finally {
      window.clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onExternalAbort);
    }
  }

  throw lastError || new Error('Overpass API mirrors are currently unreachable.');
}

/**
 * OpenStreetMap Nominatim bounded POI discovery fallback/enrichment.
 * Used automatically when Overpass mirrors are rate-limited or blocked on a user's network,
 * querying real OpenStreetMap objects inside the searched bounding box.
 */
async function queryNominatimBoundedPois(
  lat: number,
  lng: number,
  radiusMeters: number,
  existingPlaces: OsmPlace[],
  options?: { signal?: AbortSignal; onProgress?: (places: OsmPlace[]) => void }
): Promise<OsmPlace[]> {
  const viewbox = computeViewbox(lat, lng, radiusMeters);
  const terms = ['hotel', 'resort', 'safari', 'leopard', 'camp', 'restaurant', 'guest house', 'dam'];

  const mergedMap = new Map<string, OsmPlace>();
  for (const p of existingPlaces) {
    mergedMap.set(p.id, p);
  }

  let anySuccess = false;

  for (let i = 0; i < terms.length; i++) {
    if (options?.signal?.aborted) throw new Error('Request cancelled');

    if (i > 0) {
      await new Promise((resolve) => setTimeout(resolve, 1050));
      if (options?.signal?.aborted) throw new Error('Request cancelled');
    }

    const term = terms[i];
    const params = new URLSearchParams({
      q: term,
      format: 'jsonv2',
      limit: '20',
      viewbox,
      bounded: '1',
      extratags: '1',
      addressdetails: '1',
    });

    try {
      const response = await fetch(`${NOMINATIM_SEARCH_URL}?${params.toString()}`, {
        headers: { Accept: 'application/json' },
        signal: options?.signal,
      });

      if (!response.ok) continue;
      anySuccess = true;

      const items = (await response.json()) as RawNominatimPoi[];
      let addedAny = false;

      for (const item of items) {
        const elLat = Number.parseFloat(item.lat);
        const elLng = Number.parseFloat(item.lon);
        if (Number.isNaN(elLat) || Number.isNaN(elLng)) continue;

        const distKm = calculateDistanceKm(lat, lng, elLat, elLng);
        // Keep within ~1.35x search radius to respect bounding box corners
        if (distKm > (radiusMeters / 1000) * 1.35) continue;

        const osmType = item.osm_type || 'node';
        const osmId = item.osm_id || 0;
        const uid = osmId ? `${osmType}/${osmId}` : `nom/${item.place_id}`;
        if (mergedMap.has(uid)) continue;

        const syntheticTags: Record<string, string> = {
          ...(item.extratags || {}),
        };
        if (item.name) syntheticTags.name = item.name;
        if (item.category && item.type) {
          syntheticTags[item.category] = item.type;
        }

        const classified = classifyTags(syntheticTags);
        if (!classified) continue;

        const rawName = (item.name || '').trim();
        const isUnnamed = !rawName;
        // Skip unnamed Nominatim entries when we don't have extra details
        if (isUnnamed && !item.extratags?.phone && !item.extratags?.website) continue;

        const name = rawName || `Unnamed ${classified.osmTagLabel}`;
        const phone =
          (item.extratags?.phone || item.extratags?.['contact:phone'] || '').trim() || undefined;
        const email =
          (item.extratags?.email || item.extratags?.['contact:email'] || '').trim() || undefined;
        const website = sanitizeExternalUrl(
          item.extratags?.website || item.extratags?.['contact:website']
        );
        const openingHours = (item.extratags?.opening_hours || '').trim() || undefined;
        const description =
          (item.extratags?.description || item.extratags?.['description:en'] || '').trim() ||
          undefined;
        const operator = (item.extratags?.operator || '').trim() || undefined;
        const cuisine =
          (item.extratags?.cuisine || '').replace(/;/g, ', ').trim() || undefined;
        const internetAccess = (item.extratags?.internet_access || '').trim() || undefined;
        const wheelchair = (item.extratags?.wheelchair || '').trim() || undefined;
        const address = buildNominatimAddress(item.address, item.display_name);

        mergedMap.set(uid, {
          id: uid,
          osmType,
          osmId,
          name,
          isUnnamed,
          primaryCategory: classified.primaryCategory,
          matchingCategories: classified.matchingCategories,
          osmTagLabel: classified.osmTagLabel,
          rawOsmTag: classified.rawOsmTag,
          lat: elLat,
          lng: elLng,
          distanceKm: distKm,
          address,
          phone,
          email,
          website,
          openingHours,
          description,
          operator,
          cuisine,
          internetAccess,
          wheelchair,
          osmUrl: osmId
            ? `https://www.openstreetmap.org/${osmType}/${osmId}`
            : `https://www.openstreetmap.org/#map=15/${elLat}/${elLng}`,
        });
        addedAny = true;
      }

      if (addedAny && options?.onProgress) {
        options.onProgress(sortPlaces(Array.from(mergedMap.values())));
      }
    } catch (err) {
      if (options?.signal?.aborted) throw new Error('Request cancelled');
      // Continue trying remaining terms gracefully
    }
  }

  if (!anySuccess && mergedMap.size === 0) {
    throw new Error('Unable to reach OpenStreetMap Overpass or Nominatim right now.');
  }

  return sortPlaces(Array.from(mergedMap.values()));
}

export async function fetchOverpassPlaces(
  lat: number,
  lng: number,
  radiusMeters: number,
  options?: {
    forceRefresh?: boolean;
    signal?: AbortSignal;
    onProgress?: (places: OsmPlace[]) => void;
  }
): Promise<{
  places: OsmPlace[];
  fromCache: boolean;
  source: 'overpass' | 'nominatim' | 'hybrid';
}> {
  const cacheKey = getCacheKey(lat, lng, radiusMeters);

  if (!options?.forceRefresh) {
    const cached = readCache(cacheKey);
    if (cached) {
      const recalculated = sortPlaces(
        cached.places.map((place) => ({
          ...place,
          distanceKm: calculateDistanceKm(lat, lng, place.lat, place.lng),
        }))
      );
      return { places: recalculated, fromCache: true, source: cached.source };
    }
  }

  let overpassPlaces: OsmPlace[] = [];
  let overpassSucceeded = false;

  try {
    overpassPlaces = await queryOverpassMirrors(lat, lng, radiusMeters, options?.signal);
    overpassSucceeded = true;
    if (overpassPlaces.length > 0 && options?.onProgress) {
      options.onProgress(overpassPlaces);
    }
  } catch (err) {
    if (options?.signal?.aborted) throw err;
    overpassSucceeded = false;
  }

  // If Overpass succeeded with rich coverage (>= 8 places), return directly
  if (overpassSucceeded && overpassPlaces.length >= 8) {
    writeCache(cacheKey, overpassPlaces, 'overpass');
    return { places: overpassPlaces, fromCache: false, source: 'overpass' };
  }

  // Otherwise automatically enrich / recover with live OpenStreetMap Nominatim bounded POI search
  const finalPlaces = await queryNominatimBoundedPois(
    lat,
    lng,
    radiusMeters,
    overpassPlaces,
    options
  );

  const source: 'overpass' | 'nominatim' | 'hybrid' = overpassSucceeded
    ? overpassPlaces.length > 0
      ? 'hybrid'
      : 'nominatim'
    : 'nominatim';

  writeCache(cacheKey, finalPlaces, source);
  return { places: finalPlaces, fromCache: false, source };
}

/**
 * Clearly labeled demo sample entries — ONLY displayed if a user explicitly activates
 * demo fallback mode during a complete network outage.
 */
export const DEMO_FALLBACK_PLACES: OsmPlace[] = [
  {
    id: 'demo/jawai-dam-viewpoint',
    osmType: 'node',
    osmId: 0,
    name: 'Jawai Dam Embankment Viewpoint (Demo Sample)',
    isUnnamed: false,
    primaryCategory: 'tourist_places',
    matchingCategories: ['tourist_places'],
    osmTagLabel: 'Viewpoint · Demo Preview',
    rawOsmTag: 'tourism=viewpoint',
    lat: 25.0938,
    lng: 73.1518,
    distanceKm: 0,
    address: 'Jawai Bandh, Pali District, Rajasthan',
    osmUrl: 'https://www.openstreetmap.org/#map=14/25.0938/73.1518',
    isDemo: true,
  },
  {
    id: 'demo/bera-granite-hills',
    osmType: 'node',
    osmId: 0,
    name: 'Bera Granite Hillocks Area (Demo Sample)',
    isUnnamed: false,
    primaryCategory: 'safari',
    matchingCategories: ['safari', 'tourist_places'],
    osmTagLabel: 'Nature Reserve · Demo Preview',
    rawOsmTag: 'leisure=nature_reserve',
    lat: 25.0086,
    lng: 73.1189,
    distanceKm: 10.0,
    address: 'Bera Village Region, Pali, Rajasthan',
    osmUrl: 'https://www.openstreetmap.org/#map=13/25.0086/73.1189',
    isDemo: true,
  },
  {
    id: 'demo/sena-camp-zone',
    osmType: 'node',
    osmId: 0,
    name: 'Sena Countryside Camping Area (Demo Sample)',
    isUnnamed: false,
    primaryCategory: 'camping',
    matchingCategories: ['camping', 'safari'],
    osmTagLabel: 'Camping Site · Demo Preview',
    rawOsmTag: 'tourism=camp_site',
    lat: 25.0592,
    lng: 73.1684,
    distanceKm: 4.2,
    address: 'Near Sena Village, Pali, Rajasthan',
    osmUrl: 'https://www.openstreetmap.org/#map=14/25.0592/73.1684',
    isDemo: true,
  },
  {
    id: 'demo/sumerpur-stay-sample',
    osmType: 'node',
    osmId: 0,
    name: 'Sumerpur Town Stay Example (Demo Sample)',
    isUnnamed: false,
    primaryCategory: 'hotels',
    matchingCategories: ['hotels'],
    osmTagLabel: 'Hotel · Demo Preview',
    rawOsmTag: 'tourism=hotel',
    lat: 25.1544,
    lng: 73.0815,
    distanceKm: 9.8,
    address: 'Sumerpur, Pali District, Rajasthan',
    osmUrl: 'https://www.openstreetmap.org/#map=14/25.1544/73.0815',
    isDemo: true,
  },
  {
    id: 'demo/jawai-bandh-dining-sample',
    osmType: 'node',
    osmId: 0,
    name: 'Jawai Bandh Highway Eatery Example (Demo Sample)',
    isUnnamed: false,
    primaryCategory: 'restaurants',
    matchingCategories: ['restaurants'],
    osmTagLabel: 'Restaurant · Demo Preview',
    rawOsmTag: 'amenity=restaurant',
    lat: 25.1075,
    lng: 73.1286,
    distanceKm: 2.8,
    address: 'Jawai Bandh Station Road, Rajasthan',
    osmUrl: 'https://www.openstreetmap.org/#map=14/25.1075/73.1286',
    isDemo: true,
  },
];
