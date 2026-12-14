import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Loader2, MapPin, RotateCcw } from 'lucide-react';
import type { OsmPlace, PlaceCategory, SearchArea } from '../../types/osm';
import { useLanguage } from '../../context/LanguageContext';

interface JawaiFreeGoogleMapEmbedProps {
  centerArea: SearchArea;
  activeCategory: PlaceCategory;
  keyword?: string;
  selectedPlace?: OsmPlace | null;
  onClearSelectedPlace?: () => void;
  heightClass?: string;
}

function cleanAreaNameForGoogle(label: string): string {
  const trimmed = label.trim();
  if (
    !trimmed ||
    /^map area\s*\(/i.test(trimmed) ||
    /^मैप क्षेत्र/i.test(trimmed) ||
    /^near your location/i.test(trimmed) ||
    /^जवाई में आपके पास/i.test(trimmed)
  ) {
    return 'Jawai, Pali, Rajasthan';
  }
  const hasRajasthan = /rajasthan|राजस्थान/i.test(trimmed);
  if (hasRajasthan) return trimmed;
  const hasPali = /pali|पाली/i.test(trimmed);
  return hasPali ? `${trimmed}, Rajasthan` : `${trimmed}, Pali, Rajasthan`;
}

function categorySearchTerm(category: PlaceCategory): string {
  switch (category) {
    case 'hotels':
      return 'hotels';
    case 'resorts':
      return 'resorts';
    case 'safari':
      return 'leopard safari';
    case 'camping':
      return 'camps and resorts';
    case 'restaurants':
      return 'restaurants';
    case 'tourist_places':
      return 'tourist places';
    case 'all':
    default:
      return 'hotels resorts camps';
  }
}

function zoomFromRadius(radiusMeters: number, fallbackZoom: number): number {
  if (radiusMeters <= 10000) return 13;
  if (radiusMeters <= 25000) return 12;
  if (radiusMeters <= 40000) return 11;
  return Math.max(10, Math.min(15, fallbackZoom || 12));
}

export function JawaiFreeGoogleMapEmbed({
  centerArea,
  activeCategory,
  keyword = '',
  selectedPlace = null,
  onClearSelectedPlace,
  heightClass = 'h-[480px] lg:h-[620px]',
}: JawaiFreeGoogleMapEmbedProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const areaClean = useMemo(
    () => cleanAreaNameForGoogle(centerArea.label),
    [centerArea.label]
  );

  const { query, lat, lng, zoom, displayLabel } = useMemo(() => {
    if (selectedPlace && Number.isFinite(selectedPlace.lat) && Number.isFinite(selectedPlace.lng)) {
      const placeQuery = selectedPlace.address
        ? `${selectedPlace.name}, ${selectedPlace.address}`
        : `${selectedPlace.name}, ${areaClean}`;
      return {
        query: placeQuery,
        lat: selectedPlace.lat,
        lng: selectedPlace.lng,
        zoom: 15,
        displayLabel: selectedPlace.name,
      };
    }

    const trimmedKeyword = keyword.trim();
    const searchTerm = trimmedKeyword || categorySearchTerm(activeCategory);
    const fullQuery = `${searchTerm} near ${areaClean}`;
    return {
      query: fullQuery,
      lat: centerArea.lat,
      lng: centerArea.lng,
      zoom: zoomFromRadius(centerArea.radiusMeters, centerArea.zoom),
      displayLabel: trimmedKeyword
        ? `${trimmedKeyword} · ${centerArea.label}`
        : `${searchTerm} · ${centerArea.label}`,
    };
  }, [
    selectedPlace,
    keyword,
    activeCategory,
    areaClean,
    centerArea.lat,
    centerArea.lng,
    centerArea.radiusMeters,
    centerArea.zoom,
    centerArea.label,
  ]);

  const embedUrl = useMemo(() => {
    const params = new URLSearchParams({
      q: query,
      ll: `${lat.toFixed(5)},${lng.toFixed(5)}`,
      z: String(zoom),
      hl: isHi ? 'hi' : 'en',
      output: 'embed',
    });
    return `https://maps.google.com/maps?${params.toString()}`;
  }, [query, lat, lng, zoom, isHi]);

  const openInMapsUrl = useMemo(
    () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
    [query]
  );

  const isLoading = loadedSrc !== embedUrl;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoadedSrc(embedUrl);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [embedUrl]);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-[#DDD6C9] bg-[#EFEAE0] flex flex-col`}
    >
      <div className="relative flex-1 min-h-0 w-full">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#F7F4EE]/90 text-xs text-[#4C524E] pointer-events-none">
            <Loader2 className="w-5 h-5 animate-spin text-[#1C3B2E]" aria-hidden="true" />
            <span>
              {isHi
                ? 'Google Maps लोड हो रहा है...'
                : 'Loading Google Maps...'}
            </span>
          </div>
        )}

        <iframe
          key={embedUrl}
          src={embedUrl}
          title={
            isHi
              ? `Google Maps — ${displayLabel}`
              : `Google Maps — ${displayLabel}`
          }
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setLoadedSrc(embedUrl)}
          className="w-full h-full border-0"
          allowFullScreen
        />
      </div>

      {/* Compact Footer Strip inside the Map Frame */}
      <div className="px-3 py-2 bg-[#FDFCF9] border-t border-[#DDD6C9] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 min-w-0 text-[#4C524E]">
          <MapPin className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0" aria-hidden="true" />
          <span className="truncate font-medium text-[#1A1D1B] capitalize">
            {displayLabel}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {selectedPlace && onClearSelectedPlace && (
            <button
              type="button"
              onClick={onClearSelectedPlace}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] hover:border-[#1C3B2E] font-medium cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>{isHi ? 'पूरा क्षेत्र देखें' : 'Show Area'}</span>
            </button>
          )}
          <a
            href={openInMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#1C3B2E] hover:underline whitespace-nowrap"
          >
            <span>{isHi ? 'Google Maps में खोलें' : 'Open in Google Maps'}</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
