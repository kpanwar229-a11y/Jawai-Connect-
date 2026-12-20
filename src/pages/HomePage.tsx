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
  Clock,
  CloudSun,
  Compass,
  Droplets,
  FileCheck2,
  Globe,
  HelpCircle,
  LocateFixed,
  MapPin,
  MessageSquareText,
  Phone,
  Plane,
  Route,
  Search,
  Sparkles,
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
import { LandscapeFigure } from '../components/LandscapeFigure';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { COUNTRY_GUIDES, type CountryGuideSlug } from '../data/countryGuides';
import { CountUpStat } from '../components/CountUpStat';
import { LazyWalkingLeopard } from '../components/LazyWalkingLeopard';
import { GraniteContourDivider } from '../components/GraniteContourDivider';
import { SafariRouteMapAnimation } from '../components/SafariRouteMapAnimation';
import { JawaiLightShiftWidget } from '../components/JawaiLightShiftWidget';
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

const EDITORIAL_KEY_FACTS: Array<{
  stat: string;
  countTarget?: number;
  countSuffix?: string;
  label: string;
  note: string;
}> = [
  {
    stat: '55+',
    countTarget: 55,
    countSuffix: '+',
    label: 'Free-roaming leopards',
    note: 'Open granite hills with no fenced lottery gates',
  },
  {
    stat: '3 hrs',
    countTarget: 3,
    countSuffix: ' hrs',
    label: 'From Udaipur or Jodhpur',
    note: 'Scenic private transfer from UDR or JDH airports',
  },
  {
    stat: 'Oct–Mar',
    label: 'Peak wildlife season',
    note: 'Mild winter drives · Open year-round incl. monsoon',
  },
  {
    stat: 'Direct',
    label: 'Independent local guide',
    note: 'Camp details, driver contact & honest budgets',
  },
];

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
  const [readyHeroSlides, setReadyHeroSlides] = useState<number[]>([0]);
  const [activeCountrySlug, setActiveCountrySlug] = useState<CountryGuideSlug>('from-usa');
  const mapSectionRef = useRef<HTMLElement | null>(null);
  const heroParallaxRef = useRef<HTMLDivElement | null>(null);

  useSeo(getHomeSeoData(window.location.origin));

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = 0;
    const updateParallax = () => {
      const y = window.scrollY || 0;
      if (heroParallaxRef.current && y < 900) {
        const offset = Math.min(36, y * 0.08);
        heroParallaxRef.current.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.06)`;
      }
    };
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateParallax();
      });
    };
    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const nextIdx = (heroSlide + 1) % HERO_SLIDES.length;
    const queueNext = () => {
      setReadyHeroSlides((prev) => {
        const next = prev.includes(heroSlide) ? prev : [...prev, heroSlide];
        return next.includes(nextIdx) ? next : [...next, nextIdx];
      });
    };
    if (heroSlide === 0) {
      const t = window.setTimeout(queueNext, 1800);
      return () => window.clearTimeout(t);
    }
    queueNext();
    return undefined;
  }, [heroSlide]);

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
                  <div
                    ref={heroParallaxRef}
                    className="absolute inset-0 will-change-transform"
                    style={{ transform: 'translate3d(0, 0, 0) scale(1.06)' }}
                  >
                    {HERO_SLIDES.map((slide, idx) => {
                      const isActiveSlide = idx === heroSlide;
                      if (!readyHeroSlides.includes(idx)) return null;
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
                  </div>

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
                <dd className="font-serif text-2xl sm:text-3xl font-medium text-[#1C3B2E] tabular-nums tracking-tight flex items-end gap-2">
                  <span className="shrink-0">
                    {fact.countTarget !== undefined ? (
                      <CountUpStat target={fact.countTarget} suffix={fact.countSuffix ?? ''} />
                    ) : (
                      fact.stat
                    )}
                  </span>
                  {fact.stat === '55+' && <LazyWalkingLeopard />}
                  {fact.stat === '3 hrs' && (
                    <Clock
                      className="w-5 h-5 sm:w-6 sm:h-6 text-[#C8A25A] mb-1 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  {fact.stat === 'Oct–Mar' && (
                    <CalendarDays
                      className="w-5 h-5 sm:w-6 sm:h-6 text-[#C8A25A] mb-1 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  {fact.stat === 'Direct' && (
                    <Compass
                      className="w-5 h-5 sm:w-6 sm:h-6 text-[#C8A25A] mb-1 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </dd>
                <p className="text-sm font-semibold text-[#1A1D1B]">{fact.label}</p>
                <p className="text-xs text-[#4C524E] leading-relaxed">{fact.note}</p>
              </div>
            ))}
          </dl>

          {/* Simple 3-Step Start Here Strip for First-Time Visitors */}
          <div className="mt-8 pt-7 border-t border-[#DDD6C9]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E] mb-4">
              New to Jawai? Start in 3 Simple Steps
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  step: '01',
                  title: 'Choose Your Stay',
                  desc: 'Compare luxury tented camps, boutique lodges & budget stays around Bera and Jawai Dam.',
                  cta: 'Compare Stays',
                  path: '/guide/jawai-hotels-resorts-stay',
                },
                {
                  step: '02',
                  title: 'Plan Your 4×4 Safari',
                  desc: 'Check real timings, typical jeep costs ($45–$75/drive) & direct local drivers.',
                  cta: 'Safari Guide',
                  path: '/guide/leopard-safari-guide',
                },
                {
                  step: '03',
                  title: 'Build Your Itinerary',
                  desc: 'See the 3-hour route from Udaipur or Jodhpur and download a custom daily plan.',
                  cta: 'Build My Plan',
                  path: '/explore?tab=itinerary',
                },
              ].map((item) => (
                <a
                  key={item.step}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.path);
                  }}
                  className="group jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#B8843B]">
                      {item.step === '01' && <Building2 className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />}
                      {item.step === '02' && <Binoculars className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />}
                      {item.step === '03' && <CalendarDays className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />}
                      <span>Step {item.step}</span>
                    </span>
                    <h2 className="font-serif text-lg font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors">
                      {item.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#4C524E] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C3B2E]">
                    <span>{item.cta}</span>
                    <ArrowRight className="jc-arrow w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </div>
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
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
                <Globe className="w-3.5 h-3.5 text-[#C8A25A]" aria-hidden="true" />
                <span>International Country Editions · Flights, Visas &amp; Local Currency</span>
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

        </div>
      </section>

      {/* 1C. ANIMATED SAFARI ROUTE CORRIDOR (Udaipur → Ranakpur → Jawai → Jodhpur) */}
      <SafariRouteMapAnimation onNavigate={onNavigate} />

      <GraniteContourDivider label="25.09° N · Aravalli Granite Sanctuary" />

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

        <div className="flex flex-wrap items-center gap-2.5">
          {EXPLORE_CATEGORIES.map((category) => {
            const locCat = t.categories.items[category.id];
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onExploreCategory(category.id)}
                className="jc-chip-hover h-11 px-4 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] text-sm font-medium text-[#1A1D1B] hover:border-[#1C3B2E] hover:bg-[#E8EFEA] hover:text-[#1C3B2E] whitespace-nowrap cursor-pointer"
              >
                {locCat.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Simple 3-Tier Stay Comparison for Easy Decision Making */}
        <div className="mt-10 pt-9 border-t border-[#DDD6C9] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
                Quick Hotel Comparison · USD Per Couple / Night
              </p>
              <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B]">
                Which Jawai stay style fits your trip?
              </h3>
            </div>
            <a
              href="/guide/jawai-hotels-resorts-stay"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/guide/jawai-hotels-resorts-stay');
              }}
              className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#1C3B2E] hover:underline whitespace-nowrap"
            >
              <span>Read full stays guide</span>
              <ArrowRight className="jc-arrow w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                tier: 'Luxury Tented Camp',
                price: '$700 – $1,350+',
                bestFor: 'Honeymoons & All-Inclusive Luxury',
                includes: 'Heated canvas suite, gourmet meals & 2 private 4×4 safaris daily',
                area: 'Bera & Sena Hills',
                category: 'camping' as PlaceCategory,
              },
              {
                tier: 'Boutique Granite Lodge',
                price: '$180 – $360',
                bestFor: 'Couples, Families & Photographers',
                includes: 'Stone villa or cottage, breakfast & dinner, private jeep on request',
                area: 'Bera, Perwa & Bisalpur',
                category: 'resorts' as PlaceCategory,
              },
              {
                tier: 'Hotel or Rural Homestay',
                price: '$70 – $145',
                bestFor: 'Independent & Budget Travelers',
                includes: 'Clean private room near town + hire local 4×4 Gypsy separately (~$55)',
                area: 'Sumerpur & Jawai Bandh',
                category: 'hotels' as PlaceCategory,
              },
            ].map((option) => (
              <div
                key={option.tier}
                className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2 border-b border-[#EFEAE0] pb-2.5">
                    <h4 className="font-serif text-lg font-medium text-[#1A1D1B]">
                      {option.tier}
                    </h4>
                    <span className="font-mono text-xs font-semibold text-[#1C3B2E] tabular-nums whitespace-nowrap">
                      {option.price}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#1A1D1B]">
                    Best for: <span className="font-normal text-[#4C524E]">{option.bestFor}</span>
                  </p>
                  <p className="text-xs sm:text-sm text-[#4C524E] leading-relaxed">
                    {option.includes}
                  </p>
                  <p className="text-[11px] font-mono text-[#4C524E]">
                    Area: {option.area}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onExploreCategory(option.category)}
                  className="group jc-btn-hover h-10 px-4 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] hover:border-[#1C3B2E] hover:bg-[#E8EFEA] text-xs font-semibold text-[#1C3B2E] inline-flex items-center justify-between cursor-pointer"
                >
                  <span>View on Live Map</span>
                  <ArrowRight className="jc-arrow w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2A. INTERACTIVE DAWN-TO-SUNSET LIGHT SHIFT */}
      <div className="border-t border-[#DDD6C9] bg-[#F7F4EE]">
        <JawaiLightShiftWidget onNavigate={onNavigate} />
      </div>

      {/* 2B. INTERACTIVE JAWAI TOOLKIT (8 Free Tools + Offline PWA Install Banner) */}
      <section
        aria-labelledby="interactive-toolkit-heading"
        className="jc-defer-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 lg:pb-16 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#1C3B2E]">
              11 Free Interactive Travel Tools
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
            <span>Open all 11 tools</span>
            <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        {/* Primary 4 Simple Tools (Calm, uncluttered layout) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              tab: 'itinerary',
              icon: Sparkles,
              kicker: 'Start Here',
              title: 'Custom Trip Itinerary',
              desc: 'Pick your country, days & interests for an instant printable daily plan.',
            },
            {
              tab: 'budget',
              icon: Calculator,
              kicker: 'USD / GBP / CAD / AUD',
              title: 'Trip Budget Estimator',
              desc: 'See realistic costs for stays, private 4×4 safaris & airport transfers.',
            },
            {
              tab: 'coach',
              icon: Camera,
              kicker: 'Offline Ready',
              title: 'Camera & Packing List',
              desc: 'Simple safari camera settings plus a seasonal packing checklist.',
            },
            {
              tab: 'photo-id',
              icon: Binoculars,
              kicker: 'AI Species Check',
              title: 'Wildlife Photo ID',
              desc: 'Upload a safari photo to identify Jawai leopards, birds & reptiles.',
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
                className="group jc-card-hover rounded-xl border border-[#1C3B2E]/25 bg-[#1C3B2E] text-[#FDFCF9] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-lg bg-[#FDFCF9]/12 text-[#D6A461] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#E5E0D5]">
                      {tool.kicker}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-medium text-[#FDFCF9]">
                    {tool.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#E5E0D5] leading-relaxed">
                    {tool.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6A461]">
                  <span>Open tool</span>
                  <ArrowRight className="jc-arrow w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>

        {/* All Remaining Tools & Field Guides inside clean collapsible drawer */}
        <details className="group rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden">
          <summary className="px-5 py-4 flex items-center justify-between gap-4 cursor-pointer list-none hover:bg-[#F7F4EE]/80 transition-colors">
            <div className="space-y-0.5">
              <span className="text-sm font-semibold text-[#1A1D1B]">
                Show more planning tools &amp; local guides
              </span>
              <p className="text-xs text-[#4C524E]">
                Weather, best months, flights &amp; trains, dam water level, local drivers, day trips &amp; more
              </p>
            </div>
            <ChevronDown
              className="w-4 h-4 text-[#1C3B2E] shrink-0 transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>

          <div className="p-5 pt-2 border-t border-[#EFEAE0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
            {[
              { path: '/explore?tab=planner', icon: Calendar, title: 'Trip Planner' },
              { path: '/explore?tab=calendar', icon: CalendarDays, title: 'Best Months Calendar' },
              { path: '/explore?tab=trains', icon: Train, title: 'Airports, Flights & Trains' },
              { path: '/explore?tab=weather', icon: CloudSun, title: 'Live Weather (°F & °C)' },
              { path: '/explore?tab=wildlife', icon: Binoculars, title: 'Wildlife Checklist' },
              { path: '/explore?tab=routes', icon: Route, title: 'Road-Trip Routes' },
              { path: '/explore?tab=quiz', icon: HelpCircle, title: 'Jawai Quiz' },
              { path: '/dam-status', icon: Droplets, title: 'Dam Water Level & Clock' },
              { path: '/drivers', icon: Car, title: 'Local 4×4 Gypsy Drivers' },
              { path: '/sightings', icon: Binoculars, title: 'Zone Wildlife Sightings' },
              { path: '/trip-pass', icon: Ticket, title: 'Trip Pass & Zone Compare' },
              { path: '/rabari-heritage', icon: Volume2, title: 'Rabari Heritage & Audio' },
              { path: '/day-trips', icon: Compass, title: 'Nearby Day-Trips & Temples' },
              { path: '/essentials', icon: Camera, title: 'Safety & Travel Essentials' },
              { path: '/reviews', icon: MessageSquareText, title: 'Traveler Reviews' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.path);
                  }}
                  className="group flex items-center justify-between gap-2 py-2 border-b border-[#EFEAE0] text-sm text-[#1A1D1B] hover:text-[#1C3B2E]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-[#1C3B2E] shrink-0" aria-hidden="true" />
                    <span className="font-medium">{item.title}</span>
                  </span>
                  <ArrowRight className="jc-arrow w-3.5 h-3.5 text-[#4C524E] shrink-0" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </details>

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

      {/* 4B. RAJASTHAN CIRCUIT & NEARBY VILLAGES (Collapsible for simplicity) */}
      <section className="jc-defer-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-4">
        <details className="group rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden">
          <summary className="px-5 py-4 flex items-center justify-between gap-4 cursor-pointer list-none hover:bg-[#F7F4EE]/80 transition-colors">
            <div className="space-y-0.5">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
                Nearby Villages &amp; Rajasthan Road Routes
              </h2>
              <p className="text-xs text-[#4C524E]">
                Combine Jawai with Udaipur, Jodhpur, Jaipur, Ranthambore, or explore Bera, Sena &amp; Perwa on the map
              </p>
            </div>
            <ChevronDown
              className="w-4 h-4 text-[#1C3B2E] shrink-0 transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>

          <div className="p-5 pt-4 border-t border-[#EFEAE0] space-y-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E] mb-3">
                Rajasthan Wildlife &amp; Heritage Circuit
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {GUIDE_INDEX.filter((rawGuide) =>
                  (RAJASTHAN_CIRCUIT_GUIDE_SLUGS as readonly string[]).includes(rawGuide.slug)
                ).map((guide) => (
                  <a
                    key={guide.slug}
                    href={`/guide/${guide.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/guide/${guide.slug}`);
                    }}
                    className="group p-3.5 rounded-lg border border-[#EFEAE0] bg-[#F7F4EE]/60 hover:border-[#1C3B2E] hover:bg-[#E8EFEA]/50 transition-colors space-y-1"
                  >
                    <p className="font-serif text-base font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E]">
                      {guide.title}
                    </p>
                    <p className="text-xs text-[#4C524E]">{guide.readingTime}</p>
                  </a>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E] mb-3">
                Explore Jawai Villages on the Map
              </p>
              <div className="flex flex-wrap gap-2">
                {JAWAI_VILLAGES.map((village) => (
                  <a
                    key={village.slug}
                    href={`/map?village=${village.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onExploreVillage(village);
                    }}
                    className="jc-chip-hover inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs font-medium text-[#1A1D1B] hover:border-[#1C3B2E] hover:text-[#1C3B2E]"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0" aria-hidden="true" />
                    <span>{village.name}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </details>
      </section>

      <GraniteContourDivider label="Bera · Perwa · Sena · Jawai Dam" />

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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {JAWAI_GALLERY_PHOTOS.filter((p) => p.featured)
            .slice(0, 4)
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
                  desk directly with transparent local communication.
                </p>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-[#F7F4EE] pt-1">
                  {[
                    'Free listing & map claim ($0)',
                    'Direct guest inquiries to your desk',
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

        {/* Single Clean Ad Slot Below Inquiry Form (spaced separately from other banners) */}
        <div className="mt-12 pt-4">
          <Suspense fallback={null}>
            <LazyAdsterraBannerSlot variant="rect-300x250" />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
