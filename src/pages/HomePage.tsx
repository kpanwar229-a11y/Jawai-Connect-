import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Binoculars,
  Building2,
  Calculator,
  Calendar,
  CalendarDays,
  Camera,
  Car,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Compass,
  Droplets,
  FileCheck2,
  HelpCircle,
  LocateFixed,
  MapPin,
  MessageSquareText,
  Phone,
  Plane,
  Route,
  Search,
  Ticket,
  Train,
  Volume2,
  Wallet,
} from 'lucide-react';
import type { OsmPlace, PlaceCategory, SearchArea, VillageArea } from '../types/osm';
import { EXPLORE_CATEGORIES } from '../data/categories';
import {
  GENERIC_LANDSCAPE_IMAGES,
  GUIDE_INDEX,
  RAJASTHAN_CIRCUIT_GUIDE_SLUGS,
} from '../data/guideIndex';
import { JAWAI_VILLAGES } from '../data/villages';
import { getPublishedArticleSummaries } from '../data/articleIndex';
import { HOME_FAQS, getHomeSeoData } from '../data/homeSeo';
import { JAWAI_GALLERY_PHOTOS } from '../data/gallery';
import { CategoryIcon } from '../components/CategoryIcon';
import { LandscapeFigure } from '../components/LandscapeFigure';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { COUNTRY_GUIDES, type CountryGuideSlug } from '../data/countryGuides';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';

const HERO_SLIDES = [
  {
    src: '/hero-jawai-dam.jpg',
    alt: 'Sunrise landscape over Jawai Dam reservoir and granite hills in Pali, Rajasthan',
    coords: '25.0938° N, 73.1518° E · Jawai Dam',
    caption: 'Calm dawn reflections across the granite reservoir between Udaipur and Jodhpur',
  },
  {
    src: '/gallery-images/leopard-sunrise-ridge.jpg',
    alt: 'Wild Indian leopard resting on a golden granite ridge at sunrise in Jawai, Rajasthan',
    coords: '25.0252° N, 73.1665° E · Granite Hills',
    caption: 'Free-roaming leopards basking along open granite ridges at first light',
  },
  {
    src: '/gallery-images/wilderness-tents-dusk.jpg',
    alt: 'Luxury wilderness canvas safari tents illuminated at dusk beside granite outcrops in Jawai',
    coords: 'Bera & Sena Valley · Luxury Tented Camps',
    caption: 'Lantern-lit canvas suites nestled directly beneath ancient Aravalli boulders',
  },
  {
    src: '/gallery-images/flamingos-dawn-inlet.jpg',
    alt: 'Flock of migratory flamingos wading along the misty dawn inlet of Jawai Dam reservoir',
    coords: 'Nov–Feb Winter Migration · Birding Inlet',
    caption: 'Flamingos, demoiselle cranes, and mugger crocodiles sharing tranquil winter waters',
  },
] as const;

const EDITORIAL_KEY_FACTS = [
  {
    stat: '55+',
    label: 'Free-roaming leopards',
    note: 'Open granite hills with no fenced lottery gates',
  },
  {
    stat: '3 hrs',
    label: 'From Udaipur or Jodhpur',
    note: 'Scenic private transfer from UDR or JDH airports',
  },
  {
    stat: 'Oct–Mar',
    label: 'Peak wildlife season',
    note: 'Mild winter drives · Open year-round incl. monsoon',
  },
  {
    stat: '0% Fee',
    label: 'Independent local guide',
    note: 'Direct camp info, driver contact & honest budgets',
  },
] as const;

const LazyMapExplorer = lazy(() =>
  import('../components/map/MapExplorer').then((m) => ({ default: m.MapExplorer }))
);
const LazyInquiryBox = lazy(() =>
  import('../components/InquiryBox').then((m) => ({ default: m.InquiryBox }))
);
const LazyAdsterraBannerSlot = lazy(() =>
  import('../components/AdsterraBannerSlot').then((m) => ({ default: m.AdsterraBannerSlot }))
);

interface HomePageProps {
  area: SearchArea;
  activeCategory: PlaceCategory;
  onAreaChange: (area: SearchArea) => void;
  onCategoryChange: (category: PlaceCategory) => void;
  onNavigate: (path: string) => void;
  onExploreCategory: (category: PlaceCategory) => void;
  onExploreVillage: (village: VillageArea) => void;
  onFindHotelsNearMe: () => void;
  onReportCorrection: (place: OsmPlace) => void;
  onClaimProperty: (place: OsmPlace) => void;
  triggerNearMeCounter: number;
}

