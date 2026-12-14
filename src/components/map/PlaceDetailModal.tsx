import { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  Globe,
  Info,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RefreshCw,
  Star,
  X,
} from 'lucide-react';
import type { GooglePlaceRichDetails, OsmPlace } from '../../types/osm';
import { CATEGORY_MAP } from '../../data/categories';
import { calculateDistanceKm } from '../../services/osm/overpass';
import { fetchRichPlaceInfo, type RichPlaceInfo } from '../../services/placeInfo';
import { fetchGooglePlaceDetails } from '../../services/googlePlaces';
import { NeutralPlaceTile } from '../CategoryIcon';
import { useLanguage } from '../../context/LanguageContext';
import { useGoogleMaps } from '../../context/GoogleMapsContext';

interface PlaceDetailModalProps {
  place: OsmPlace | null;
  allPlaces?: OsmPlace[];
  initialTab?: 'website' | 'info';
  onClose: () => void;
  onSelectAnotherPlace?: (place: OsmPlace) => void;
  onFocusOnMap: (place: OsmPlace) => void;
  onReportCorrection: (place: OsmPlace) => void;
  onClaimProperty?: (place: OsmPlace) => void;
}

function buildIndianWhatsAppUrl(phone?: string, placeName?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  let normalized = '';
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    normalized = `91${digits}`;
  } else if (digits.length === 12 && digits.startsWith('91') && /^91[6-9]/.test(digits)) {
    normalized = digits;
  } else if (digits.length === 11 && digits.startsWith('0') && /^0[6-9]/.test(digits)) {
    normalized = `91${digits.slice(1)}`;
  } else {
    return null;
  }
  const msg = encodeURIComponent(
    `Hello ${placeName || ''}, I found your listing on JAWAI CONNECT and would like more details.`
  );
  return `https://wa.me/${normalized}?text=${msg}`;
}

