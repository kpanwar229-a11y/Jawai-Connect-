import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Compass,
  ExternalLink,
  List,
  Loader2,
  LocateFixed,
  Map as MapIcon,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { NominatimLocation, OsmPlace, PlaceCategory, SearchArea } from '../../types/osm';
import {
  DEMO_FALLBACK_PLACES,
  JAWAI_DAM_CENTER,
  calculateDistanceKm,
  fetchOverpassPlaces,
} from '../../services/osm/overpass';
import { searchLocationsNominatim } from '../../services/osm/nominatim';
import { EXPLORE_CATEGORIES } from '../../data/categories';
import { JAWAI_VILLAGES } from '../../data/villages';
import { JawaiLeafletMap } from './JawaiLeafletMap';
import { JawaiGoogleMap } from './JawaiGoogleMap';
import { JawaiFreeGoogleMapEmbed } from './JawaiFreeGoogleMapEmbed';
import { PlaceCard } from './PlaceCard';
import { PlaceDetailModal } from './PlaceDetailModal';
import { useLanguage } from '../../context/LanguageContext';
import { useGoogleMaps } from '../../context/GoogleMapsContext';
import {
  fetchGooglePlacesNearby,
  mergeOsmAndGooglePlaces,
} from '../../services/googlePlaces';

interface MapExplorerProps {
  area: SearchArea;
  activeCategory: PlaceCategory;
  initialKeyword?: string;
  onAreaChange: (area: SearchArea) => void;
  onCategoryChange: (category: PlaceCategory) => void;
  onReportCorrection: (place: OsmPlace) => void;
  onClaimProperty?: (place: OsmPlace) => void;
  onOpenFullMap?: () => void;
  mode?: 'preview' | 'full';
  triggerNearMeCounter?: number;
}

const RADIUS_OPTIONS = [
  { label: '10 km', meters: 10000 },
  { label: '25 km', meters: 25000 },
  { label: '40 km', meters: 40000 },
];

const OSM_TOTAL_THRESHOLD = 35;
const OSM_STAYS_SAFARI_THRESHOLD = 20;

function needsGoogleEnrichment(list: OsmPlace[]): boolean {
  const named = list.filter((p) => !p.isUnnamed);
  if (named.length < OSM_TOTAL_THRESHOLD) return true;
  const staysAndSafari = named.filter((p) =>
    p.matchingCategories.some(
      (c) => c === 'hotels' || c === 'resorts' || c === 'camping' || c === 'safari'
    )
  ).length;
  return staysAndSafari < OSM_STAYS_SAFARI_THRESHOLD;
}

