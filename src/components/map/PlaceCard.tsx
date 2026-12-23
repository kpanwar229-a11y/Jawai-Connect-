import { BadgeCheck, Clock, ExternalLink, Globe, Info, MapPin, Phone, Star } from 'lucide-react';
import type { OsmPlace } from '../../types/osm';
import { NeutralPlaceTile } from '../CategoryIcon';
import { useLanguage } from '../../context/LanguageContext';
import { useGeoRegion } from '../../context/GeoRegionContext';

interface PlaceCardProps {
  place: OsmPlace;
  isSelected: boolean;
  onOpenDetails: (place: OsmPlace, tab?: 'info' | 'website') => void;
  onLocateOnMap: (place: OsmPlace) => void;
  onReportCorrection: (place: OsmPlace) => void;
  onClaimProperty?: (place: OsmPlace) => void;
}

export function PlaceCard({
  place,
  isSelected,
  onOpenDetails,
  onLocateOnMap,
  onReportCorrection,
  onClaimProperty,
}: PlaceCardProps) {
  const { lang, t } = useLanguage();
  const { canSeeIndiaPartnerOnboarding } = useGeoRegion();
  const isClaimableBusiness =
    canSeeIndiaPartnerOnboarding && !place.isDemo && place.primaryCategory !== 'tourist_places';

  const sourceLabel = place.isDemo
    ? 'Demo'
    : place.source === 'google'
      ? 'Google Maps'
      : place.source === 'hybrid'
        ? 'OSM + Google'
        : 'OpenStreetMap';

  const externalUrl = place.googleMapsUri || place.osmUrl;
  const externalLabel =
    place.source === 'google' ? 'Google Maps' : t.placeCard.osm;

  return (
    <article
      className={`rounded-xl border transition-colors p-4 ${
        isSelected
          ? 'bg-[#FDFCF9] border-[#1C3B2E] ring-1 ring-[#1C3B2E]/20'
          : 'bg-[#FDFCF9] border-[#DDD6C9] hover:border-[#1C3B2E]/60'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <button
          type="button"
          onClick={() => onOpenDetails(place, 'info')}
          aria-label={`${t.placeCard.viewInfo}: ${place.name}`}
          className="shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C3B2E] rounded-xl"
        >
          <NeutralPlaceTile category={place.primaryCategory} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#4C524E]">
            <span className="font-medium text-[#1C3B2E]">
              {t.categories.items[place.primaryCategory]?.shortLabel ?? place.osmTagLabel}
            </span>
            {typeof place.distanceKm === 'number' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {place.distanceKm.toFixed(1)} {t.placeCard.away}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{sourceLabel}</span>
          </div>

          <h3 className="mt-1 font-serif text-lg font-medium text-[#1A1D1B] leading-snug">
            <button
              type="button"
              onClick={() => onOpenDetails(place, 'info')}
              className="text-left hover:text-[#1C3B2E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
            >
              {place.name}
            </button>
          </h3>

          {typeof place.rating === 'number' && (
            <div className="mt-1 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-[#1A1D1B] tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                {place.rating.toFixed(1)}
              </span>
              {typeof place.userRatingCount === 'number' && place.userRatingCount > 0 && (
                <span className="text-[#4C524E] tabular-nums">
                  ({place.userRatingCount.toLocaleString('en-US')} reviews)
                </span>
              )}
            </div>
          )}

          {place.editorialSummary && (
            <p className="mt-1.5 text-xs text-[#4C524E] leading-relaxed line-clamp-2">
              {place.editorialSummary}
            </p>
          )}

          {place.isDemo && (
            <p className="mt-1 text-xs font-medium text-[#7A3E2D]">
              {t.placeCard.demoWarning}
            </p>
          )}

          <dl className="mt-2.5 space-y-1.5 text-xs text-[#4C524E]">
            <div className="flex items-start gap-2">
              <dt className="sr-only">{t.placeModal.coordinates}</dt>
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1C3B2E]" aria-hidden="true" />
              <dd className="font-mono text-[11px] tabular-nums">
                {place.lat.toFixed(5)}° N, {place.lng.toFixed(5)}° E
              </dd>
            </div>

            {place.address && (
              <div className="flex items-start gap-2">
                <dt className="sr-only">{t.placeModal.address}</dt>
                <dd className="text-[#1A1D1B] leading-relaxed pl-5.5">{place.address}</dd>
              </div>
            )}

            {place.phone && (
              <div className="flex items-center gap-2">
                <dt className="sr-only">{t.placeModal.phone}</dt>
                <Phone className="w-3.5 h-3.5 shrink-0 text-[#1C3B2E]" aria-hidden="true" />
                <dd>
                  <a
                    href={`tel:${place.phone.replace(/\s+/g, '')}`}
                    className="text-[#1C3B2E] hover:underline font-medium tabular-nums"
                  >
                    {place.phone}
                  </a>
                </dd>
              </div>
            )}

            {place.website && (
              <div className="flex items-center gap-2">
                <dt className="sr-only">{t.placeCard.website}</dt>
                <Globe className="w-3.5 h-3.5 shrink-0 text-[#1C3B2E]" aria-hidden="true" />
                <dd className="truncate">
                  <button
                    type="button"
                    onClick={() => onOpenDetails(place, 'website')}
                    className="text-[#1C3B2E] hover:underline font-medium truncate max-w-full cursor-pointer text-left"
                  >
                    {place.website.replace(/^https?:\/\//i, '')}
                  </button>
                </dd>
              </div>
            )}

            {place.openingHours && (
              <div className="flex items-start gap-2">
                <dt className="sr-only">{t.placeModal.timings}</dt>
                <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1C3B2E]" aria-hidden="true" />
                <dd>{place.openingHours}</dd>
              </div>
            )}
          </dl>

          <div className="mt-3.5 pt-3 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenDetails(place, 'info')}
                className="px-3 py-1.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] hover:bg-[#274E3E] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.placeCard.viewInfo}</span>
              </button>

              {place.website && (
                <button
                  type="button"
                  onClick={() => onOpenDetails(place, 'website')}
                  className="px-3 py-1.5 rounded-lg border border-[#1C3B2E]/30 bg-[#E8EFEA] text-[#1C3B2E] hover:bg-[#DCE7E0] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.placeCard.website}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onLocateOnMap(place)}
                className="px-3 py-1.5 rounded-lg bg-[#EFEAE0] text-[#1A1D1B] hover:bg-[#E2DBD0] font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                {isSelected ? t.placeCard.onMap : t.placeCard.map}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[#4C524E]">
              {isClaimableBusiness && onClaimProperty && (
                <button
                  type="button"
                  onClick={() => onClaimProperty(place)}
                  className="inline-flex items-center gap-1 font-medium text-[#1C3B2E] hover:underline whitespace-nowrap cursor-pointer"
                >
                  <BadgeCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.placeCard.claimListing}</span>
                </button>
              )}
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#1C3B2E] transition-colors whitespace-nowrap"
              >
                {externalLabel}
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onReportCorrection(place)}
                className="hover:text-[#1A1D1B] underline transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.placeCard.correction}
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