export function HomePage({
  area,
  activeCategory,
  onAreaChange,
  onCategoryChange,
  onNavigate,
  onExploreCategory,
  onExploreVillage,
  onFindHotelsNearMe,
  onReportCorrection,
  onClaimProperty,
  triggerNearMeCounter,
}: HomePageProps) {
  const { t } = useLanguage();
  const [heroQuery, setHeroQuery] = useState('');
  const [heroCategory, setHeroCategory] = useState<PlaceCategory>('all');
  const [heroSearching, setHeroSearching] = useState(false);
  const [heroError, setHeroError] = useState<string | null>(null);
  const [heroKeywordFilter, setHeroKeywordFilter] = useState('');
  const [shouldLoadMap, setShouldLoadMap] = useState(false);
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [activeCountrySlug, setActiveCountrySlug] = useState<CountryGuideSlug>('from-usa');
  const mapSectionRef = useRef<HTMLElement | null>(null);

  useSeo(getHomeSeoData(window.location.origin));

  useEffect(() => {
    if (heroPaused) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const timer = window.setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [heroPaused]);

  const activeCountry =
    COUNTRY_GUIDES.find((c) => c.slug === activeCountrySlug) ?? COUNTRY_GUIDES[0];

  useEffect(() => {
    if (triggerNearMeCounter > 0) {
      setShouldLoadMap(true);
    }
  }, [triggerNearMeCounter]);

  useEffect(() => {
    if (shouldLoadMap) return;
    const target = mapSectionRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setShouldLoadMap(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px 0px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [shouldLoadMap]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.jc-defer-section'));
    if (sections.length === 0) return undefined;

    const vh = window.innerHeight || 800;
    const pending: HTMLElement[] = [];

    for (const el of sections) {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 140) {
        el.classList.add('jc-scroll-reveal', 'is-revealed');
      } else {
        el.classList.add('jc-scroll-reveal');
        pending.push(el);
      }
    }

    if (pending.length === 0) return undefined;

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    );

    for (const el of pending) {
      revealObserver.observe(el);
    }

    return () => revealObserver.disconnect();
  }, []);

  const handleHeroSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHeroError(null);
    setShouldLoadMap(true);
    const trimmed = heroQuery.trim();

    onCategoryChange(heroCategory);

    if (!trimmed) {
      setHeroKeywordFilter('');
      document.getElementById('live-map-preview')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // Check if query matches one of the known local villages
    const lower = trimmed.toLowerCase();
    const matchedVillage = JAWAI_VILLAGES.find((v) => v.name.toLowerCase().includes(lower));
    if (matchedVillage) {
      onAreaChange({
        label: `${matchedVillage.name}, ${matchedVillage.district}`,
        lat: matchedVillage.lat,
        lng: matchedVillage.lng,
        zoom: matchedVillage.zoom,
        radiusMeters: area.radiusMeters,
      });
      setHeroKeywordFilter('');
      document.getElementById('live-map-preview')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // Check if query is a category keyword
    if (/hotel|guest|motel|stay/.test(lower)) {
      onCategoryChange('hotels');
      setHeroKeywordFilter('');
      document.getElementById('live-map-preview')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (/resort|lodge/.test(lower)) {
      onCategoryChange('resorts');
      setHeroKeywordFilter('');
      document.getElementById('live-map-preview')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (/safari|leopard|wildlife/.test(lower)) {
      onCategoryChange('safari');
      setHeroKeywordFilter('');
      document.getElementById('live-map-preview')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (/camp|tent/.test(lower)) {
      onCategoryChange('camping');
      setHeroKeywordFilter('');
      document.getElementById('live-map-preview')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (/restaurant|food|cafe|dining/.test(lower)) {
      onCategoryChange('restaurants');
      setHeroKeywordFilter('');
      document.getElementById('live-map-preview')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (/dam|viewpoint|attraction|temple/.test(lower)) {
      onCategoryChange('tourist_places');
      setHeroKeywordFilter('');
      document.getElementById('live-map-preview')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // Otherwise run live Nominatim search
    setHeroSearching(true);
    try {
      const { searchLocationsNominatim } = await import('../services/osm/nominatim');
      const results = await searchLocationsNominatim(trimmed, { biasRajasthan: true });
      if (results.length > 0) {
        const best = results[0];
        onAreaChange({
          label: best.shortName,
          lat: best.lat,
          lng: best.lng,
          zoom: 13,
          radiusMeters: area.radiusMeters,
        });
        setHeroKeywordFilter('');
      } else {
        setHeroKeywordFilter(trimmed);
      }
      document.getElementById('live-map-preview')?.scrollIntoView({ behavior: 'smooth' });
    } catch {
      setHeroError('Could not reach location search right now. Filtering current map instead.');
      setHeroKeywordFilter(trimmed);
      document.getElementById('live-map-preview')?.scrollIntoView({ behavior: 'smooth' });
    } finally {
      setHeroSearching(false);
    }
  };

  return (
    <main>
      {/* 1. HERO SECTION */}
      <section className="relative border-b border-[#DDD6C9] bg-[#F7F4EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Column: Editorial Headline + Search Form */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-medium text-[#1C3B2E] tracking-wide">
                  {t.hero.regionKicker}
                </p>
                <h1 className="font-serif text-[clamp(2.2rem,4.3vw,3.65rem)] font-medium leading-[1.12] tracking-tight text-[#1A1D1B]">
                  {t.hero.headline}
                </h1>
                <p className="text-base text-[#4C524E] leading-relaxed max-w-xl">
                  {t.hero.subtitle}
                </p>
              </div>

              {/* Search Bar for Locations & Categories */}
              <form
                onSubmit={handleHeroSearchSubmit}
                className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-3 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-[#4C524E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={heroQuery}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      placeholder={t.hero.searchPlaceholder}
                      aria-label={t.hero.searchPlaceholder}
                      className="w-full h-11 pl-10 pr-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/80 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>
                  <select
                    value={heroCategory}
                    onChange={(e) => setHeroCategory(e.target.value as PlaceCategory)}
                    aria-label={t.hero.allCategories}
                    className="h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] cursor-pointer"
                  >
                    <option value="all">{t.hero.allCategories}</option>
                    {EXPLORE_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {t.categories.items[cat.id].shortLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <button
                    type="submit"
                    disabled={heroSearching}
                    className="jc-btn-hover h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] whitespace-nowrap cursor-pointer flex-1 sm:flex-none"
                  >
                    {heroSearching ? t.hero.searching : t.hero.searchBtn}
                  </button>
                  <button
                    type="button"
                    onClick={onFindHotelsNearMe}
                    className="jc-btn-hover h-11 px-4 rounded-lg border border-[#1C3B2E]/30 bg-[#E8EFEA] text-[#1C3B2E] text-sm font-medium hover:bg-[#DCE7E0] hover:border-[#1C3B2E]/60 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <LocateFixed className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.hero.findNearMe}</span>
                  </button>
                </div>

                {heroError && (
                  <p className="text-xs text-[#7A3E2D] px-1">{heroError}</p>
                )}
              </form>

              <p className="text-xs text-[#4C524E] leading-relaxed">
                {t.hero.footnote}
              </p>
            </div>

            {/* Right Column: Cross-Fading Regional Showcase */}
            <div className="lg:col-span-6 flex">
              <div
                className="w-full flex flex-col justify-between"
                onMouseEnter={() => setHeroPaused(true)}
                onMouseLeave={() => setHeroPaused(false)}
                onFocus={() => setHeroPaused(true)}
                onBlur={() => setHeroPaused(false)}
              >
                <div className="group relative flex-1 min-h-[290px] sm:min-h-[340px] lg:min-h-[410px] rounded-2xl overflow-hidden border border-[#DDD6C9] bg-[#1C3B2E] shadow-[0_24px_50px_-30px_rgba(26,29,27,0.45)]">
                  {HERO_SLIDES.map((slide, idx) => {
                    const isActiveSlide = idx === heroSlide;
                    return (
                      <img
                        key={slide.src}
                        src={slide.src}
                        alt={slide.alt}
                        width={1376}
                        height={768}
                        fetchPriority={idx === 0 ? 'high' : 'low'}
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          if (idx !== 0) {
                            (e.currentTarget as HTMLImageElement).src = GENERIC_LANDSCAPE_IMAGES.damHero;
                          }
                        }}
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out ${
                          isActiveSlide
                            ? 'opacity-100 z-10 jc-hero-kenburns'
                            : 'opacity-0 z-0 pointer-events-none'
                        }`}
                      />
                    );
                  })}

                  {/* Prev / Next Controls (visible on hover/focus and subtle on touch) */}
                  <div className="absolute inset-y-0 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
                    <button
                      type="button"
                      onClick={() =>
                        setHeroSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                      }
                      aria-label="Previous landscape photo"
                      className="pointer-events-auto w-9 h-9 rounded-full bg-[#1A1D1B]/55 hover:bg-[#1A1D1B]/80 text-[#FDFCF9] backdrop-blur-sm border border-[#FDFCF9]/20 inline-flex items-center justify-center transition-all opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                      aria-label="Next landscape photo"
                      className="pointer-events-auto w-9 h-9 rounded-full bg-[#1A1D1B]/55 hover:bg-[#1A1D1B]/80 text-[#FDFCF9] backdrop-blur-sm border border-[#FDFCF9]/20 inline-flex items-center justify-center transition-all opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Caption & Slide Indicators Scrim */}
                  <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#1A1D1B]/88 via-[#1A1D1B]/45 to-transparent p-5 sm:p-6 flex flex-col gap-3">
                    <div className="space-y-1">
                      <p className="text-[11px] sm:text-xs text-[#EFEAE0]/95 font-mono tabular-nums">
                        {HERO_SLIDES[heroSlide].coords}
                      </p>
                      <p className="text-sm sm:text-[15px] text-[#FDFCF9] leading-snug max-w-md">
                        {HERO_SLIDES[heroSlide].caption}
                      </p>
                    </div>
                    <div className="flex items-center gap-2" role="tablist" aria-label="Hero showcase slides">
                      {HERO_SLIDES.map((slide, idx) => {
                        const isActiveSlide = idx === heroSlide;
                        return (
                          <button
                            key={slide.src}
                            type="button"
                            role="tab"
                            aria-selected={isActiveSlide}
                            aria-label={`View slide ${idx + 1}: ${slide.coords}`}
                            onClick={() => setHeroSlide(idx)}
                            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                              isActiveSlide
                                ? 'w-8 bg-[#FDFCF9]'
                                : 'w-3 bg-[#FDFCF9]/45 hover:bg-[#FDFCF9]/75'
                            }`}
                          />
                        );
                      })}
                      <span className="ml-auto font-mono text-[11px] text-[#EFEAE0]/85 tabular-nums">
                        0{heroSlide + 1} / 0{HERO_SLIDES.length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Key Facts Strip (Hairline-separated, unboxed typography) */}
          <dl className="mt-10 pt-8 border-t border-[#DDD6C9] grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6">
            {EDITORIAL_KEY_FACTS.map((fact) => (
              <div key={fact.label} className="space-y-1">
                <dt className="sr-only">{fact.label}</dt>
                <dd className="font-serif text-2xl sm:text-3xl font-medium text-[#1C3B2E] tabular-nums tracking-tight">
                  {fact.stat}
                </dd>
                <p className="text-sm font-semibold text-[#1A1D1B]">{fact.label}</p>
                <p className="text-xs text-[#4C524E] leading-relaxed">{fact.note}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 1B. INTERACTIVE INTERNATIONAL COUNTRY EDITION TABS (USA, UK, Canada, Australia) */}
      <section
        aria-label="International traveler planning guides"
        className="border-b border-[#DDD6C9] bg-[#FDFCF9]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
                International Country Editions · Flights, Visas &amp; Local Currency
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B]">
                Tailored Jawai safari planning for overseas travelers
              </h2>
            </div>

            {/* Segmented Country Tabs */}
            <div
              role="tablist"
              aria-label="Select your departure country"
              className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] self-start lg:self-auto"
            >
              {COUNTRY_GUIDES.map((country) => {
                const selected = country.slug === activeCountry.slug;
                return (
                  <button
                    key={country.slug}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveCountrySlug(country.slug)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      selected
                        ? 'bg-[#1C3B2E] text-[#FDFCF9] shadow-sm'
                        : 'text-[#4C524E] hover:text-[#1C3B2E] hover:bg-[#E8EFEA]/60'
                    }`}
                  >
                    {country.shortLabel.replace('From ', '')} · {country.currencyCode}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Active Country Preview Panel */}
          <div
            key={activeCountry.slug}
            role="tabpanel"
            className="jc-tab-panel-enter rounded-2xl border border-[#DDD6C9] bg-[#F7F4EE]/75 p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <p className="text-xs font-mono text-[#1C3B2E]">
                  {activeCountry.eyebrow}
                </p>
                <p className="text-sm text-[#4C524E] leading-relaxed">
                  {activeCountry.heroSummary}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={`/${activeCountry.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/${activeCountry.slug}`);
                  }}
                  className="group jc-btn-hover inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs sm:text-sm font-medium hover:bg-[#274E3E] whitespace-nowrap"
                >
                  <span>Open Full {activeCountry.countryName} Guide</span>
                  <ArrowRight className="jc-arrow w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('/explore?tab=budget')}
                  className="jc-btn-hover inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-xs sm:text-sm font-medium text-[#1A1D1B] hover:border-[#1C3B2E] whitespace-nowrap cursor-pointer"
                >
                  <span>Budget Calculator</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[#DDD6C9]">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
                  <Plane className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Best Gateways</span>
                </div>
                <p className="text-xs sm:text-[13px] text-[#1A1D1B] leading-snug">
                  {activeCountry.quickFacts[0]?.value}
                </p>
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
                  <Wallet className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>3-Night Estimate ({activeCountry.currencySymbol})</span>
                </div>
                <p className="text-xs sm:text-[13px] text-[#1A1D1B] leading-snug tabular-nums">
                  {activeCountry.quickFacts[2]?.value}
                </p>
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
                  <CloudSun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Peak Winter Climate</span>
                </div>
                <p className="text-xs sm:text-[13px] text-[#1A1D1B] leading-snug">
                  {activeCountry.quickFacts[3]?.value}
                </p>
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
                  <FileCheck2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Visa Snapshot</span>
                </div>
                <p className="text-xs sm:text-[13px] text-[#1A1D1B] leading-snug">
                  {activeCountry.visaSummary.visaType}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#4C524E] mr-1">Essential Safari Guides:</span>
            {[
              { label: 'International Guide', path: '/guide/international-travelers-jawai' },
              { label: 'Leopard Safari', path: '/guide/leopard-safari-guide' },
              { label: 'Luxury Resorts & Camps', path: '/guide/jawai-hotels-resorts-stay' },
              { label: '3-Day Itinerary', path: '/guide/jawai-3-day-itinerary' },
              { label: 'How to Reach', path: '/guide/how-to-reach' },
              { label: 'Wildlife Photography', path: '/guide/jawai-wildlife-guide' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.path);
                }}
                className="group jc-chip-hover inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs font-medium text-[#1A1D1B] whitespace-nowrap"
              >
                <span>{item.label}</span>
                <ArrowRight className="jc-arrow w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 2. EXPLORE CATEGORIES */}
      <section
        aria-labelledby="explore-categories-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#1C3B2E]">{t.categories.kicker}</p>
            <h2
              id="explore-categories-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
            >
              {t.categories.heading}
            </h2>
          </div>
          <a
            href="/map"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/map');
            }}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            <span>{t.categories.openFullMap}</span>
            <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {EXPLORE_CATEGORIES.map((category) => {
            const locCat = t.categories.items[category.id];
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onExploreCategory(category.id)}
                className="group jc-card-hover text-left rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 cursor-pointer flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-[#EFEAE0] group-hover:bg-[#1C3B2E] text-[#1C3B2E] group-hover:text-[#FDFCF9] flex items-center justify-center shrink-0 transition-colors duration-200">
                  <CategoryIcon category={category.id} className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-lg font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors">
                      {locCat.shortLabel}
                    </h3>
                    <ArrowRight
                      className="jc-arrow w-4 h-4 text-[#4C524E] group-hover:text-[#1C3B2E] shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-sm text-[#4C524E] mt-1 leading-relaxed">
                    {locCat.description}
                  </p>
                  <p className="text-[11px] font-mono text-[#4C524E]/80 mt-2.5 truncate">
                    {category.osmTagsSummary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2B. INTERACTIVE JAWAI TOOLKIT (8 Free Tools + Offline PWA Install Banner) */}
      <section
        aria-labelledby="interactive-toolkit-heading"
        className="jc-defer-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 lg:pb-16 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#1C3B2E]">
              8 Free Interactive Travel Tools
            </p>
            <h2
              id="interactive-toolkit-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
            >
              Plan Your Jawai Trip, Budget (USD/GBP), Season &amp; Flights
            </h2>
          </div>
          <a
            href="/explore"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/explore');
            }}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            <span>Open all 8 tools</span>
            <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              tab: 'planner',
              icon: Calendar,
              title: 'Trip Planner',
              desc: 'Custom 1–4 day Jawai itinerary, packing checklist & WhatsApp share.',
            },
            {
              tab: 'budget',
              icon: Calculator,
              title: 'Budget Estimator (USD / GBP)',
              desc: 'Estimate luxury camp, private 4×4 safari & airport transfer costs in USD, GBP, CAD, AUD, or EUR.',
            },
            {
              tab: 'calendar',
              icon: CalendarDays,
              title: '12-Month Safari Calendar',
              desc: 'Month-by-month leopard sightings, winter flamingos, weather (°F/°C) & packing tips.',
            },
            {
              tab: 'trains',
              icon: Train,
              title: 'Airports, Flights & Trains',
              desc: 'Connect from Delhi/Mumbai via Udaipur (UDR) or Jodhpur (JDH) airports and express trains.',
            },
            {
              tab: 'weather',
              icon: CloudSun,
              title: 'Live Weather (°F & °C)',
              desc: 'Real-time Jawai temperature in °F & °C, sunrise golden hour & 7-day forecast.',
            },
            {
              tab: 'wildlife',
              icon: Binoculars,
              title: 'Wildlife Spotter',
              desc: '12 Jawai animals & migratory birds with interactive spotting log.',
            },
            {
              tab: 'quiz',
              icon: HelpCircle,
              title: 'Jawai Quiz',
              desc: '10-question Jawai challenge & 5-step trip style matcher.',
            },
            {
              tab: 'routes',
              icon: Route,
              title: 'Road-Trip Routes',
              desc: 'Udaipur (UDR), Jodhpur (JDH), Ranakpur, Jaipur & Delhi–Mumbai transfer timelines.',
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <a
                key={tool.tab}
                href={`/explore?tab=${tool.tab}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/explore?tab=${tool.tab}`);
                }}
                className="group jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-[#E8EFEA] group-hover:bg-[#1C3B2E] text-[#1C3B2E] group-hover:text-[#FDFCF9] flex items-center justify-center transition-colors duration-200">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-lg font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-xs text-[#4C524E] leading-relaxed">{tool.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1C3B2E] group-hover:underline">
                  <span>Explore</span>
                  <ArrowRight className="jc-arrow w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>

        {/* Dedicated Jawai Field Guides & Community Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {[
            {
              path: '/dam-status',
              icon: Droplets,
              kicker: '61.25 ft Gauge · 13 Gates · Live Clock',
              title: 'Dam Water Level & Safari Clock',
              desc: 'Track Jawai Dam water gauge (ft & MCFT), 13 spillway gates, historical flood years (1957–2023), plus today’s safari golden hour & moon phase.',
            },
            {
              path: '/trip-pass',
              icon: Ticket,
              kicker: 'PNG Story Maker · 5-Zone Table',
              title: 'Trip Pass Maker & Zone Compare',
              desc: 'Create a vintage Jawai Safari Trip Pass PNG for Instagram/Pinterest, and compare Bera, Perwa, Sena, Bisalpur & Sumerpur side by side.',
            },
            {
              path: '/rabari-heritage',
              icon: Volume2,
              kicker: 'Coexistence Archive · Marwari Audio',
              title: 'Rabari Heritage & Marwari Voice',
              desc: 'Discover why leopards and Rabari herders share Jawai’s hills peacefully, plus 14 tap-to-listen Marwari phrases for warm local greetings.',
            },
            {
              path: '/day-trips',
              icon: Compass,
              kicker: 'Temple & Heritage Circuit',
              title: 'Nearby Day-Trips & Temples',
              desc: 'Ranakpur Jain Temple, Kumbhalgarh Fort, Devgiri Mata, Kambeshwar & Parshuram Mahadev with distances & 1-day loops.',
            },
            {
              path: '/essentials',
              icon: Camera,
              kicker: 'Safety · Packing · Optics',
              title: 'Travel Essentials & Photo Guide',
              desc: 'Nearest ATMs, fuel pumps, hospitals (Sumerpur/Falna), emergency helplines, season packing checklist & camera settings.',
            },
            {
              path: '/reviews',
              icon: MessageSquareText,
              kicker: 'Admin-Verified Community',
              title: 'Traveler Reviews & Photo Wall',
              desc: 'Read authentic safari tips and photos from Jawai visitors, or sign in to submit your own story for admin approval.',
            },
            {
              path: '/sightings',
              icon: Binoculars,
              kicker: 'Zone-Only · Wildlife Safe',
              title: 'Zone-Wise Wildlife Sightings',
              desc: 'Check recent verified leopard, crocodile & bird sightings across Bera, Perwa, Sena, Devgiri & Jawai Dam with zero GPS den exposure.',
            },
            {
              path: '/drivers',
              icon: Car,
              kicker: '0% Commission · Direct Call',
              title: 'Local 4x4 Gypsy Drivers & Guides',
              desc: 'Call or WhatsApp verified local Bera, Sena, Jawai Bandh & Falna Gypsy drivers directly without middlemen or booking fees.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <a
                key={card.path}
                href={card.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(card.path);
                }}
                className="group jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#1C3B2E]">{card.kicker}</span>
                    <Icon className="w-4 h-4 text-[#1C3B2E] shrink-0" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-xl font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#4C524E] leading-relaxed">{card.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C3B2E] group-hover:underline">
                  <span>Open Guide</span>
                  <ArrowRight className="jc-arrow w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>

        {/* Offline-Ready Mobile App Install Banner */}
        <PWAInstallButton variant="banner" />
      </section>

      {/* 3. INTERACTIVE LIVE MAP PREVIEW (Lazy-loaded on scroll/search for fast FCP/LCP) */}
      <section
        id="live-map-preview"
        ref={mapSectionRef}
        aria-labelledby="live-map-preview-heading"
        className="jc-defer-section border-y border-[#DDD6C9] bg-[#EFEAE0]/50 py-14 lg:py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-medium text-[#1C3B2E]">
                {t.mapSection.kicker}
              </p>
              <h2
                id="live-map-preview-heading"
                className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
              >
                {t.mapSection.heading}
              </h2>
            </div>
            <p className="text-sm text-[#4C524E] max-w-md">
              {t.mapSection.subtitle}
            </p>
          </div>

          {shouldLoadMap ? (
            <Suspense
              fallback={
                <div className="min-h-[520px] rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] flex items-center justify-center text-sm text-[#4C524E]">
                  Loading Jawai Live Map…
                </div>
              }
            >
              <LazyMapExplorer
                area={area}
                activeCategory={activeCategory}
                initialKeyword={heroKeywordFilter}
                onAreaChange={onAreaChange}
                onCategoryChange={onCategoryChange}
                onReportCorrection={onReportCorrection}
                onClaimProperty={onClaimProperty}
                onOpenFullMap={() => onNavigate('/map')}
                mode="preview"
                triggerNearMeCounter={triggerNearMeCounter}
              />
            </Suspense>
          ) : (
            <div className="min-h-[520px] rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] flex flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="text-sm text-[#4C524E]">
                Interactive Jawai Dam &amp; Bera OpenStreetMap loads automatically as you scroll.
              </p>
              <button
                type="button"
                onClick={() => setShouldLoadMap(true)}
                className="jc-btn-hover h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] cursor-pointer"
              >
                Load Live Map Now
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Clean Empty-Space Responsive Banner (320x50 mobile / 468x60 desktop) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <Suspense fallback={null}>
          <LazyAdsterraBannerSlot variant="responsive-leaderboard" />
        </Suspense>
      </div>

      {/* 4. EXPLORE JAWAI TOURISM GUIDE */}
      <section
        aria-labelledby="tourism-guide-heading"
        className="jc-defer-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#1C3B2E]">{t.guideSection.kicker}</p>
            <h2
              id="tourism-guide-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
            >
              {t.guideSection.heading}
            </h2>
          </div>
          <a
            href="/guide/about-jawai"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/guide/about-jawai');
            }}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline whitespace-nowrap"
          >
            <span>{t.guideSection.readAll}</span>
            <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Featured Lead Chapter */}
          {(() => {
            const leadGuide = GUIDE_INDEX[0];
            return (
              <article className="group jc-card-hover lg:col-span-5 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden">
                <LandscapeFigure
                  src={GENERIC_LANDSCAPE_IMAGES.graniteHills}
                  alt="Generic granite boulder hills and unpaved track in Jawai, Rajasthan"
                  aspectClass="aspect-[4/3]"
                  className="[&>div]:rounded-none [&>div]:border-0 [&>div]:border-b [&>div]:border-[#DDD6C9] [&_img]:transition-transform [&_img]:duration-300 group-hover:[&_img]:scale-[1.03]"
                />
                <div className="p-6 space-y-3">
                  <div className="text-xs text-[#4C524E]">
                    <span>01. {leadGuide.eyebrow}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{leadGuide.readingTime}</span>
                  </div>
                  <h3 className="font-serif text-2xl font-medium text-[#1A1D1B]">
                    <a
                      href={`/guide/${leadGuide.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/guide/${leadGuide.slug}`);
                      }}
                      className="group-hover:text-[#1C3B2E] transition-colors"
                    >
                      {leadGuide.title}
                    </a>
                  </h3>
                  <p className="text-sm text-[#4C524E] leading-relaxed">
                    {leadGuide.summary}
                  </p>
                  <a
                    href={`/guide/${leadGuide.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/guide/${leadGuide.slug}`);
                    }}
                    className="pt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline"
                  >
                    <span>{t.guideSection.readGuide}</span>
                    <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })()}

          {/* Remaining Core Jawai Chapters in Clean Editorial Index */}
          <div className="lg:col-span-7 divide-y divide-[#DDD6C9] rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden">
            {GUIDE_INDEX.slice(1)
              .filter(
                (guide) =>
                  !(RAJASTHAN_CIRCUIT_GUIDE_SLUGS as readonly string[]).includes(guide.slug)
              )
              .map((guide, index) => (
                  <div
                    key={guide.slug}
                    className="group p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F7F4EE]/80 transition-colors"
                  >
                    <div className="space-y-1 max-w-xl">
                      <div className="text-xs text-[#4C524E]">
                        <span className="tabular-nums">{String(index + 2).padStart(2, '0')}.</span>{' '}
                        {guide.eyebrow}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{guide.readingTime}</span>
                      </div>
                      <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                        <a
                          href={`/guide/${guide.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/guide/${guide.slug}`);
                          }}
                          className="group-hover:text-[#1C3B2E] transition-colors"
                        >
                          {guide.title}
                        </a>
                      </h3>
                      <p className="text-sm text-[#4C524E] line-clamp-2">{guide.summary}</p>
                    </div>

                    <a
                      href={`/guide/${guide.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/guide/${guide.slug}`);
                      }}
                      className="shrink-0 inline-flex items-center gap-1 text-sm font-medium text-[#1C3B2E] hover:underline whitespace-nowrap self-start sm:self-center"
                    >
                      <span>{t.guideSection.read}</span>
                      <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* 4B. RAJASTHAN WILDLIFE & HERITAGE CIRCUIT GUIDES */}
      <section
        aria-labelledby="rajasthan-circuit-heading"
        className="jc-defer-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DDD6C9] pb-5">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[#1C3B2E]">
              Rajasthan Wildlife &amp; Heritage Circuit
            </p>
            <h2
              id="rajasthan-circuit-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
            >
              Combine Jawai with Udaipur, Jodhpur, Jaipur, Ranthambore, Ranakpur &amp; Kumbhalgarh
            </h2>
            <p className="text-sm text-[#4C524E] mt-2 leading-relaxed">
              Dedicated route planning guides for international travelers pairing Jawai Leopard
              Hills with Rajasthan’s iconic forts, marble temples, tiger parks, and Thar Desert dunes.
            </p>
          </div>
          <a
            href="/guide/rajasthan-10-day-itinerary-jawai"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/guide/rajasthan-10-day-itinerary-jawai');
            }}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline whitespace-nowrap"
          >
            <span>Start 10-Day Route</span>
            <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {GUIDE_INDEX.filter((rawGuide) =>
            (RAJASTHAN_CIRCUIT_GUIDE_SLUGS as readonly string[]).includes(rawGuide.slug)
          ).map((guide) => (
            <article
              key={guide.slug}
              className="group jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#4C524E]">
                  <span className="font-medium text-[#1C3B2E]">{guide.eyebrow}</span>
                  <span>{guide.readingTime}</span>
                </div>
                <h3 className="font-serif text-xl font-medium text-[#1A1D1B] leading-snug">
                  <a
                    href={`/guide/${guide.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/guide/${guide.slug}`);
                    }}
                    className="group-hover:text-[#1C3B2E] transition-colors"
                  >
                    {guide.title}
                  </a>
                </h3>
                <p className="text-sm text-[#4C524E] leading-relaxed">{guide.summary}</p>
              </div>

              <div className="pt-3 border-t border-[#EFEAE0] flex items-center justify-between gap-3">
                <span className="text-[11px] text-[#4C524E] truncate">
                  {guide.primaryNote}
                </span>
                <a
                  href={`/guide/${guide.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/guide/${guide.slug}`);
                  }}
                  className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[#1C3B2E] group-hover:underline whitespace-nowrap"
                >
                  <span>Read Guide</span>
                  <ArrowRight className="jc-arrow w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. POPULAR AREAS & NEARBY VILLAGES */}
      <section
        aria-labelledby="popular-areas-heading"
        className="jc-defer-section border-y border-[#DDD6C9] bg-[#FDFCF9] py-14 lg:py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium text-[#1C3B2E]">{t.villagesSection.kicker}</p>
              <h2
                id="popular-areas-heading"
                className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
              >
                {t.villagesSection.heading}
              </h2>
            </div>
            <p className="text-sm text-[#4C524E] max-w-md">
              {t.villagesSection.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {JAWAI_VILLAGES.map((village) => (
              <div
                key={village.slug}
                className="group jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#F7F4EE]/60 hover:bg-[#FDFCF9] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#4C524E]">
                    <span>{village.distanceFromDam}</span>
                    <MapPin className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-xl font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors mt-1.5">
                    {village.name}
                  </h3>
                  <p className="text-sm text-[#4C524E] mt-2 leading-relaxed">
                    {village.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#DDD6C9]/80 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#4C524E] tabular-nums">
                    {village.lat.toFixed(3)}°N, {village.lng.toFixed(3)}°E
                  </span>
                  <a
                    href={`/map?village=${village.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onExploreVillage(village);
                    }}
                    className="text-xs font-medium text-[#1C3B2E] group-hover:underline whitespace-nowrap"
                  >
                    {t.villagesSection.exploreOnMap}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5B. JAWAI PHOTO GALLERY PREVIEW */}
      <section
        aria-labelledby="jawai-gallery-preview-heading"
        className="jc-defer-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 border-b border-[#DDD6C9]"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#1C3B2E]">
              {JAWAI_GALLERY_PHOTOS.length} Original Regional Visuals
            </p>
            <h2
              id="jawai-gallery-preview-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
            >
              Explore Jawai Photo Gallery
            </h2>
          </div>
          <a
            href="/gallery"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/gallery');
            }}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline whitespace-nowrap"
          >
            <span>View all {JAWAI_GALLERY_PHOTOS.length} photos</span>
            <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {JAWAI_GALLERY_PHOTOS.filter((p) => p.featured)
            .slice(0, 6)
            .map((photo) => (
              <a
                key={photo.id}
                href="/gallery"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery');
                }}
                className="group jc-card-hover relative aspect-[4/3] rounded-xl overflow-hidden border border-[#DDD6C9] bg-[#EFEAE0] block"
              >
                <img
                  src={photo.src}
                  alt={photo.titleEn}
                  width={960}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  className="jc-img-zoom w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1D1B]/85 via-[#1A1D1B]/35 to-transparent p-4">
                  <p className="text-[11px] text-[#D6A461] font-medium">{photo.locationEn}</p>
                  <p className="font-serif text-base text-[#FDFCF9] mt-0.5 leading-snug">
                    {photo.titleEn}
                  </p>
                </div>
              </a>
            ))}
        </div>
      </section>

      {/* 6. TRAVEL ARTICLES */}
      <section
        aria-labelledby="travel-articles-heading"
        className="jc-defer-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#1C3B2E]">{t.articlesSection.kicker}</p>
            <h2
              id="travel-articles-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
            >
              {t.articlesSection.heading}
            </h2>
          </div>
          <a
            href="/articles"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/articles');
            }}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline whitespace-nowrap"
          >
            <span>{t.articlesSection.viewAll}</span>
            <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {getPublishedArticleSummaries().map((article) => (
              <article
                key={article.slug}
                className="group jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="text-xs text-[#4C524E]">
                    <span className="text-[#1C3B2E] font-medium">{article.topic}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <time dateTime={article.publishedAt}>{article.publishedLabel}</time>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{article.readingTime}</span>
                  </div>
                  <h3 className="font-serif text-xl font-medium text-[#1A1D1B] leading-snug">
                    <a
                      href={`/articles/${article.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/articles/${article.slug}`);
                      }}
                      className="group-hover:text-[#1C3B2E] transition-colors"
                    >
                      {article.title}
                    </a>
                  </h3>
                  <p className="text-sm text-[#4C524E] leading-relaxed">{article.excerpt}</p>
                </div>

                <div>
                  <a
                    href={`/articles/${article.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/articles/${article.slug}`);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] group-hover:underline"
                  >
                    <span>{t.articlesSection.readArticle}</span>
                    <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
        </div>

        {/* 7. FREQUENTLY ASKED QUESTIONS (Matches FAQPage Schema.org structured data) */}
        <section
          aria-labelledby="jawai-faq-heading"
          className="mt-16 pt-12 border-t border-[#DDD6C9]"
        >
          <div className="max-w-2xl mb-7">
            <p className="text-xs font-medium text-[#1C3B2E]">Visitor Questions</p>
            <h2
              id="jawai-faq-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
            >
              Frequently Asked Questions About Jawai
            </h2>
          </div>

          <div className="divide-y divide-[#DDD6C9] rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden">
            {HOME_FAQS.map((faq, idx) => (
              <details key={idx} className="group p-5 hover:bg-[#F7F4EE]/70 transition-colors">
                <summary className="flex items-center justify-between gap-4 list-none cursor-pointer font-serif text-base sm:text-lg font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors">
                  <span>{faq.questionEn}</span>
                  <ChevronDown
                    className="w-4 h-4 text-[#4C524E] group-hover:text-[#1C3B2E] shrink-0 transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm text-[#4C524E] leading-relaxed max-w-3xl">
                  {faq.answerEn}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Clean Empty-Space Medium Rectangle Banner (300x250) */}
        <div className="mt-12">
          <Suspense fallback={null}>
            <LazyAdsterraBannerSlot variant="rect-300x250" />
          </Suspense>
        </div>

        {/* 7B. FOR LOCAL HOTEL, RESORT & CAMP OWNERS (Partner Showcase + Sample Preview) */}
        <section
          aria-labelledby="partner-showcase-heading"
          className="jc-defer-section mt-16 pt-12 border-t border-[#DDD6C9]"
        >
          <div className="rounded-xl border border-[#1C3B2E]/25 bg-[#1C3B2E] text-[#FDFCF9] p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Pitch */}
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#D6A461]">
                  <Building2 className="w-4 h-4" aria-hidden="true" />
                  <span>For Jawai, Bera, Sumerpur &amp; Falna Property Owners</span>
                </div>

                <h2
                  id="partner-showcase-heading"
                  className="font-serif text-2xl sm:text-3xl font-medium text-[#FDFCF9] leading-tight [text-wrap:balance]"
                >
                  Own a Hotel, Resort, Homestay, or Safari Camp Near Jawai?
                </h2>

                <p className="text-sm sm:text-[15px] text-[#E5E0D5] leading-relaxed max-w-2xl">
                  List your stay free or become a Verified Featured Partner on JAWAI CONNECT.
                  Travelers exploring our Live Map, Trip Planner, and Travel Guides contact your
                  desk directly—no 15–25% booking portal commission.
                </p>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-[#F7F4EE] pt-1">
                  {[
                    'Free listing & map claim ($0)',
                    '0% commission — direct guest inquiries',
                    'Global English reach (USA, UK, CA, AU & EU)',
                    'Optional Verified Featured Partner spot',
                  ].map((point) => (
                    <li key={point} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#D6A461] shrink-0" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="/list-property"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/list-property');
                    }}
                    className="group jc-btn-hover h-11 px-5 rounded-lg bg-[#FDFCF9] text-[#1C3B2E] text-sm font-semibold hover:bg-[#EFEAE0] inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <span>List Your Property Free</span>
                    <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href="/map"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/map');
                    }}
                    className="jc-btn-hover h-11 px-4 rounded-lg border border-[#FDFCF9]/30 text-[#FDFCF9] text-sm font-medium hover:bg-[#FDFCF9]/12 hover:border-[#FDFCF9]/60 inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>Find &amp; Claim on Map</span>
                  </a>
                </div>
              </div>

              {/* Right Sample Featured Stay Preview Card */}
              <div className="lg:col-span-5">
                <a
                  href="/list-property"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/list-property');
                  }}
                  className="group jc-card-hover block rounded-xl border border-[#DDD6C9]/30 bg-[#FDFCF9] text-[#1A1D1B] overflow-hidden hover:border-[#D6A461]"
                >
                  <div className="px-4 py-2 bg-[#EFEAE0] border-b border-[#DDD6C9] flex items-center justify-between text-[11px] font-medium text-[#1C3B2E]">
                    <span>Sample Featured Stay Card</span>
                    <span className="text-[#4C524E]">Your Property Here</span>
                  </div>
                  <div className="relative aspect-[16/9] bg-[#E8EFEA] overflow-hidden">
                    <img
                      src="/gallery-images/wilderness-tents-dusk.jpg"
                      alt="Sample preview of a featured Jawai camp listing"
                      width={960}
                      height={720}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="jc-img-zoom w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center gap-2 text-[11px] text-[#4C524E]">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1C3B2E]">
                        <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        Verified Partner
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Bera · Jawai Bandh</span>
                    </div>
                    <p className="font-serif text-lg font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors">
                      Your Resort or Leopard Camp (Sample)
                    </p>
                    <div className="pt-1 flex items-center justify-between text-xs font-medium text-[#1C3B2E]">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                        Direct Call &amp; WhatsApp
                      </span>
                      <span className="inline-flex items-center gap-1 underline">
                        Claim Spot
                        <ArrowRight className="jc-arrow w-3 h-3" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 8. VISITOR INQUIRY BOX */}
        <div className="jc-defer-section mt-16 pt-12 border-t border-[#DDD6C9]">
          <Suspense fallback={null}>
            <LazyInquiryBox id="home-inquiry" />
          </Suspense>
        </div>

        {/* Quiet Transparency & Correction Callout */}
        <div className="mt-14 rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>{t.transparencyCallout.kicker}</span>
            </div>
            <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
              {t.transparencyCallout.heading}
            </h3>
            <p className="text-sm text-[#4C524E] leading-relaxed">
              {t.transparencyCallout.body}
            </p>
          </div>
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/contact');
            }}
            className="jc-btn-hover px-5 py-2.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] whitespace-nowrap shrink-0 self-start lg:self-center"
          >
            {t.transparencyCallout.cta}
          </a>
        </div>
      </section>
    </main>
  );
}
