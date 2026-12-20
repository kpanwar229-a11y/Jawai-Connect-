import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  ZoomControl,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { ExternalLink, Globe, MapPin, Phone, Clock } from 'lucide-react';
import type { OsmPlace, SearchArea } from '../../types/osm';
import { CATEGORY_MAP } from '../../data/categories';
import { useLanguage } from '../../context/LanguageContext';
import { getSafeExternalUrl, getSafeTelHref } from '../../utils/safeUrl';

interface JawaiLeafletMapProps {
  centerArea: SearchArea;
  places: OsmPlace[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: OsmPlace) => void;
  onOpenDetails: (place: OsmPlace, tab?: 'info' | 'website') => void;
  onViewportMoved: (lat: number, lng: number, zoom: number) => void;
  onReportCorrection: (place: OsmPlace) => void;
  userLocation?: { lat: number; lng: number } | null;
  heightClass?: string;
  isVisible?: boolean;
}

function createCategoryMarkerIcon(
  category: OsmPlace['primaryCategory'],
  isSelected: boolean,
  isDemo?: boolean
): L.DivIcon {
  const meta = CATEGORY_MAP[category];
  const bg = isSelected ? '#1A1D1B' : isDemo ? '#6B5B45' : meta.markerBg;
  const size = isSelected ? 34 : 26;
  const ring = isSelected ? '0 0 0 4px rgba(28, 59, 46, 0.28)' : '0 2px 6px rgba(26, 29, 27, 0.32)';

  const svgSymbol = (() => {
    switch (category) {
      case 'hotels':
        return '<path d="M4 17V9a1 1 0 0 1 1-1h5v9M10 12h9a1 1 0 0 1 1 1v4M4 15h16" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
      case 'resorts':
        return '<path d="M12 4l-5 7h3l-4 6h12l-4-6h3l-5-7zM12 17v3" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
      case 'safari':
        return '<circle cx="8" cy="14" r="3" stroke="white" stroke-width="1.8" fill="none"/><circle cx="16" cy="14" r="3" stroke="white" stroke-width="1.8" fill="none"/><path d="M10.5 12l.5-4h2l.5 4" stroke="white" stroke-width="1.6" fill="none"/>';
      case 'camping':
        return '<path d="M4 18L12 5l8 13H4zm8-5l-3 5h6l-3-5z" stroke="white" stroke-width="1.7" stroke-linejoin="round" fill="none"/>';
      case 'restaurants':
        return '<path d="M8 5v6m-2-6v3a2 2 0 0 0 4 0V5m-2 6v8m8-14v14m0-14c-2 1-2 4-2 6h2" stroke="white" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
      case 'tourist_places':
        return '<path d="M3 18l6-10 4 6 3-4 5 8H3z" stroke="white" stroke-width="1.7" stroke-linejoin="round" fill="none"/>';
    }
  })();

  const html = `
    <div style="
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:${bg};
      border:2px solid #FDFCF9;
      box-shadow:${ring};
      display:flex;
      align-items:center;
      justify-content:center;
      transition:transform 150ms ease;
    ">
      <svg width="${Math.round(size * 0.58)}" height="${Math.round(size * 0.58)}" viewBox="0 0 24 24">
        ${svgSymbol}
      </svg>
    </div>
  `;

  return L.divIcon({
    className: 'jawai-marker-icon',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2 - 4],
  });
}

