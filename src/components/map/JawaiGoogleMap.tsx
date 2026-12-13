import { useEffect, useMemo, useRef } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import { Clock, ExternalLink, Globe, MapPin, Phone, Star } from 'lucide-react';
import type { OsmPlace, SearchArea } from '../../types/osm';
import { CATEGORY_MAP } from '../../data/categories';
import { useLanguage } from '../../context/LanguageContext';
import { consumeGoogleQuota } from '../../services/googleQuotaGuard';

interface JawaiGoogleMapProps {
  centerArea: SearchArea;
  places: OsmPlace[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: OsmPlace) => void;
  onClearSelection?: () => void;
  onOpenDetails: (place: OsmPlace, tab?: 'info' | 'website') => void;
  onViewportMoved: (lat: number, lng: number, zoom: number) => void;
  onReportCorrection: (place: OsmPlace) => void;
  userLocation?: { lat: number; lng: number } | null;
  heightClass?: string;
}

function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function GoogleMapCameraSync({
  centerArea,
  selectedPlace,
}: {
  centerArea: SearchArea;
  selectedPlace: OsmPlace | null;
}) {
  const map = useMap();
  const lastCenterKey = useRef<string>(
    `${centerArea.lat.toFixed(4)}_${centerArea.lng.toFixed(4)}_${centerArea.zoom}`
  );
  const lastSelectedId = useRef<string | null>(null);

  useEffect(() => {
    if (!map || !isValidLatLng(centerArea.lat, centerArea.lng)) return;
    const key = `${centerArea.lat.toFixed(4)}_${centerArea.lng.toFixed(4)}_${centerArea.zoom}`;
    if (key !== lastCenterKey.current) {
      lastCenterKey.current = key;
      map.panTo({ lat: centerArea.lat, lng: centerArea.lng });
      map.setZoom(Math.max(5, Math.min(18, centerArea.zoom || 12)));
    }
  }, [map, centerArea.lat, centerArea.lng, centerArea.zoom]);

  useEffect(() => {
    if (!map || !selectedPlace) return;
    if (
      selectedPlace.id !== lastSelectedId.current &&
      isValidLatLng(selectedPlace.lat, selectedPlace.lng)
    ) {
      lastSelectedId.current = selectedPlace.id;
      map.panTo({ lat: selectedPlace.lat, lng: selectedPlace.lng });
      const currentZoom = map.getZoom() ?? 12;
      if (currentZoom < 14) {
        map.setZoom(14);
      }
    }
  }, [map, selectedPlace]);

  return null;
}

function CategoryPinSvg({ category, size }: { category: OsmPlace['primaryCategory']; size: number }) {
  const iconSize = Math.round(size * 0.56);
  switch (category) {
    case 'hotels':
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M4 17V9a1 1 0 0 1 1-1h5v9M10 12h9a1 1 0 0 1 1 1v4M4 15h16"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );
    case 'resorts':
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 4l-5 7h3l-4 6h12l-4-6h3l-5-7zM12 17v3"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );
    case 'safari':
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="8" cy="14" r="3" stroke="white" strokeWidth="1.8" fill="none" />
          <circle cx="16" cy="14" r="3" stroke="white" strokeWidth="1.8" fill="none" />
          <path d="M10.5 12l.5-4h2l.5 4" stroke="white" strokeWidth="1.6" fill="none" />
        </svg>
      );
    case 'camping':
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M4 18L12 5l8 13H4zm8-5l-3 5h6l-3-5z"
            stroke="white"
            strokeWidth="1.7"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );
    case 'restaurants':
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M8 5v6m-2-6v3a2 2 0 0 0 4 0V5m-2 6v8m8-14v14m0-14c-2 1-2 4-2 6h2"
            stroke="white"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );
    case 'tourist_places':
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M3 18l6-10 4 6 3-4 5 8H3z"
            stroke="white"
            strokeWidth="1.7"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );
  }
}