export function PlaceDetailModal({
  place,
  allPlaces = [],
  initialTab = 'info',
  onClose,
  onSelectAnotherPlace,
  onFocusOnMap,
  onReportCorrection,
  onClaimProperty,
}: PlaceDetailModalProps) {
  const { lang, t } = useLanguage();
  const { isConfigured, placesLib, quotaExceeded, requestGoogleMapsLoad } = useGoogleMaps();
  const [activeTab, setActiveTab] = useState<'website' | 'info'>(initialTab);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState(false);

  const [richInfo, setRichInfo] = useState<RichPlaceInfo | null>(null);
  const [googleDetails, setGoogleDetails] = useState<GooglePlaceRichDetails | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [loadingGoogleDetails, setLoadingGoogleDetails] = useState(false);
  const [infoError, setInfoError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    if (!place) return;
    setActiveTab(initialTab === 'website' && place.website ? 'website' : 'info');
    setIframeLoaded(false);
    setCopiedCoords(false);
    setReloadNonce(0);
  }, [place, initialTab]);

  // 1. Fetch open-data + grounded summary (/api/place-info)
  useEffect(() => {
    if (!place) return;
    if (place.isDemo) {
      setRichInfo(null);
      setLoadingInfo(false);
      setInfoError(null);
      return;
    }

    const controller = new AbortController();
    setLoadingInfo(true);
    setInfoError(null);
    setRichInfo(null);

    fetchRichPlaceInfo(place, controller.signal, reloadNonce > 0, lang)
      .then((data) => {
        if (!controller.signal.aborted) {
          setRichInfo(data);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setInfoError(
            err instanceof Error
              ? err.message
              : lang === 'hi'
                ? 'अतिरिक्त सार्वजनिक जानकारी अभी उपलब्ध नहीं है।'
                : 'Additional public information is temporarily unavailable.'
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingInfo(false);
        }
      });

    return () => controller.abort();
  }, [place, reloadNonce, lang]);

  // 2. Fetch rich Google Places details (rating, hours, amenities, phone, website, photos, reviews)
  useEffect(() => {
    if (!place || place.isDemo || quotaExceeded) {
      setGoogleDetails(null);
      setLoadingGoogleDetails(false);
      return;
    }

    if (!placesLib) {
      if (isConfigured) {
        requestGoogleMapsLoad();
      }
      setGoogleDetails(null);
      setLoadingGoogleDetails(false);
      return;
    }

    let cancelled = false;
    setLoadingGoogleDetails(true);
    setGoogleDetails(null);

    fetchGooglePlaceDetails(placesLib, place, lang, reloadNonce > 0)
      .then((details) => {
        if (!cancelled) {
          setGoogleDetails(details);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setGoogleDetails(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingGoogleDetails(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [place, placesLib, isConfigured, quotaExceeded, requestGoogleMapsLoad, lang, reloadNonce]);

  useEffect(() => {
    if (!place) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [place, onClose]);

  const nearbySuggestions = useMemo(() => {
    if (!place || allPlaces.length <= 1) return [];
    return allPlaces
      .filter((p) => p.id !== place.id && !p.isUnnamed)
      .map((p) => ({
        place: p,
        dist: calculateDistanceKm(place.lat, place.lng, p.lat, p.lng),
      }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 4);
  }, [place, allPlaces]);

  if (!place) return null;

  const isHi = lang === 'hi';
  const categoryMeta = CATEGORY_MAP[place.primaryCategory];
  const resolvedWebsite =
    googleDetails?.websiteUri || place.website || richInfo?.officialWebsite;
  const resolvedPhone =
    googleDetails?.nationalPhoneNumber ||
    googleDetails?.internationalPhoneNumber ||
    place.phone ||
    richInfo?.publicPhone;
  const resolvedAddress =
    googleDetails?.formattedAddress || place.address || richInfo?.publicAddress;
  const resolvedWeekdayHours =
    googleDetails?.weekdayDescriptions || place.weekdayHours || [];
  const resolvedTimings =
    place.openingHours || richInfo?.timings || richInfo?.osmExtra?.openingHours;
  const resolvedEmail = place.email || richInfo?.osmExtra?.email;
  const resolvedOperator = place.operator || richInfo?.osmExtra?.operator;
  const resolvedCuisine = place.cuisine || richInfo?.osmExtra?.cuisine;
  const resolvedRating = googleDetails?.rating ?? place.rating;
  const resolvedReviewCount = googleDetails?.userRatingCount ?? place.userRatingCount;
  const resolvedBusinessStatus = googleDetails?.businessStatus ?? place.businessStatus;
  const resolvedEditorial = googleDetails?.editorialSummary || place.editorialSummary;
  const resolvedGoogleMapsUrl = googleDetails?.googleMapsUri || place.googleMapsUri;

  const whatsappUrl = buildIndianWhatsAppUrl(resolvedPhone, place.name);
  const directionsUrl = resolvedGoogleMapsUrl
    ? `https://www.google.com/maps/dir/?api=1&destination=${place.lat.toFixed(6)},${place.lng.toFixed(6)}`
    : `https://www.openstreetmap.org/directions?to=${place.lat.toFixed(6)},${place.lng.toFixed(6)}`;

  const sourceDisplayLabel = place.isDemo
    ? 'Demo'
    : googleDetails || place.source === 'hybrid'
      ? place.source === 'google'
        ? 'Google Maps'
        : 'OpenStreetMap + Google Maps'
      : place.source === 'google'
        ? 'Google Maps'
        : 'OpenStreetMap';

  // Combine real amenities from Google Places + OSM extra tags
  const combinedAmenities = Array.from(
    new Set([
      ...(googleDetails?.amenities || []),
      ...(richInfo?.osmExtra?.rooms
        ? [isHi ? `कमरे: ${richInfo.osmExtra.rooms}` : `Rooms: ${richInfo.osmExtra.rooms}`]
        : []),
      ...(richInfo?.osmExtra?.internetAccess
        ? [
            isHi
              ? `इंटरनेट: ${richInfo.osmExtra.internetAccess}`
              : `Internet: ${richInfo.osmExtra.internetAccess}`,
          ]
        : []),
      ...(richInfo?.osmExtra?.wheelchair === 'yes'
        ? [isHi ? 'व्हीलचेयर सुलभ' : 'Wheelchair accessible']
        : []),
    ])
  );

  const handleCopyCoords = async () => {
    try {
      await navigator.clipboard.writeText(`${place.lat.toFixed(6)}, ${place.lng.toFixed(6)}`);
      setCopiedCoords(true);
      window.setTimeout(() => setCopiedCoords(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const isAnyLoading = loadingInfo || loadingGoogleDetails;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1A1D1B]/60 backdrop-blur-[2px] p-0 sm:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="place-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl max-h-[92vh] sm:max-h-[88vh] bg-[#FDFCF9] border border-[#DDD6C9] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-[#DDD6C9] bg-[#F7F4EE] flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-start gap-3.5 min-w-0">
            <NeutralPlaceTile category={place.primaryCategory} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#4C524E]">
                <span className="font-medium text-[#1C3B2E]">
                  {googleDetails?.primaryTypeDisplayName ||
                    t.categories.items[place.primaryCategory]?.shortLabel ||
                    place.osmTagLabel}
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
                <span>{sourceDisplayLabel}</span>
              </div>
              <h2
                id="place-detail-title"
                className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B] leading-snug mt-0.5 truncate"
              >
                {place.name}
              </h2>

              {/* Rating & Live Status Strip */}
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                {typeof resolvedRating === 'number' && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1A1D1B] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                    <span>{resolvedRating.toFixed(1)}</span>
                    {typeof resolvedReviewCount === 'number' && resolvedReviewCount > 0 && (
                      <span className="font-normal text-[#4C524E]">
                        ({resolvedReviewCount.toLocaleString('en-IN')}{' '}
                        {isHi ? 'समीक्षाएँ' : 'reviews'})
                      </span>
                    )}
                  </span>
                )}
                {typeof googleDetails?.isOpenNow === 'boolean' && (
                  <span
                    className={`font-medium ${
                      googleDetails.isOpenNow ? 'text-[#1C3B2E]' : 'text-[#7A3E2D]'
                    }`}
                  >
                    {googleDetails.isOpenNow
                      ? isHi
                        ? '• अभी खुला है'
                        : '• Open Now'
                      : isHi
                        ? '• अभी बंद है'
                        : '• Closed Now'}
                  </span>
                )}
                {resolvedBusinessStatus === 'CLOSED_TEMPORARILY' && (
                  <span className="font-medium text-[#7A3E2D]">
                    {isHi ? '• अस्थायी रूप से बंद' : '• Temporarily Closed'}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close place details"
            className="w-10 h-10 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] hover:border-[#1C3B2E] hover:text-[#1C3B2E] inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Bar (appears whenever a website exists) */}
        {resolvedWebsite && (
          <div className="px-4 sm:px-6 py-2.5 border-b border-[#DDD6C9] bg-[#FDFCF9] flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFEAE0]"
              role="tablist"
              aria-label="Place view mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'info'}
                onClick={() => setActiveTab('info')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'info'
                    ? 'bg-[#FDFCF9] text-[#1C3B2E] shadow-xs'
                    : 'text-[#4C524E] hover:text-[#1A1D1B]'
                }`}
              >
                <Info className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.placeModal.placeInfoTab}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'website'}
                onClick={() => {
                  setIframeLoaded(false);
                  setActiveTab('website');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'website'
                    ? 'bg-[#FDFCF9] text-[#1C3B2E] shadow-xs'
                    : 'text-[#4C524E] hover:text-[#1A1D1B]'
                }`}
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.placeModal.websiteTab}</span>
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs min-w-0">
              <span className="hidden md:inline font-mono text-[#4C524E] truncate max-w-xs">
                {resolvedWebsite.replace(/^https?:\/\//i, '')}
              </span>
              <a
                href={resolvedWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <span>{t.placeModal.openWebsiteDirectly}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {resolvedWebsite && activeTab === 'website' ? (
            <div className="flex flex-col h-[62vh] sm:h-[66vh] min-h-[380px]">
              <div className="px-4 sm:px-6 py-2 bg-[#EFEAE0]/60 border-b border-[#DDD6C9] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4C524E]">
                <span>{t.placeModal.iframeNotice}</span>
              </div>

              <div className="relative flex-1 bg-[#F7F4EE]">
                {!iframeLoaded && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-sm text-[#4C524E] pointer-events-none">
                    <Globe className="w-7 h-7 text-[#1C3B2E] opacity-70 mb-2" aria-hidden="true" />
                    <p className="font-medium text-[#1A1D1B]">{t.placeModal.loadingWebsite}</p>
                    <p className="text-xs mt-1 max-w-md">{t.placeModal.iframeNotice}</p>
                  </div>
                )}
                <iframe
                  src={resolvedWebsite}
                  title={`${place.name} official website`}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                  referrerPolicy="no-referrer"
                  onLoad={() => setIframeLoaded(true)}
                  className="relative z-10 w-full h-full border-0 bg-white"
                />
              </div>
            </div>
          ) : (
            <div className="p-5 sm:p-7 space-y-6">
              {place.isDemo && (
                <div className="rounded-xl border border-[#7A3E2D]/30 bg-[#FAF1ED] p-4 text-xs text-[#7A3E2D]">
                  {isHi ? (
                    <>
                      <strong>डेमो नमूना प्रविष्टि:</strong> यह केवल एक भौगोलिक प्रीव्यू है, लाइव बिज़नेस रिकॉर्ड नहीं।
                    </>
                  ) : (
                    <>
                      <strong>Demo Sample Entry:</strong> This entry is a clearly labeled geographic preview, not a live business record.
                    </>
                  )}
                </div>
              )}

              {/* Quick Direct Actions Right on Site */}
              {!place.isDemo && (
                <div className="flex flex-wrap items-center gap-2">
                  {resolvedPhone && (
                    <a
                      href={`tel:${resolvedPhone.replace(/\s+/g, '')}`}
                      className="px-3.5 py-2 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isHi ? `कॉल करें: ${resolvedPhone}` : `Call ${resolvedPhone}`}</span>
                    </a>
                  )}
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-lg border border-[#1C3B2E]/30 bg-[#E8EFEA] text-[#1C3B2E] text-xs font-medium hover:bg-[#DCE7E0] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                  {resolvedWebsite && (
                    <button
                      type="button"
                      onClick={() => {
                        setIframeLoaded(false);
                        setActiveTab('website');
                      }}
                      className="px-3.5 py-2 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-xs font-medium hover:border-[#1C3B2E] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Globe className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                      <span>{t.placeModal.previewInside}</span>
                    </button>
                  )}
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-xs font-medium hover:border-[#1C3B2E] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                    <span>{isHi ? 'रास्ता देखें (Directions)' : 'Get Directions'}</span>
                  </a>
                </div>
              )}

              {/* Place Photos Gallery (with mandatory Google Places author attribution) */}
              {googleDetails && googleDetails.photos.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                    {isHi ? 'स्थान की तस्वीरें' : 'Place Photos'}
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {googleDetails.photos.map((photo, idx) => (
                      <figure
                        key={photo.uri}
                        className="rounded-xl overflow-hidden border border-[#DDD6C9] bg-[#F7F4EE]"
                      >
                        <img
                          src={photo.uri}
                          alt={`${place.name} photo ${idx + 1}`}
                          loading="lazy"
                          className="w-full h-36 sm:h-40 object-cover"
                        />
                        {photo.authorName && (
                          <figcaption className="px-2.5 py-1.5 text-[11px] text-[#4C524E] truncate bg-[#FDFCF9] border-t border-[#EFEAE0]">
                            {isHi ? 'फ़ोटो: ' : 'Photo: '}
                            {photo.authorUri ? (
                              <a
                                href={photo.authorUri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#1C3B2E] hover:underline"
                              >
                                {photo.authorName}
                              </a>
                            ) : (
                              <span>{photo.authorName}</span>
                            )}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                </section>
              )}

              {/* Detailed About & Overview */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                    {t.placeModal.aboutPrefix} {place.name}
                  </h3>
                  {!place.isDemo && !isAnyLoading && (
                    <button
                      type="button"
                      onClick={() => setReloadNonce((n) => n + 1)}
                      className="inline-flex items-center gap-1 text-xs text-[#4C524E] hover:text-[#1C3B2E] cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" aria-hidden="true" />
                      <span>{t.placeModal.refreshInfo}</span>
                    </button>
                  )}
                </div>

                {isAnyLoading && !resolvedEditorial && !richInfo ? (
                  <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>
                        {t.placeModal.fetchingInfo} {place.name}...
                      </span>
                    </div>
                    <div className="space-y-2 animate-pulse">
                      <div className="h-3.5 w-full bg-[#E6DFD3] rounded" />
                      <div className="h-3.5 w-11/12 bg-[#E6DFD3] rounded" />
                      <div className="h-3.5 w-3/4 bg-[#E6DFD3] rounded" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {resolvedEditorial && (
                      <p className="text-sm sm:text-[15px] font-medium text-[#1A1D1B] leading-[1.75] rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] px-4 py-3.5">
                        {resolvedEditorial}
                      </p>
                    )}

                    <p className="text-sm sm:text-[15px] text-[#1A1D1B]/90 leading-[1.75]">
                      {richInfo?.overview ||
                        place.description ||
                        (isHi
                          ? `${place.name} जवाई क्षेत्र में ${
                              t.categories.items[place.primaryCategory]?.shortLabel ??
                              place.osmTagLabel
                            } श्रेणी के अंतर्गत${
                              resolvedAddress ? ` (${resolvedAddress})` : ''
                            } सूचीबद्ध है। ${
                              t.categories.items[place.primaryCategory]?.description ??
                              categoryMeta.description
                            }`
                          : `${place.name} is listed under ${place.osmTagLabel}${
                              resolvedAddress ? ` at ${resolvedAddress}` : ''
                            }. ${categoryMeta.description}`)}
                    </p>

                    {infoError && !googleDetails && (
                      <p className="text-xs text-[#7A3E2D] bg-[#FAF1ED] border border-[#7A3E2D]/20 rounded-lg px-3.5 py-2.5">
                        {infoError}
                      </p>
                    )}

                    {/* Amenities & Property Features */}
                    {combinedAmenities.length > 0 && (
                      <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 sm:p-5 space-y-3">
                        <h4 className="text-xs font-semibold text-[#1C3B2E] tracking-wide">
                          {isHi ? 'सुविधाएँ और विशेषताएँ' : 'Amenities & Features'}
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {combinedAmenities.map((amenity) => (
                            <div
                              key={amenity}
                              className="flex items-center gap-2 text-xs text-[#1A1D1B] bg-[#F7F4EE] border border-[#EFEAE0] rounded-lg px-3 py-2"
                            >
                              <CheckCircle2
                                className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0"
                                aria-hidden="true"
                              />
                              <span>{amenity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Highlights */}
                    {richInfo && richInfo.highlights.length > 0 && (
                      <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE]/70 p-4 sm:p-5 space-y-2.5">
                        <h4 className="text-xs font-semibold text-[#1C3B2E] tracking-wide">
                          {t.placeModal.highlightsTitle}
                        </h4>
                        <ul className="space-y-2 text-sm text-[#1A1D1B]/90 list-disc pl-5 leading-relaxed">
                          {richInfo.highlights.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Weekly Opening Hours */}
                    {resolvedWeekdayHours.length > 0 && (
                      <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 sm:p-5 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#1C3B2E]">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isHi ? 'साप्ताहिक खुलने का समय' : 'Weekly Opening Hours'}</span>
                        </div>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#1A1D1B]/90">
                          {resolvedWeekdayHours.map((dayLine) => (
                            <li
                              key={dayLine}
                              className="px-3 py-1.5 rounded-md bg-[#F7F4EE] border border-[#EFEAE0]"
                            >
                              {dayLine}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Guest Reviews right inside JAWAI CONNECT */}
                    {googleDetails && googleDetails.reviews.length > 0 && (
                      <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE]/60 p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-xs font-semibold text-[#1C3B2E] tracking-wide">
                            {isHi ? 'यात्रियों की समीक्षाएँ (Guest Reviews)' : 'Recent Guest Reviews'}
                          </h4>
                          {resolvedGoogleMapsUrl && (
                            <a
                              href={resolvedGoogleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-[#1C3B2E] hover:underline inline-flex items-center gap-1"
                            >
                              <span>{isHi ? 'सभी समीक्षाएँ देखें' : 'All on Google Maps'}</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                        <div className="space-y-3">
                          {googleDetails.reviews.map((rev, idx) => (
                            <article
                              key={`${rev.authorName}-${idx}`}
                              className="rounded-lg border border-[#DDD6C9]/80 bg-[#FDFCF9] p-3.5 space-y-1.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <div className="flex items-center gap-2">
                                  {rev.authorUri ? (
                                    <a
                                      href={rev.authorUri}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="font-semibold text-[#1A1D1B] hover:text-[#1C3B2E] hover:underline"
                                    >
                                      {rev.authorName}
                                    </a>
                                  ) : (
                                    <span className="font-semibold text-[#1A1D1B]">
                                      {rev.authorName}
                                    </span>
                                  )}
                                  {typeof rev.rating === 'number' && (
                                    <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold tabular-nums">
                                      <Star
                                        className="w-3 h-3 fill-amber-500 text-amber-500"
                                        aria-hidden="true"
                                      />
                                      {rev.rating.toFixed(1)}
                                    </span>
                                  )}
                                </div>
                                {rev.relativeTime && (
                                  <span className="text-[#4C524E]">{rev.relativeTime}</span>
                                )}
                              </div>
                              <p className="text-xs sm:text-sm text-[#1A1D1B]/85 leading-relaxed">
                                {rev.text}
                              </p>
                            </article>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Regional / Locality Wikipedia Context */}
                    {richInfo?.localitySummary && richInfo.localitySummary.scope === 'locality' && (
                      <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 sm:p-5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C3B2E]">
                            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {t.placeModal.aboutAreaPrefix} {richInfo.localitySummary.title}
                            </span>
                          </div>
                          <a
                            href={richInfo.localitySummary.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-[#1C3B2E] hover:underline inline-flex items-center gap-1"
                          >
                            <span>Wikipedia</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                        <p className="text-sm text-[#4C524E] leading-relaxed">
                          {richInfo.localitySummary.extract}
                        </p>
                      </div>
                    )}

                    {/* Travel Distances from Regional Transit Hubs */}
                    {richInfo?.travelDistances && richInfo.travelDistances.length > 0 && (
                      <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE]/60 p-4 sm:p-5 space-y-3">
                        <h4 className="text-xs font-semibold text-[#1C3B2E] tracking-wide">
                          {t.placeModal.distancesTitle}
                        </h4>
                        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                          {richInfo.travelDistances.map((item) => (
                            <div
                              key={item.label}
                              className="rounded-lg border border-[#DDD6C9]/80 bg-[#FDFCF9] px-3 py-2.5 flex items-center justify-between gap-2"
                            >
                              <dt className="text-[#4C524E] truncate">{item.label}</dt>
                              <dd className="font-mono font-medium text-[#1A1D1B] tabular-nums shrink-0">
                                {item.distanceKm.toFixed(1)} {isHi ? 'किमी' : 'km'}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}

                    {/* Visitor Tips */}
                    {richInfo?.visitorTips && (
                      <div className="rounded-xl border border-[#DDD6C9] bg-[#E8EFEA]/55 p-4 flex items-start gap-3">
                        <Compass
                          className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold text-[#1C3B2E]">
                            {t.placeModal.visitorNote}
                          </p>
                          <p className="text-sm text-[#1A1D1B]/90 leading-relaxed">
                            {richInfo.visitorTips}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Verified Contact, Location & Technical Details Grid */}
              <section className="space-y-3">
                <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                  {t.placeModal.contactTitle}
                </h3>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-[#DDD6C9] bg-[#F7F4EE]/60 p-5 text-sm">
                  <div>
                    <dt className="text-xs font-medium text-[#4C524E]">{t.placeModal.category}</dt>
                    <dd className="text-[#1A1D1B] font-medium mt-0.5">
                      {googleDetails?.primaryTypeDisplayName ||
                        t.categories.items[place.primaryCategory]?.shortLabel ||
                        place.osmTagLabel}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-medium text-[#4C524E]">{t.placeModal.coordinates}</dt>
                    <dd className="mt-0.5 flex items-center gap-2">
                      <span className="font-mono text-xs text-[#1A1D1B] tabular-nums">
                        {place.lat.toFixed(5)}° N, {place.lng.toFixed(5)}° E
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCoords}
                        className="inline-flex items-center gap-1 text-xs text-[#1C3B2E] hover:underline cursor-pointer"
                      >
                        {copiedCoords ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.placeModal.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.placeModal.copy}</span>
                          </>
                        )}
                      </button>
                    </dd>
                  </div>

                  {resolvedAddress && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-medium text-[#4C524E]">{t.placeModal.address}</dt>
                      <dd className="text-[#1A1D1B] mt-0.5 flex items-start gap-1.5">
                        <MapPin
                          className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{resolvedAddress}</span>
                      </dd>
                    </div>
                  )}

                  {resolvedPhone && (
                    <div>
                      <dt className="text-xs font-medium text-[#4C524E]">{t.placeModal.phone}</dt>
                      <dd className="mt-0.5">
                        <a
                          href={`tel:${resolvedPhone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 text-[#1C3B2E] font-medium hover:underline tabular-nums"
                        >
                          <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{resolvedPhone}</span>
                        </a>
                      </dd>
                    </div>
                  )}

                  {resolvedEmail && (
                    <div>
                      <dt className="text-xs font-medium text-[#4C524E]">{t.placeModal.email}</dt>
                      <dd className="mt-0.5">
                        <a
                          href={`mailto:${resolvedEmail}`}
                          className="inline-flex items-center gap-1.5 text-[#1C3B2E] font-medium hover:underline break-all"
                        >
                          <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{resolvedEmail}</span>
                        </a>
                      </dd>
                    </div>
                  )}

                  {resolvedWebsite && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-medium text-[#4C524E]">
                        {t.placeModal.officialWebsite}
                      </dt>
                      <dd className="mt-1 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setIframeLoaded(false);
                            setActiveTab('website');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.placeModal.previewInside}</span>
                        </button>
                        <a
                          href={resolvedWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[#1C3B2E] hover:underline break-all inline-flex items-center gap-1"
                        >
                          <span>{resolvedWebsite.replace(/^https?:\/\//i, '')}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                      </dd>
                    </div>
                  )}

                  {resolvedTimings && resolvedWeekdayHours.length === 0 && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-medium text-[#4C524E]">{t.placeModal.timings}</dt>
                      <dd className="text-[#1A1D1B] mt-0.5 flex items-start gap-1.5">
                        <Clock
                          className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{resolvedTimings}</span>
                      </dd>
                    </div>
                  )}

                  {resolvedOperator && (
                    <div>
                      <dt className="text-xs font-medium text-[#4C524E]">{t.placeModal.operator}</dt>
                      <dd className="text-[#1A1D1B] mt-0.5">{resolvedOperator}</dd>
                    </div>
                  )}

                  {resolvedCuisine && (
                    <div>
                      <dt className="text-xs font-medium text-[#4C524E]">{t.placeModal.cuisine}</dt>
                      <dd className="text-[#1A1D1B] mt-0.5 capitalize">{resolvedCuisine}</dd>
                    </div>
                  )}
                </dl>
              </section>

              {/* Free Google Maps Location Preview (works outside AI Studio & without API key) */}
              {!place.isDemo && Number.isFinite(place.lat) && Number.isFinite(place.lng) && (
                <section className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                      {isHi ? 'Google Maps पर लोकेशन' : 'Location on Google Maps'}
                    </h3>
                    <a
                      href={
                        resolvedGoogleMapsUrl ||
                        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          resolvedAddress ? `${place.name}, ${resolvedAddress}` : `${place.name} ${place.lat.toFixed(5)},${place.lng.toFixed(5)}`
                        )}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1C3B2E] hover:underline whitespace-nowrap"
                    >
                      <span>{isHi ? 'रिव्यू व फ़ोटो Google Maps में देखें' : 'Reviews & Photos on Google Maps'}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                  <div className="rounded-xl overflow-hidden border border-[#DDD6C9] bg-[#EFEAE0] h-56 sm:h-64">
                    <iframe
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(
                        resolvedAddress ? `${place.name}, ${resolvedAddress}` : place.name
                      )}&ll=${place.lat.toFixed(5)},${place.lng.toFixed(5)}&z=15&hl=${isHi ? 'hi' : 'en'}&output=embed`}
                      title={`${place.name} Google Maps location`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="w-full h-full border-0"
                      allowFullScreen
                    />
                  </div>
                </section>
              )}

              {/* Nearby Mapped Places */}
              {nearbySuggestions.length > 0 && onSelectAnotherPlace && (
                <section className="space-y-3">
                  <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                    {t.placeModal.nearbyPlaces}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {nearbySuggestions.map(({ place: other, dist }) => (
                      <button
                        key={other.id}
                        type="button"
                        onClick={() => onSelectAnotherPlace(other)}
                        className="text-left rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] hover:border-[#1C3B2E] px-3.5 py-2.5 transition-colors cursor-pointer"
                      >
                        <p className="text-xs text-[#4C524E] flex items-center justify-between gap-2">
                          <span>
                            {t.categories.items[other.primaryCategory]?.shortLabel ??
                              other.osmTagLabel}{' '}
                            ·{' '}
                            <span className="tabular-nums">
                              {dist.toFixed(1)} {isHi ? 'किमी' : 'km'}
                            </span>
                          </span>
                          {typeof other.rating === 'number' && (
                            <span className="inline-flex items-center gap-0.5 font-medium text-[#1A1D1B] tabular-nums">
                              <Star className="w-3 h-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                              {other.rating.toFixed(1)}
                            </span>
                          )}
                        </p>
                        <p className="text-sm font-medium text-[#1A1D1B] truncate mt-0.5">
                          {other.name}
                        </p>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Grounded Public Sources */}
              {((richInfo && richInfo.sources.length > 0) || resolvedGoogleMapsUrl) && (
                <section className="space-y-2">
                  <h4 className="text-xs font-semibold text-[#4C524E]">
                    {t.placeModal.sourcesTitle}
                  </h4>
                  <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                    {resolvedGoogleMapsUrl && (
                      <li>
                        <a
                          href={resolvedGoogleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#1C3B2E] hover:underline"
                        >
                          <span>Google Maps Listing</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                      </li>
                    )}
                    {richInfo?.sources.map((src) => (
                      <li key={src.url}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#1C3B2E] hover:underline"
                        >
                          <span className="truncate max-w-[240px]">{src.title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Footer Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onFocusOnMap(place);
                    onClose();
                  }}
                  className="px-4 py-2.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.placeModal.showOnMap}</span>
                </button>

                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-xs font-medium hover:border-[#1C3B2E] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                  <span>{isHi ? 'नेविगेशन / रास्ता' : 'Directions'}</span>
                </a>

                {place.source !== 'google' && (
                  <a
                    href={place.osmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2.5 rounded-lg text-xs font-medium text-[#1C3B2E] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>{t.placeModal.osmEntry}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}

                {resolvedGoogleMapsUrl && (
                  <a
                    href={resolvedGoogleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2.5 rounded-lg text-xs font-medium text-[#1C3B2E] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>{isHi ? 'Google Maps पर देखें' : 'View on Google Maps'}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-[#DDD6C9] bg-[#F7F4EE] flex flex-wrap items-center justify-between gap-2.5 text-xs text-[#4C524E] shrink-0">
          <span>{t.placeModal.footerDisclaimer}</span>
          <div className="flex flex-wrap items-center gap-4">
            {!place.isDemo &&
              place.primaryCategory !== 'tourist_places' &&
              onClaimProperty && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onClaimProperty(place);
                  }}
                  className="inline-flex items-center gap-1.5 text-[#1C3B2E] font-semibold hover:underline whitespace-nowrap cursor-pointer"
                >
                  <BadgeCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.placeModal.claimProperty}</span>
                </button>
              )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onReportCorrection(place);
              }}
              className="text-[#4C524E] hover:text-[#1C3B2E] font-medium hover:underline whitespace-nowrap cursor-pointer"
            >
              {t.placeModal.suggestCorrection}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