const USER_LOCATION_ICON = L.divIcon({
  className: 'jawai-marker-icon',
  html: `
    <div style="
      width:18px;
      height:18px;
      border-radius:9999px;
      background:#1D4ED8;
      border:3px solid #FFFFFF;
      box-shadow:0 0 0 5px rgba(29,78,216,0.22);
    "></div>
  `,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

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

function safeMoveMap(
  map: L.Map,
  lat: number,
  lng: number,
  zoom: number,
  animate: boolean
) {
  if (!isValidLatLng(lat, lng)) return;
  const safeZoom = Number.isFinite(zoom) ? Math.max(3, Math.min(18, zoom)) : 12;

  try {
    map.invalidateSize({ animate: false });
    const size = map.getSize();
    if (animate && size.x > 0 && size.y > 0) {
      map.flyTo([lat, lng], safeZoom, { duration: 0.65 });
    } else {
      map.setView([lat, lng], safeZoom, { animate: false });
    }
  } catch {
    try {
      map.setView([lat, lng], safeZoom, { animate: false });
    } catch {
      // Ignore transient container mount states
    }
  }
}

function MapController({
  centerArea,
  selectedPlace,
  onViewportMoved,
  isVisible,
}: {
  centerArea: SearchArea;
  selectedPlace: OsmPlace | null;
  onViewportMoved: (lat: number, lng: number, zoom: number) => void;
  isVisible?: boolean;
}) {
  const map = useMap();
  const initialKey = isValidLatLng(centerArea.lat, centerArea.lng)
    ? `${centerArea.lat.toFixed(4)}_${centerArea.lng.toFixed(4)}_${centerArea.zoom}`
    : '';
  const lastCenterKey = useRef<string>(initialKey);
  const lastSelectedId = useRef<string | null>(null);

  useEffect(() => {
    if (!isValidLatLng(centerArea.lat, centerArea.lng)) return;
    const key = `${centerArea.lat.toFixed(4)}_${centerArea.lng.toFixed(4)}_${centerArea.zoom}`;
    if (key !== lastCenterKey.current) {
      lastCenterKey.current = key;
      safeMoveMap(map, centerArea.lat, centerArea.lng, centerArea.zoom, true);
    }
  }, [centerArea, map]);

  useEffect(() => {
    if (
      selectedPlace &&
      selectedPlace.id !== lastSelectedId.current &&
      isValidLatLng(selectedPlace.lat, selectedPlace.lng)
    ) {
      lastSelectedId.current = selectedPlace.id;
      const currentZoom = map.getZoom();
      const targetZoom = Number.isFinite(currentZoom) ? Math.max(currentZoom, 14) : 14;
      safeMoveMap(map, selectedPlace.lat, selectedPlace.lng, targetZoom, true);
    }
  }, [selectedPlace, map]);

  useEffect(() => {
    if (isVisible) {
      const timer = window.setTimeout(() => {
        map.invalidateSize({ animate: false });
        if (selectedPlace && isValidLatLng(selectedPlace.lat, selectedPlace.lng)) {
          const currentZoom = map.getZoom();
          const targetZoom = Number.isFinite(currentZoom) ? Math.max(currentZoom, 14) : 14;
          safeMoveMap(map, selectedPlace.lat, selectedPlace.lng, targetZoom, false);
        } else if (isValidLatLng(centerArea.lat, centerArea.lng)) {
          safeMoveMap(map, centerArea.lat, centerArea.lng, centerArea.zoom, false);
        }
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [isVisible, map, centerArea, selectedPlace]);

  useMapEvents({
    moveend: () => {
      const size = map.getSize();
      if (size.x === 0 || size.y === 0) return;
      const c = map.getCenter();
      const z = map.getZoom();
      if (isValidLatLng(c.lat, c.lng) && Number.isFinite(z)) {
        onViewportMoved(c.lat, c.lng, z);
      }
    },
  });

  return null;
}

function PlaceMarkerItem({
  place,
  isSelected,
  onSelect,
  onOpenDetails,
  onReportCorrection,
}: {
  place: OsmPlace;
  isSelected: boolean;
  onSelect: (place: OsmPlace) => void;
  onOpenDetails: (place: OsmPlace, tab?: 'info' | 'website') => void;
  onReportCorrection: (place: OsmPlace) => void;
}) {
  const { t } = useLanguage();
  const markerRef = useRef<L.Marker | null>(null);
  const icon = useMemo(
    () => createCategoryMarkerIcon(place.primaryCategory, isSelected, place.isDemo),
    [place.primaryCategory, isSelected, place.isDemo]
  );

  useEffect(() => {
    if (isSelected && markerRef.current) {
      markerRef.current.openPopup();
    }
  }, [isSelected]);

  return (
    <Marker
      ref={markerRef}
      position={[place.lat, place.lng]}
      icon={icon}
      zIndexOffset={isSelected ? 1000 : 0}
      eventHandlers={{
        click: () => onSelect(place),
      }}
    >
      <Popup maxWidth={300}>
        <div className="p-3.5 text-[#1A1D1B]">
          <p className="text-[11px] font-medium text-[#4C524E]">
            {t.categories.items[place.primaryCategory]?.shortLabel ?? place.osmTagLabel}
            {typeof place.distanceKm === 'number'
              ? ` · ${place.distanceKm.toFixed(1)} ${t.placeCard.away}`
              : ''}
          </p>
          <h4 className="font-serif text-base font-medium text-[#1A1D1B] mt-0.5 leading-snug">
            {place.name}
          </h4>

          {place.isDemo && (
            <p className="mt-1.5 text-[11px] font-medium text-[#7A3E2D]">
              {t.placeCard.demoWarning}
            </p>
          )}

          <div className="mt-2.5 space-y-1.5 text-xs text-[#4C524E] border-t border-[#EFEAE0] pt-2.5">
            <div className="flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1C3B2E]" aria-hidden="true" />
              <span className="font-mono text-[11px] tabular-nums">
                {place.lat.toFixed(5)}, {place.lng.toFixed(5)}
              </span>
            </div>

            {place.address && (
              <p className="leading-snug text-[#1A1D1B]">{place.address}</p>
            )}

            {place.phone && getSafeTelHref(place.phone) && (
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 shrink-0 text-[#1C3B2E]" aria-hidden="true" />
                <a
                  href={getSafeTelHref(place.phone)}
                  className="text-[#1C3B2E] hover:underline font-medium"
                >
                  {place.phone}
                </a>
              </div>
            )}

            {place.website && getSafeExternalUrl(place.website) && (
              <div className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 shrink-0 text-[#1C3B2E]" aria-hidden="true" />
                <a
                  href={getSafeExternalUrl(place.website)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1C3B2E] hover:underline truncate max-w-[200px]"
                >
                  {place.website.replace(/^https?:\/\//i, '')}
                </a>
              </div>
            )}

            {place.openingHours && (
              <div className="flex items-start gap-1.5">
                <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1C3B2E]" aria-hidden="true" />
                <span>{place.openingHours}</span>
              </div>
            )}
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#EFEAE0] space-y-2">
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
                href={place.osmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#1C3B2E] hover:underline whitespace-nowrap"
              >
                OpenStreetMap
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
      </Popup>
    </Marker>
  );
}

export function JawaiLeafletMap({
  centerArea,
  places,
  selectedPlaceId,
  onSelectPlace,
  onOpenDetails,
  onViewportMoved,
  onReportCorrection,
  userLocation,
  heightClass = 'h-[480px] lg:h-[620px]',
  isVisible = true,
}: JawaiLeafletMapProps) {

  const validPlaces = useMemo(
    () => places.filter((p) => isValidLatLng(p.lat, p.lng)),
    [places]
  );

  const selectedPlace = useMemo(
    () => validPlaces.find((p) => p.id === selectedPlaceId) ?? null,
    [validPlaces, selectedPlaceId]
  );

  const initialCenter: [number, number] = isValidLatLng(centerArea.lat, centerArea.lng)
    ? [centerArea.lat, centerArea.lng]
    : [25.0938, 73.1518];
  const initialZoom = Number.isFinite(centerArea.zoom) ? centerArea.zoom : 11;

  return (
    <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-[#DDD6C9] bg-[#EFEAE0]`}>
      <MapContainer
        center={initialCenter}
        zoom={initialZoom}
        scrollWheelZoom={true}
        zoomControl={false}
        className="w-full h-full"
      >
        <ZoomControl position="topright" />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        <MapController
          centerArea={centerArea}
          selectedPlace={selectedPlace}
          onViewportMoved={onViewportMoved}
          isVisible={isVisible}
        />

        {userLocation && isValidLatLng(userLocation.lat, userLocation.lng) && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={USER_LOCATION_ICON}>
            <Popup>
              <div className="p-3 text-xs text-[#1A1D1B]">
                <p className="font-semibold">Your current location</p>
                <p className="font-mono text-[11px] text-[#4C524E] mt-1 tabular-nums">
                  {userLocation.lat.toFixed(5)}, {userLocation.lng.toFixed(5)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}

        {validPlaces.map((place) => (
          <PlaceMarkerItem
            key={place.id}
            place={place}
            isSelected={place.id === selectedPlaceId}
            onSelect={onSelectPlace}
            onOpenDetails={onOpenDetails}
            onReportCorrection={onReportCorrection}
          />
        ))}
      </MapContainer>
    </div>
  );
}