function GooglePlaceMarkerItem({
  place,
  isSelected,
  onSelect,
  onCloseInfoWindow,
  onOpenDetails,
  onReportCorrection,
}: {
  place: OsmPlace;
  isSelected: boolean;
  onSelect: (place: OsmPlace) => void;
  onCloseInfoWindow: () => void;
  onOpenDetails: (place: OsmPlace, tab?: 'info' | 'website') => void;
  onReportCorrection: (place: OsmPlace) => void;
}) {
  const { lang, t } = useLanguage();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const meta = CATEGORY_MAP[place.primaryCategory];
  const bg = isSelected ? '#1A1D1B' : meta.markerBg;
  const size = isSelected ? 36 : 28;

  const externalUrl = place.googleMapsUri || place.osmUrl;
  const externalLabel =
    place.source === 'google'
      ? 'Google Maps'
      : place.source === 'hybrid'
        ? 'Google Maps'
        : 'OpenStreetMap';

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: place.lat, lng: place.lng }}
        title={place.name}
        zIndex={isSelected ? 1000 : 10}
        onClick={() => onSelect(place)}
      >
        <div
          className="rounded-full border-2 border-[#FDFCF9] flex items-center justify-center transition-transform cursor-pointer"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            backgroundColor: bg,
            boxShadow: isSelected
              ? '0 0 0 4px rgba(28, 59, 46, 0.28)'
              : '0 2px 6px rgba(26, 29, 27, 0.34)',
          }}
        >
          <CategoryPinSvg category={place.primaryCategory} size={size} />
        </div>
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={300}
          onCloseClick={onCloseInfoWindow}
        >
          <div className="p-1 text-[#1A1D1B] max-w-[268px]">
            <p className="text-[11px] font-medium text-[#4C524E]">
              {t.categories.items[place.primaryCategory]?.shortLabel ?? place.osmTagLabel}
              {typeof place.distanceKm === 'number'
                ? ` · ${place.distanceKm.toFixed(1)} ${t.placeCard.away}`
                : ''}
            </p>
            <h4 className="font-serif text-base font-medium text-[#1A1D1B] mt-0.5 leading-snug">
              {place.name}
            </h4>

            {typeof place.rating === 'number' && (
              <div className="mt-1 flex items-center gap-1 text-xs font-medium text-[#1A1D1B]">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">{place.rating.toFixed(1)}</span>
                {typeof place.userRatingCount === 'number' && place.userRatingCount > 0 && (
                  <span className="text-[#4C524E] font-normal tabular-nums">
                    ({place.userRatingCount.toLocaleString('en-IN')}{' '}
                    {lang === 'hi' ? 'समीक्षाएँ' : 'reviews'})
                  </span>
                )}
              </div>
            )}

            <div className="mt-2 space-y-1.5 text-xs text-[#4C524E] border-t border-[#EFEAE0] pt-2">
              {place.address && (
                <div className="flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1C3B2E]" aria-hidden="true" />
                  <span className="leading-snug text-[#1A1D1B]">{place.address}</span>
                </div>
              )}

              {place.phone && (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 shrink-0 text-[#1C3B2E]" aria-hidden="true" />
                  <a
                    href={`tel:${place.phone.replace(/\s+/g, '')}`}
                    className="text-[#1C3B2E] hover:underline font-medium tabular-nums"
                  >
                    {place.phone}
                  </a>
                </div>
              )}

              {place.website && (
                <div className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 shrink-0 text-[#1C3B2E]" aria-hidden="true" />
                  <span className="text-[#1C3B2E] truncate max-w-[200px]">
                    {place.website.replace(/^https?:\/\//i, '')}
                  </span>
                </div>
              )}

              {place.openingHours && (
                <div className="flex items-start gap-1.5">
                  <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1C3B2E]" aria-hidden="true" />
                  <span>{place.openingHours}</span>
                </div>
              )}
            </div>

            <div className="mt-3 pt-2 border-t border-[#EFEAE0] space-y-2">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenDetails(place, 'info')}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] hover:bg-[#274E3E] text-xs font-medium transition-colors cursor-pointer"
                >
                  {t.placeCard.viewInfo}
                </button>
                {place.website && (
                  <button
                    type="button"
                    onClick={() => onOpenDetails(place, 'website')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#E8EFEA] text-[#1C3B2E] hover:bg-[#DCE7E0] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.placeCard.website}
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#1C3B2E] hover:underline whitespace-nowrap"
                >
                  <span>{externalLabel}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => onReportCorrection(place)}
                  className="text-[#4C524E] hover:text-[#1A1D1B] underline whitespace-nowrap cursor-pointer"
                >
                  {t.placeModal.suggestCorrection}
                </button>
              </div>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function JawaiGoogleMap({
  centerArea,
  places,
  selectedPlaceId,
  onSelectPlace,
  onClearSelection,
  onOpenDetails,
  onViewportMoved,
  onReportCorrection,
  userLocation,
  heightClass = 'h-[480px] lg:h-[620px]',
}: JawaiGoogleMapProps) {
  const { lang } = useLanguage();
  const countedLoadRef = useRef(false);

  useEffect(() => {
    if (!countedLoadRef.current) {
      countedLoadRef.current = true;
      consumeGoogleQuota('mapLoads');
    }
  }, []);

  const validPlaces = useMemo(
    () => places.filter((p) => isValidLatLng(p.lat, p.lng)),
    [places]
  );

  const selectedPlace = useMemo(
    () => validPlaces.find((p) => p.id === selectedPlaceId) ?? null,
    [validPlaces, selectedPlaceId]
  );

  const defaultCenter = isValidLatLng(centerArea.lat, centerArea.lng)
    ? { lat: centerArea.lat, lng: centerArea.lng }
    : { lat: 25.0938, lng: 73.1518 };
  const defaultZoom = Number.isFinite(centerArea.zoom) ? centerArea.zoom : 12;

  return (
    <div
      className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-[#DDD6C9] bg-[#EFEAE0]`}
    >
      <GoogleMap
        defaultCenter={defaultCenter}
        defaultZoom={defaultZoom}
        mapId="DEMO_MAP_ID"
        gestureHandling="greedy"
        streetViewControl={false}
        mapTypeControl={true}
        fullscreenControl={true}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
        onIdle={(ev) => {
          const mapInstance = ev.map;
          const center = mapInstance.getCenter();
          const zoom = mapInstance.getZoom();
          if (center && typeof zoom === 'number' && isValidLatLng(center.lat(), center.lng())) {
            onViewportMoved(center.lat(), center.lng(), zoom);
          }
        }}
      >
        <GoogleMapCameraSync centerArea={centerArea} selectedPlace={selectedPlace} />

        {userLocation && isValidLatLng(userLocation.lat, userLocation.lng) && (
          <AdvancedMarker
            position={{ lat: userLocation.lat, lng: userLocation.lng }}
            title={lang === 'hi' ? 'आपका वर्तमान स्थान' : 'Your current location'}
            zIndex={900}
          >
            <div
              className="w-[18px] h-[18px] rounded-full bg-[#1D4ED8] border-[3px] border-white"
              style={{ boxShadow: '0 0 0 5px rgba(29, 78, 216, 0.22)' }}
            />
          </AdvancedMarker>
        )}

        {validPlaces.map((place) => (
          <GooglePlaceMarkerItem
            key={place.id}
            place={place}
            isSelected={place.id === selectedPlaceId}
            onSelect={onSelectPlace}
            onCloseInfoWindow={() => onClearSelection?.()}
            onOpenDetails={onOpenDetails}
            onReportCorrection={onReportCorrection}
          />
        ))}
      </GoogleMap>
    </div>
  );
}