export function MapExplorer({
  area,
  activeCategory,
  initialKeyword = '',
  onAreaChange,
  onCategoryChange,
  onReportCorrection,
  onClaimProperty,
  onOpenFullMap,
  mode = 'full',
  triggerNearMeCounter = 0,
}: MapExplorerProps) {
  const { lang, t } = useLanguage();
  const {
    isConfigured: isGoogleConfigured,
    placesLib,
    quotaExceeded,
    requestGoogleMapsLoad,
  } = useGoogleMaps();
  const [manualGoogleRequestedKey, setManualGoogleRequestedKey] = useState<string | null>(null);
  const [places, setPlaces] = useState<OsmPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [dataSource, setDataSource] = useState<
    'overpass' | 'nominatim' | 'hybrid' | 'osm_google' | 'google'
  >('overpass');
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [googleEnrichedKey, setGoogleEnrichedKey] = useState<string | null>(null);

  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [mapViewChoice, setMapViewChoice] = useState<'auto' | 'google_free' | 'osm'>('auto');
  const [detailPlace, setDetailPlace] = useState<OsmPlace | null>(null);
  const [detailTab, setDetailTab] = useState<'info' | 'website'>('info');
  const [mobileTab, setMobileTab] = useState<'map' | 'results'>('map');
  const [keyword, setKeyword] = useState(initialKeyword);

  // Location search (Nominatim)
  const [locationQuery, setLocationQuery] = useState('');
  const [locationResults, setLocationResults] = useState<NominatimLocation[]>([]);
  const [searchingLocation, setSearchingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  // Geolocation
  const [locatingUser, setLocatingUser] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Map pan tracking ("Search this area")
  const [pannedCenter, setPannedCenter] = useState<{
    lat: number;
    lng: number;
    zoom: number;
  } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const placesLibRef = useRef<google.maps.PlacesLibrary | null>(placesLib);
  placesLibRef.current = placesLib;
  const quotaExceededRef = useRef<boolean>(quotaExceeded);
  quotaExceededRef.current = quotaExceeded;
  const autoEnrichedAreaKeyRef = useRef<string | null>(null);

  const currentAreaKey = `${area.lat.toFixed(3)}_${area.lng.toFixed(3)}_${area.radiusMeters}_${lang}`;

  useEffect(() => {
    setKeyword(initialKeyword);
  }, [initialKeyword]);

  const enrichWithGooglePlaces = useCallback(
    async (
      target: SearchArea,
      baseOsmPlaces: OsmPlace[],
      areaKey: string,
      forceRefresh = false
    ): Promise<OsmPlace[]> => {
      const lib = placesLibRef.current;
      if (!lib || quotaExceededRef.current) return baseOsmPlaces;

      setLoadingGoogle(true);
      try {
        const googlePlaces = await fetchGooglePlacesNearby(lib, {
          lat: target.lat,
          lng: target.lng,
          radiusMeters: target.radiusMeters,
          areaLabel: target.label,
          lang,
          forceRefresh,
        });
        autoEnrichedAreaKeyRef.current = areaKey;
        setGoogleEnrichedKey(areaKey);

        if (googlePlaces.length === 0) {
          return baseOsmPlaces;
        }
        const merged = mergeOsmAndGooglePlaces(baseOsmPlaces, googlePlaces);
        setPlaces(merged);
        setError(null);
        setIsDemoMode(false);
        setDataSource(baseOsmPlaces.length > 0 ? 'osm_google' : 'google');
        return merged;
      } finally {
        setLoadingGoogle(false);
      }
    },
    [lang]
  );

  const loadPlaces = useCallback(
    async (target: SearchArea, forceRefresh = false) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const areaKey = `${target.lat.toFixed(3)}_${target.lng.toFixed(3)}_${target.radiusMeters}_${lang}`;
      if (forceRefresh) {
        autoEnrichedAreaKeyRef.current = null;
        setGoogleEnrichedKey(null);
      }

      setLoading(true);
      setLoadingMore(false);
      setLoadingGoogle(false);
      setError(null);
      setIsDemoMode(false);
      setPannedCenter(null);
      setPlaces([]);

      let osmPlaces: OsmPlace[] = [];
      let osmFailedError: string | null = null;

      try {
        const result = await fetchOverpassPlaces(
          target.lat,
          target.lng,
          target.radiusMeters,
          {
            forceRefresh,
            signal: controller.signal,
            onProgress: (partialPlaces) => {
              if (controller.signal.aborted) return;
              if (partialPlaces.length > 0) {
                setPlaces(partialPlaces);
                setLoading(false);
                setLoadingMore(true);
              }
            },
          }
        );
        if (controller.signal.aborted) return;
        osmPlaces = result.places.map((p) => ({ ...p, source: p.source || 'osm' }));
        setPlaces(osmPlaces);
        setFromCache(result.fromCache);
        setDataSource(result.source);
        setSelectedPlaceId(null);
      } catch (err) {
        if (controller.signal.aborted) return;
        osmFailedError =
          err instanceof Error
            ? err.message
            : 'Unable to load OpenStreetMap listings right now.';
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      }

      if (controller.signal.aborted) return;

      // Automatically enrich with Google Maps Places API (New) whenever OpenStreetMap
      // has sparse stays/camps/safaris (< 20) or sparse total places (< 35), or failed.
      if (
        (needsGoogleEnrichment(osmPlaces) || osmFailedError !== null) &&
        isGoogleConfigured &&
        !quotaExceededRef.current
      ) {
        if (placesLibRef.current) {
          const merged = await enrichWithGooglePlaces(target, osmPlaces, areaKey, forceRefresh);
          if (controller.signal.aborted) return;
          if (merged.length === 0 && osmFailedError) {
            setError(osmFailedError);
            setPlaces([]);
          }
        } else {
          // Lazily load Google Maps SDK ONLY when OSM needs additional stays/places
          requestGoogleMapsLoad();
        }
      } else if (osmFailedError && osmPlaces.length === 0) {
        setError(osmFailedError);
        setPlaces([]);
      }
    },
    [enrichWithGooglePlaces, isGoogleConfigured, lang, requestGoogleMapsLoad]
  );

  useEffect(() => {
    loadPlaces(area);
    return () => {
      abortRef.current?.abort();
    };
  }, [area, loadPlaces]);

  // Once the lazily-loaded Google Places library becomes ready, run the pending enrichment pass.
  useEffect(() => {
    if (!placesLib || quotaExceeded || loading || loadingMore || loadingGoogle || isDemoMode) {
      return;
    }
    if (autoEnrichedAreaKeyRef.current === currentAreaKey) {
      return;
    }
    const manualRequested = manualGoogleRequestedKey === currentAreaKey;
    if (manualRequested || needsGoogleEnrichment(places) || (error && places.length === 0)) {
      if (manualRequested) setManualGoogleRequestedKey(null);
      void enrichWithGooglePlaces(area, places, currentAreaKey, false);
    }
  }, [
    placesLib,
    quotaExceeded,
    loading,
    loadingMore,
    loadingGoogle,
    isDemoMode,
    currentAreaKey,
    manualGoogleRequestedKey,
    places,
    error,
    area,
    enrichWithGooglePlaces,
  ]);

  // Close Nominatim dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleUseMyLocation = useCallback(
    () => {
      if (!navigator.geolocation) {
        setGeoNotice(
          lang === 'hi'
            ? 'इस ब्राउज़र में लोकेशन सेवा उपलब्ध नहीं है। पास के होटल, रिज़ॉर्ट और सफ़ारी खोजने के लिए नीचे अपने गाँव या शहर का नाम लिखें।'
            : 'Location services are unavailable in this browser. Search your village or town name below to find nearby hotels, resorts, and safaris.'
        );
        return;
      }

      setLocatingUser(true);
      setGeoNotice(null);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setUserLocation({ lat, lng });
          setLocatingUser(false);

          const distToJawai = calculateDistanceKm(
            lat,
            lng,
            JAWAI_DAM_CENTER.lat,
            JAWAI_DAM_CENTER.lng
          );

          // Show all nearby stays, resorts, safari areas, and restaurants immediately
          onCategoryChange('all');

          if (distToJawai <= 100) {
            onAreaChange({
              label: lang === 'hi' ? 'जवाई में आपके पास' : 'Near Your Location (Jawai)',
              lat,
              lng,
              zoom: 12,
              radiusMeters: 25000,
            });
          } else {
            // Keep the map focused strictly on Jawai instead of showing hotels in far-away cities
            onAreaChange(JAWAI_DAM_CENTER);
            const kmText = Math.round(distToJawai).toLocaleString('en-IN');
            setGeoNotice(
              lang === 'hi'
                ? `आप अभी जवाई, राजस्थान से लगभग ${kmText} किमी दूर हैं। JAWAI CONNECT केवल जवाई के लिए है, इसलिए यहाँ जवाई बांध और बेरा के होटल, रिसॉर्ट, लेपर्ड कैंप व सफ़ारी स्थान दिखाए जा रहे हैं। (जवाई के 100 किमी दायरे में पहुँचने पर यह बटन आपकी लाइव लोकेशन दिखाएगा।)`
                : `You are currently ~${kmText} km from Jawai, Rajasthan. Because JAWAI CONNECT is dedicated exclusively to Jawai, we are showing hotels, resorts, leopard camps & safari spots around Jawai Dam & Bera instead. (Once within 100 km of Jawai, Near Me uses your live GPS.)`
            );
          }
        },
        (geoErr) => {
          setLocatingUser(false);
          if (geoErr.code === geoErr.PERMISSION_DENIED) {
            setGeoNotice(
              lang === 'hi'
                ? 'लोकेशन अनुमति अस्वीकार की गई। ऊपर सर्च बॉक्स में अपने गांव या शहर का नाम लिखें (जैसे बेरा, सुमेरपुर, जवाई बांध)।'
                : 'Location permission was blocked or declined. Type your village, town, or city name in the search box above (e.g., Bera, Sumerpur, Jawai Bandh) to load nearby hotels, resorts, and safaris.'
            );
          } else {
            setGeoNotice(
              lang === 'hi'
                ? 'आपकी GPS लोकेशन नहीं मिल सकी। ऊपर सर्च बॉक्स में अपने क्षेत्र का नाम लिखें।'
                : 'Could not determine your GPS location automatically. Type your area name in the search box above to discover nearby places.'
            );
          }
        },
        { enableHighAccuracy: false, timeout: 9000, maximumAge: 60000 }
      );
    },
    [lang, onAreaChange, onCategoryChange]
  );

  // Triggered when homepage "Find Hotels Near Me" CTA is clicked
  const lastTriggerRef = useRef(triggerNearMeCounter);
  useEffect(() => {
    if (triggerNearMeCounter > lastTriggerRef.current) {
      lastTriggerRef.current = triggerNearMeCounter;
      handleUseMyLocation();
    }
  }, [triggerNearMeCounter, handleUseMyLocation]);

  const handleNominatimSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = locationQuery.trim();
    if (trimmed.length < 2) return;

    // Check quick local match first if exact village name
    const localMatch = JAWAI_VILLAGES.find(
      (v) => v.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (localMatch) {
      onAreaChange({
        label: `${localMatch.name}, ${localMatch.district}`,
        lat: localMatch.lat,
        lng: localMatch.lng,
        zoom: localMatch.zoom,
        radiusMeters: area.radiusMeters,
      });
      setShowDropdown(false);
      setLocationResults([]);
      return;
    }

    setSearchingLocation(true);
    setLocationError(null);
    setShowDropdown(true);

    try {
      const results = await searchLocationsNominatim(trimmed, { biasRajasthan: true });
      setLocationResults(results);
      if (results.length === 0) {
        setLocationError(
          lang === 'hi'
            ? 'OpenStreetMap पर इस नाम से कोई स्थान नहीं मिला।'
            : 'No matching places found in OpenStreetMap Nominatim.'
        );
      }
    } catch (err) {
      setLocationError(
        err instanceof Error
          ? err.message
          : lang === 'hi'
            ? 'अभी स्थान खोजने में समस्या आ रही है।'
            : 'Unable to search locations right now.'
      );
      setLocationResults([]);
    } finally {
      setSearchingLocation(false);
    }
  };

  const handleSelectNominatimLocation = (loc: NominatimLocation) => {
    onAreaChange({
      label: loc.shortName,
      lat: loc.lat,
      lng: loc.lng,
      zoom: 13,
      radiusMeters: area.radiusMeters,
    });
    setLocationQuery(loc.shortName);
    setShowDropdown(false);
    setGeoNotice(null);
  };

  const handleViewportMoved = useCallback(
    (lat: number, lng: number, zoom: number) => {
      const movedKm = calculateDistanceKm(area.lat, area.lng, lat, lng);
      if (movedKm >= 2.2) {
        setPannedCenter({ lat, lng, zoom });
      } else {
        setPannedCenter(null);
      }
    },
    [area.lat, area.lng]
  );

  const handleSearchPannedArea = () => {
    if (!pannedCenter) return;
    onAreaChange({
      label:
        lang === 'hi'
          ? `मैप क्षेत्र (${pannedCenter.lat.toFixed(3)}°N, ${pannedCenter.lng.toFixed(3)}°E)`
          : `Map Area (${pannedCenter.lat.toFixed(3)}°N, ${pannedCenter.lng.toFixed(3)}°E)`,
      lat: pannedCenter.lat,
      lng: pannedCenter.lng,
      zoom: pannedCenter.zoom,
      radiusMeters: area.radiusMeters,
    });
    setPannedCenter(null);
  };

  const handleEnableDemoPreview = () => {
    setError(null);
    setIsDemoMode(true);
    setPlaces(DEMO_FALLBACK_PLACES);
    setSelectedPlaceId(null);
  };

  // Respect Google Maps ToS: if Google Maps quota is reached and we fall back to Leaflet,
  // strictly exclude Google-only listings so Google Places data is never plotted on Leaflet.
  const visibleBasePlaces = useMemo(() => {
    if (!quotaExceeded) return places;
    return places.filter((p) => p.source !== 'google');
  }, [places, quotaExceeded]);

  const hasGooglePlaces = useMemo(
    () =>
      !quotaExceeded &&
      isGoogleConfigured &&
      visibleBasePlaces.some((p) => p.source === 'google' || p.source === 'hybrid'),
    [visibleBasePlaces, quotaExceeded, isGoogleConfigured]
  );

  const activeMapEngine: 'google_js' | 'google_free' | 'osm' = useMemo(() => {
    if (mapViewChoice === 'google_free') return 'google_free';
    if (mapViewChoice === 'osm') return 'osm';
    if (hasGooglePlaces) return 'google_js';
    if (!isGoogleConfigured || quotaExceeded) return 'google_free';
    return 'osm';
  }, [mapViewChoice, hasGooglePlaces, isGoogleConfigured, quotaExceeded]);

  const categoryCounts = useMemo(() => {
    const counts: Record<PlaceCategory, number> = {
      all: visibleBasePlaces.length,
      hotels: 0,
      resorts: 0,
      safari: 0,
      camping: 0,
      restaurants: 0,
      tourist_places: 0,
    };
    for (const place of visibleBasePlaces) {
      for (const cat of place.matchingCategories) {
        counts[cat] += 1;
      }
    }
    return counts;
  }, [visibleBasePlaces]);

  const filteredPlaces = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return visibleBasePlaces.filter((place) => {
      const matchesCat =
        activeCategory === 'all' || place.matchingCategories.includes(activeCategory);
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        place.name.toLowerCase().includes(q) ||
        place.osmTagLabel.toLowerCase().includes(q) ||
        (place.address?.toLowerCase().includes(q) ?? false) ||
        (place.editorialSummary?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [visibleBasePlaces, activeCategory, keyword]);

  const selectedPlace = useMemo(
    () =>
      filteredPlaces.find((p) => p.id === selectedPlaceId) ??
      visibleBasePlaces.find((p) => p.id === selectedPlaceId) ??
      null,
    [filteredPlaces, visibleBasePlaces, selectedPlaceId]
  );

  const googleFreeSearchUrl = useMemo(() => {
    const cleanArea =
      !area.label ||
      /^map area\s*\(/i.test(area.label) ||
      /^मैप क्षेत्र/i.test(area.label) ||
      /^near your location/i.test(area.label) ||
      /^जवाई में आपके पास/i.test(area.label)
        ? 'Jawai, Pali, Rajasthan'
        : /rajasthan|राजस्थान/i.test(area.label)
          ? area.label
          : /pali|पाली/i.test(area.label)
            ? `${area.label}, Rajasthan`
            : `${area.label}, Pali, Rajasthan`;
    const catTerm =
      keyword.trim() ||
      (activeCategory === 'hotels'
        ? 'hotels'
        : activeCategory === 'resorts'
          ? 'resorts'
          : activeCategory === 'safari'
            ? 'leopard safari'
            : activeCategory === 'camping'
              ? 'camps and resorts'
              : activeCategory === 'restaurants'
                ? 'restaurants'
                : activeCategory === 'tourist_places'
                  ? 'tourist places'
                  : 'hotels resorts camps');
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${catTerm} near ${cleanArea}`)}`;
  }, [area.label, activeCategory, keyword]);

  const handleSelectPlace = (place: OsmPlace) => {
    setSelectedPlaceId(place.id);
    if (window.innerWidth < 1024) {
      setMobileTab('map');
    }
  };

  const mapHeight =
    mode === 'preview' ? 'h-[430px] lg:h-[560px]' : 'h-[480px] lg:h-[660px]';
  const listMaxHeight =
    mode === 'preview' ? 'lg:max-h-[560px]' : 'lg:max-h-[660px]';

  return (
    <div className="space-y-4">
      {/* Control Toolbar: Location Search + Radius + Near Me */}
      <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 space-y-3.5">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Nominatim Location Search */}
          <div ref={dropdownRef} className="relative flex-1">
            <form onSubmit={handleNominatimSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#4C524E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => {
                    setLocationQuery(e.target.value);
                    if (!e.target.value.trim()) {
                      setLocationResults([]);
                      setLocationError(null);
                    }
                  }}
                  onFocus={() => setShowDropdown(true)}
                  placeholder={t.mapExplorer.searchPlaceholder}
                  aria-label={t.mapExplorer.searchPlaceholder}
                  className="w-full h-11 pl-10 pr-9 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/80 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9] transition-colors"
                />
                {locationQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocationQuery('');
                      setLocationResults([]);
                      setLocationError(null);
                    }}
                    aria-label="Clear location search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#4C524E] hover:text-[#1A1D1B] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={searchingLocation || locationQuery.trim().length < 2}
                className="h-11 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {searchingLocation ? t.mapExplorer.searching : t.mapExplorer.go}
              </button>
            </form>

            {showDropdown && (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] shadow-lg overflow-hidden">
                {searchingLocation && (
                  <div className="px-4 py-3 text-xs text-[#4C524E] flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1C3B2E]" />
                    {lang === 'hi'
                      ? 'OpenStreetMap पर खोजा जा रहा है...'
                      : 'Searching OpenStreetMap Nominatim...'}
                  </div>
                )}

                {locationError && (
                  <div className="px-4 py-3 text-xs text-[#7A3E2D]">{locationError}</div>
                )}

                {locationResults.length > 0 && (
                  <div className="border-b border-[#EFEAE0]">
                    <p className="px-4 pt-2.5 pb-1 text-[11px] font-medium text-[#4C524E]">
                      {t.mapExplorer.nominatimResults}
                    </p>
                    <ul>
                      {locationResults.map((loc) => (
                        <li key={loc.placeId}>
                          <button
                            type="button"
                            onClick={() => handleSelectNominatimLocation(loc)}
                            className="w-full text-left px-4 py-2.5 hover:bg-[#F7F4EE] transition-colors cursor-pointer"
                          >
                            <p className="text-sm font-medium text-[#1A1D1B] truncate">
                              {loc.shortName}
                            </p>
                            <p className="text-xs text-[#4C524E] truncate">{loc.displayName}</p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="p-3 bg-[#F7F4EE]/70">
                  <p className="text-[11px] font-medium text-[#4C524E] mb-2">
                    {t.mapExplorer.quickJump}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {JAWAI_VILLAGES.map((village) => {
                      const displayName =
                        lang === 'hi'
                          ? t.villageNamesHi[village.slug]?.name ?? village.name
                          : village.name;
                      return (
                        <button
                          key={village.slug}
                          type="button"
                          onClick={() => {
                            onAreaChange({
                              label: `${displayName}, ${village.district}`,
                              lat: village.lat,
                              lng: village.lng,
                              zoom: village.zoom,
                              radiusMeters: area.radiusMeters,
                            });
                            setLocationQuery(displayName);
                            setShowDropdown(false);
                            setGeoNotice(null);
                          }}
                          className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#FDFCF9] border border-[#DDD6C9] text-[#1A1D1B] hover:border-[#1C3B2E] hover:text-[#1C3B2E] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {displayName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleUseMyLocation()}
              disabled={locatingUser}
              className="h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] hover:border-[#1C3B2E] text-sm font-medium text-[#1A1D1B] inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              {locatingUser ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#1C3B2E]" />
              ) : (
                <LocateFixed className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
              )}
              <span>{t.mapExplorer.nearMe}</span>
            </button>

            <div
              className="h-11 inline-flex items-center rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] p-1"
              role="group"
              aria-label="Search radius"
            >
              {RADIUS_OPTIONS.map((opt) => (
                <button
                  key={opt.meters}
                  type="button"
                  onClick={() => onAreaChange({ ...area, radiusMeters: opt.meters })}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                    area.radiusMeters === opt.meters
                      ? 'bg-[#FDFCF9] text-[#1C3B2E] shadow-xs'
                      : 'text-[#4C524E] hover:text-[#1A1D1B]'
                  }`}
                >
                  {lang === 'hi' ? `${opt.meters / 1000} किमी` : opt.label}
                </button>
              ))}
            </div>

            {area.label !== JAWAI_DAM_CENTER.label && (
              <button
                type="button"
                onClick={() => {
                  onAreaChange(JAWAI_DAM_CENTER);
                  setLocationQuery('');
                  setGeoNotice(null);
                }}
                className="h-11 px-3 rounded-lg text-xs font-medium text-[#1C3B2E] hover:bg-[#E8EFEA] transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.mapExplorer.resetJawai}
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Bar (Interactive Buttons) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#EFEAE0]">
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
            role="tablist"
            aria-label="Filter places by category"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => onCategoryChange('all')}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                activeCategory === 'all'
                  ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                  : 'bg-[#F7F4EE] text-[#4C524E] hover:text-[#1A1D1B]'
              }`}
            >
              {t.mapExplorer.all} ({categoryCounts.all})
            </button>
            {EXPLORE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => onCategoryChange(cat.id)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  activeCategory === cat.id
                    ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'bg-[#F7F4EE] text-[#4C524E] hover:text-[#1A1D1B]'
                }`}
              >
                {t.categories.items[cat.id].shortLabel} ({categoryCounts[cat.id]})
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56 shrink-0">
            <SlidersHorizontal
              className="w-3.5 h-3.5 text-[#4C524E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={t.mapExplorer.filterPlaceholder}
              aria-label={t.mapExplorer.filterPlaceholder}
              className="w-full h-9 pl-8 pr-7 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs text-[#1A1D1B] placeholder:text-[#4C524E]/80 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword('')}
                aria-label="Clear filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#4C524E] hover:text-[#1A1D1B] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Status / Geolocation Notice */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4C524E]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-[#1A1D1B]">
              {lang === 'hi' && area.label === JAWAI_DAM_CENTER.label
                ? 'जवाई बांध, पाली (राजस्थान)'
                : area.label}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {Math.round(area.radiusMeters / 1000)} {t.mapExplorer.radiusSuffix}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {loading
                ? t.mapExplorer.searchingNearby
                : `${filteredPlaces.length} ${
                    filteredPlaces.length === 1
                      ? t.mapExplorer.placeShown
                      : t.mapExplorer.placesShown
                  }`}
            </span>
            {(loadingMore || loadingGoogle) && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#1C3B2E] font-medium">
                  <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                  {loadingGoogle
                    ? lang === 'hi'
                      ? 'Google Maps से और होटल व कैंप लाए जा रहे हैं...'
                      : 'Loading more stays & camps from Google Maps...'
                    : t.mapExplorer.checkingMore}
                </span>
              </>
            )}
            {!loading && !loadingMore && !loadingGoogle && !isDemoMode && visibleBasePlaces.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {dataSource === 'osm_google'
                    ? 'OpenStreetMap + Google Maps'
                    : dataSource === 'google'
                      ? 'Google Maps'
                      : fromCache
                        ? lang === 'hi'
                          ? 'कैश्ड OSM'
                          : 'Cached OSM'
                        : dataSource === 'nominatim'
                          ? 'OpenStreetMap Nominatim'
                          : lang === 'hi'
                            ? 'लाइव OpenStreetMap'
                            : 'OpenStreetMap Live'}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isGoogleConfigured &&
              !quotaExceeded &&
              !loading &&
              !loadingGoogle &&
              googleEnrichedKey !== currentAreaKey && (
                <button
                  type="button"
                  onClick={() => {
                    if (placesLib) {
                      void enrichWithGooglePlaces(area, visibleBasePlaces, currentAreaKey, false);
                    } else {
                      setManualGoogleRequestedKey(currentAreaKey);
                      requestGoogleMapsLoad();
                    }
                  }}
                  className="px-2.5 py-1 rounded-md border border-[#1C3B2E]/30 bg-[#E8EFEA] text-[#1C3B2E] hover:bg-[#DCE7E0] text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
                >
                  {lang === 'hi' ? '+ Google Maps से और जोड़ें' : '+ Load More from Google Maps'}
                </button>
              )}
            {onOpenFullMap && (
              <button
                type="button"
                onClick={onOpenFullMap}
                className="font-medium text-[#1C3B2E] hover:underline whitespace-nowrap cursor-pointer"
              >
                {t.mapExplorer.openFullMapView}
              </button>
            )}
            <button
              type="button"
              onClick={() => loadPlaces(area, true)}
              disabled={loading || loadingMore || loadingGoogle}
              className="inline-flex items-center gap-1 text-[#4C524E] hover:text-[#1C3B2E] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading || loadingMore || loadingGoogle ? 'animate-spin' : ''}`}
              />
              {t.mapExplorer.refresh}
            </button>
          </div>
        </div>

        {geoNotice && (
          <p className="text-xs text-[#1C3B2E] bg-[#E8EFEA] rounded-lg px-3.5 py-2.5">
            {geoNotice}
          </p>
        )}

        {isDemoMode && (
          <div className="rounded-lg border border-[#7A3E2D]/30 bg-[#FAF1ED] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A3E2D]">
            <span>
              {lang === 'hi' ? (
                <>
                  <strong>डेमो प्रीव्यू सक्रिय:</strong> लाइव OpenStreetMap से संपर्क नहीं हो पाने के कारण केवल नमूना भौगोलिक बिंदु दिखाए जा रहे हैं।
                </>
              ) : (
                <>
                  <strong>Demo Preview Active:</strong> Showing clearly labeled sample geographic markers because live OpenStreetMap data could not be reached.
                </>
              )}
            </span>
            <button
              type="button"
              onClick={() => loadPlaces(area, true)}
              className="font-semibold underline whitespace-nowrap cursor-pointer"
            >
              {lang === 'hi' ? 'लाइव OpenStreetMap पुनः आज़माएँ' : 'Retry Live OpenStreetMap'}
            </button>
          </div>
        )}
      </div>

      {/* Mobile View Switcher Tabs (Map vs Results) */}
      <div className="lg:hidden grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EFEAE0] border border-[#DDD6C9]">
        <button
          type="button"
          onClick={() => setMobileTab('map')}
          className={`h-11 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
            mobileTab === 'map'
              ? 'bg-[#FDFCF9] text-[#1C3B2E] shadow-xs'
              : 'text-[#4C524E]'
          }`}
        >
          <MapIcon className="w-4 h-4" aria-hidden="true" />
          <span>{t.mapExplorer.mapView}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('results')}
          className={`h-11 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
            mobileTab === 'results'
              ? 'bg-[#FDFCF9] text-[#1C3B2E] shadow-xs'
              : 'text-[#4C524E]'
          }`}
        >
          <List className="w-4 h-4" aria-hidden="true" />
          <span>
            {t.mapExplorer.resultsTab} ({filteredPlaces.length})
          </span>
        </button>
      </div>

      {/* Main Split: Live Map + Results List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Map Column */}
        <div
          className={`lg:col-span-7 xl:col-span-8 space-y-2.5 ${
            mobileTab === 'map' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Map Layer Switcher: Free Google Maps View vs OpenStreetMap */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] px-3 py-2">
            <div
              className="inline-flex items-center rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] p-0.5"
              role="group"
              aria-label={lang === 'hi' ? 'मैप चुनें' : 'Select map source'}
            >
              <button
                type="button"
                onClick={() => {
                  if (hasGooglePlaces) {
                    setMapViewChoice('auto');
                  } else {
                    setMapViewChoice('google_free');
                    if (
                      isGoogleConfigured &&
                      !quotaExceeded &&
                      placesLib &&
                      !loadingGoogle &&
                      googleEnrichedKey !== currentAreaKey
                    ) {
                      void enrichWithGooglePlaces(area, visibleBasePlaces, currentAreaKey, false);
                    }
                  }
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeMapEngine === 'google_js' || activeMapEngine === 'google_free'
                    ? 'bg-[#1C3B2E] text-[#FDFCF9] shadow-xs'
                    : 'text-[#4C524E] hover:text-[#1A1D1B]'
                }`}
              >
                {lang === 'hi' ? 'Google Maps (लाइव)' : 'Google Maps (Live)'}
              </button>
              <button
                type="button"
                onClick={() => setMapViewChoice('osm')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeMapEngine === 'osm'
                    ? 'bg-[#1C3B2E] text-[#FDFCF9] shadow-xs'
                    : 'text-[#4C524E] hover:text-[#1A1D1B]'
                }`}
              >
                OpenStreetMap
              </button>
            </div>

            <p className="text-[11px] text-[#4C524E]">
              {activeMapEngine === 'google_free'
                ? lang === 'hi'
                  ? 'इस क्षेत्र के Google पर लिस्टेड सभी होटल्स, रिसॉर्ट्स व कैंप्स — पिन पर टैप करें'
                  : 'All Google-listed hotels, resorts & camps in this area — tap any pin for info'
                : activeMapEngine === 'google_js'
                  ? lang === 'hi'
                    ? 'OpenStreetMap + Google Maps इंटरैक्टिव व्यू'
                    : 'Interactive OpenStreetMap + Google Maps view'
                  : lang === 'hi'
                    ? 'ओपनस्ट्रीमैप इंटरैक्टिव पिन और डायरेक्ट लिस्ट'
                    : 'Interactive OpenStreetMap pins synced with results'}
            </p>
          </div>

          <div className="relative">
            {pannedCenter && !loading && activeMapEngine !== 'google_free' && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20">
                <button
                  type="button"
                  onClick={handleSearchPannedArea}
                  className="px-4 py-2 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium shadow-md hover:bg-[#274E3E] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t.mapExplorer.searchThisArea}
                </button>
              </div>
            )}

            {activeMapEngine === 'google_js' ? (
              <JawaiGoogleMap
                centerArea={area}
                places={filteredPlaces}
                selectedPlaceId={selectedPlaceId}
                onSelectPlace={(place) => setSelectedPlaceId(place.id)}
                onClearSelection={() => setSelectedPlaceId(null)}
                onOpenDetails={(place, tab = 'info') => {
                  setDetailTab(tab);
                  setDetailPlace(place);
                }}
                onViewportMoved={handleViewportMoved}
                onReportCorrection={onReportCorrection}
                userLocation={userLocation}
                heightClass={mapHeight}
              />
            ) : activeMapEngine === 'google_free' ? (
              <JawaiFreeGoogleMapEmbed
                centerArea={area}
                activeCategory={activeCategory}
                keyword={keyword}
                selectedPlace={selectedPlace}
                onClearSelectedPlace={() => setSelectedPlaceId(null)}
                heightClass={mapHeight}
              />
            ) : (
              <JawaiLeafletMap
                centerArea={area}
                places={filteredPlaces}
                selectedPlaceId={selectedPlaceId}
                onSelectPlace={(place) => setSelectedPlaceId(place.id)}
                onOpenDetails={(place, tab = 'info') => {
                  setDetailTab(tab);
                  setDetailPlace(place);
                }}
                onViewportMoved={handleViewportMoved}
                onReportCorrection={onReportCorrection}
                userLocation={userLocation}
                heightClass={mapHeight}
                isVisible={mobileTab === 'map'}
              />
            )}
          </div>
        </div>

        {/* Results List Column */}
        <div
          className={`lg:col-span-5 xl:col-span-4 space-y-3 ${listMaxHeight} lg:overflow-y-auto lg:pr-1 ${
            mobileTab === 'results' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* In Free Google Maps (Live) mode without Places API data, clearly surface Google Maps results link */}
          {activeMapEngine === 'google_free' && !hasGooglePlaces && !loading && (
            <div className="rounded-xl border border-[#1C3B2E]/30 bg-[#E8EFEA]/70 p-3.5 space-y-2.5">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#1C3B2E]">
                  {lang === 'hi'
                    ? `Google Maps लिस्ट — ${area.label}`
                    : `Google Maps Results — ${area.label}`}
                </p>
                <p className="text-xs text-[#1A1D1B]/85 leading-relaxed">
                  {lang === 'hi'
                    ? 'फ्री (बिना कार्ड) मोड में Google पर लिस्टेड सभी होटल्स व रिसॉर्ट्स Map View के अंदर दिखते हैं; नीचे OpenStreetMap से मिली जगहें दिखाई जा रही हैं।'
                    : 'In free no-card mode, all Google-listed hotels & resorts appear inside Map View (Google Maps Live); OpenStreetMap places are listed below.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setMobileTab('map')}
                  className="lg:hidden px-3 py-1.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'मैप पर Google होटल्स देखें' : 'View on Google Map'}</span>
                </button>
                <a
                  href={googleFreeSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg border border-[#1C3B2E]/35 bg-[#FDFCF9] text-[#1C3B2E] text-xs font-medium hover:bg-[#F7F4EE] inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>
                    {lang === 'hi' ? 'Google Maps में पूरी लिस्ट खोलें' : 'Open Full Google List'}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          {loading ? (
            <div className="space-y-3" aria-live="polite" aria-busy="true">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 animate-pulse"
                >
                  <div className="flex gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-[#EFEAE0] shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-28 bg-[#EFEAE0] rounded" />
                      <div className="h-4 w-3/4 bg-[#EFEAE0] rounded" />
                      <div className="h-3 w-1/2 bg-[#EFEAE0] rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 text-center space-y-3"
              role="alert"
            >
              <AlertCircle className="w-7 h-7 text-[#7A3E2D] mx-auto" aria-hidden="true" />
              <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                {t.mapExplorer.unavailableTitle}
              </h3>
              <p className="text-sm text-[#4C524E] leading-relaxed">{error}</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => loadPlaces(area, true)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t.mapExplorer.retryLive}
                </button>
                <button
                  type="button"
                  onClick={handleEnableDemoPreview}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-xs font-medium hover:border-[#1C3B2E] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t.mapExplorer.loadDemo}
                </button>
              </div>
            </div>
          ) : filteredPlaces.length === 0 ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 text-center space-y-3">
              <Compass className="w-7 h-7 text-[#1C3B2E] mx-auto opacity-80" aria-hidden="true" />
              <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                {t.mapExplorer.noMatchesTitle}
              </h3>
              <p className="text-sm text-[#4C524E] leading-relaxed">
                {t.mapExplorer.noMatchesBody}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {activeCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => onCategoryChange('all')}
                    className="px-3.5 py-2 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {t.mapExplorer.showAllCategories} ({places.length})
                  </button>
                )}
                {area.radiusMeters < 40000 && (
                  <button
                    type="button"
                    onClick={() => onAreaChange({ ...area, radiusMeters: 40000 })}
                    className="px-3.5 py-2 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-xs font-medium hover:border-[#1C3B2E] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {t.mapExplorer.expand40}
                  </button>
                )}
                {keyword && (
                  <button
                    type="button"
                    onClick={() => setKeyword('')}
                    className="px-3.5 py-2 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-xs font-medium hover:border-[#1C3B2E] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {t.mapExplorer.clearKeyword}
                  </button>
                )}
              </div>
            </div>
          ) : (
            filteredPlaces.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                isSelected={place.id === selectedPlaceId}
                onOpenDetails={(item, tab = 'info') => {
                  setDetailTab(tab);
                  setDetailPlace(item);
                }}
                onLocateOnMap={handleSelectPlace}
                onReportCorrection={onReportCorrection}
                onClaimProperty={onClaimProperty}
              />
            ))
          )}
        </div>
      </div>

      {/* In-Site Website Preview / Place Details Modal */}
      <PlaceDetailModal
        place={detailPlace}
        allPlaces={visibleBasePlaces}
        initialTab={detailTab}
        onClose={() => setDetailPlace(null)}
        onSelectAnotherPlace={(other) => {
          setDetailTab('info');
          setDetailPlace(other);
        }}
        onFocusOnMap={handleSelectPlace}
        onReportCorrection={onReportCorrection}
        onClaimProperty={onClaimProperty}
      />

      {/* Mandatory OpenStreetMap & Google Maps Platform Attribution */}
      <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/60 px-4 py-3 text-xs text-[#4C524E] leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p>
          {t.mapExplorer.attributionPrefix}{' '}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1C3B2E] font-medium underline"
          >
            OpenStreetMap
          </a>
          {isGoogleConfigured && (
            <>
              {' & '}
              <a
                href="https://cloud.google.com/maps-platform/terms?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1C3B2E] font-medium underline"
              >
                Google Maps Platform
              </a>
            </>
          )}{' '}
          {t.mapExplorer.attributionSuffix}
        </p>
      </div>
    </div>
  );
}
