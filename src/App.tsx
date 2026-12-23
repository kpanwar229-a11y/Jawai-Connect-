import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type ComponentType,
} from 'react';
import { ScrollReveal } from './components/ScrollReveal';
import { scrollToTopInstant } from './utils/scroll';
import type { OsmPlace, PlaceCategory, SearchArea, VillageArea } from './types/osm';
import { JAWAI_VILLAGES } from './data/villages';

const JAWAI_DAM_CENTER: SearchArea = {
  label: 'Jawai Dam Region, Rajasthan',
  lat: 25.0938,
  lng: 73.1518,
  zoom: 11,
  radiusMeters: 25000,
};
import { Header } from './components/layout/Header';
import { BackToTopButton } from './components/BackToTopButton';
import { HomePage } from './pages/HomePage';
import type { ExploreTabId } from './data/exploreData';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { GeoRegionProvider } from './context/GeoRegionContext';
import { GoogleMapsProvider } from './context/GoogleMapsContext';
import { ErrorBoundary } from './components/ErrorBoundary';

const LazyFooter = lazy(() =>
  import('./components/layout/Footer').then((m) => ({ default: m.Footer }))
);
const LazyOfflineIndicator = lazy(() =>
  import('./components/OfflineIndicator').then((m) => ({ default: m.OfflineIndicator }))
);
const LazyFloatingHelpWidget = lazy(() =>
  import('./components/FloatingHelpWidget').then((m) => ({ default: m.FloatingHelpWidget }))
);
const LazyNativeAdBanner = lazy(() =>
  import('./components/NativeAdBanner').then((m) => ({ default: m.NativeAdBanner }))
);
const LazyQuickSearchModal = lazy(() =>
  import('./components/QuickSearchModal').then((m) => ({ default: m.QuickSearchModal }))
);

function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    const retryDelays = [350, 900];
    let lastError: unknown;
    for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
      try {
        const mod = await factory();
        try {
          window.sessionStorage.removeItem('jc_chunk_reload_at');
        } catch {
          // ignore storage errors
        }
        return mod;
      } catch (err) {
        lastError = err;
        if (attempt < retryDelays.length) {
          await new Promise((resolve) => setTimeout(resolve, retryDelays[attempt]));
        }
      }
    }

    // If a new deployment replaced hashed chunks, perform at most one clean reload
    try {
      const lastReload = Number(window.sessionStorage.getItem('jc_chunk_reload_at') || '0');
      if (Date.now() - lastReload > 15000) {
        window.sessionStorage.setItem('jc_chunk_reload_at', String(Date.now()));
        window.location.reload();
      }
    } catch {
      // ignore storage errors
    }

    throw lastError;
  });
}

const LiveMapPage = lazyWithRetry(() =>
  import('./pages/LiveMapPage').then((m) => ({ default: m.LiveMapPage }))
);
const GuidePage = lazyWithRetry(() =>
  import('./pages/GuidePage').then((m) => ({ default: m.GuidePage }))
);
const CountryGuidePage = lazyWithRetry(() =>
  import('./pages/CountryGuidePage').then((m) => ({ default: m.CountryGuidePage }))
);
const ArticlesPage = lazyWithRetry(() =>
  import('./pages/ArticlesPage').then((m) => ({ default: m.ArticlesPage }))
);
const GalleryPage = lazyWithRetry(() =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage }))
);
const ExploreHubPage = lazyWithRetry(() =>
  import('./pages/ExploreHubPage').then((m) => ({ default: m.ExploreHubPage }))
);
const ListPropertyPage = lazyWithRetry(() =>
  import('./pages/ListPropertyPage').then((m) => ({ default: m.ListPropertyPage }))
);
const DayTripsPage = lazyWithRetry(() =>
  import('./pages/DayTripsPage').then((m) => ({ default: m.DayTripsPage }))
);
const EssentialsPage = lazyWithRetry(() =>
  import('./pages/EssentialsPage').then((m) => ({ default: m.EssentialsPage }))
);
const ReviewsPage = lazyWithRetry(() =>
  import('./pages/ReviewsPage').then((m) => ({ default: m.ReviewsPage }))
);
const DamStatusPage = lazyWithRetry(() =>
  import('./pages/DamStatusPage').then((m) => ({ default: m.DamStatusPage }))
);
const TripPassPage = lazyWithRetry(() =>
  import('./pages/TripPassPage').then((m) => ({ default: m.TripPassPage }))
);
const RabariHeritagePage = lazyWithRetry(() =>
  import('./pages/RabariHeritagePage').then((m) => ({ default: m.RabariHeritagePage }))
);
const SightingsPage = lazyWithRetry(() =>
  import('./pages/SightingsPage').then((m) => ({ default: m.SightingsPage }))
);
const LocalDriversPage = lazyWithRetry(() =>
  import('./pages/LocalDriversPage').then((m) => ({ default: m.LocalDriversPage }))
);
const ContactCorrectionPage = lazyWithRetry(() =>
  import('./pages/ContactCorrectionPage').then((m) => ({ default: m.ContactCorrectionPage }))
);
const AboutPage = lazyWithRetry(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.AboutPage }))
);
const PrivacyPage = lazyWithRetry(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPage }))
);
const DisclaimerPage = lazyWithRetry(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.DisclaimerPage }))
);
const AdminPanelPage = lazyWithRetry(() =>
  import('./pages/AdminPanelPage').then((m) => ({ default: m.AdminPanelPage }))
);

const VALID_EXPLORE_TABS: ExploreTabId[] = [
  'planner',
  'itinerary',
  'budget',
  'coach',
  'photo-id',
  'calendar',
  'trains',
  'weather',
  'wildlife',
  'quiz',
  'routes',
];

const VALID_CATEGORIES: PlaceCategory[] = [
  'all',
  'hotels',
  'resorts',
  'safari',
  'camping',
  'restaurants',
  'tourist_places',
];

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const collapsed = pathname.replace(/\/{2,}/g, '/');
  return collapsed.length > 1 && collapsed.endsWith('/') ? collapsed.slice(0, -1) : collapsed;
}

function AppContent() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [mapArea, setMapArea] = useState<SearchArea>(() => {
    const params = new URLSearchParams(window.location.search);
    const villageSlug = params.get('village');
    if (villageSlug) {
      const matched = JAWAI_VILLAGES.find((v) => v.slug === villageSlug);
      if (matched) {
        return {
          label: `${matched.name}, ${matched.district}`,
          lat: matched.lat,
          lng: matched.lng,
          zoom: matched.zoom,
          radiusMeters: 25000,
        };
      }
    }
    return JAWAI_DAM_CENTER;
  });
  const [activeCategory, setActiveCategory] = useState<PlaceCategory>(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category') as PlaceCategory | null;
    return cat && VALID_CATEGORIES.includes(cat) ? cat : 'all';
  });
  const [mapInitialKeyword, setMapInitialKeyword] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('q') || '').trim().slice(0, 80);
  });
  const [exploreTab, setExploreTab] = useState<ExploreTabId>(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab') as ExploreTabId | null;
    return tab && VALID_EXPLORE_TABS.includes(tab) ? tab : 'planner';
  });
  const [nearMeCounter, setNearMeCounter] = useState(0);
  const [correctionPlace, setCorrectionPlace] = useState<OsmPlace | null>(null);
  const [claimedPlace, setClaimedPlace] = useState<OsmPlace | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const syncQueryParams = useCallback((search: string, normalizedPath: string) => {
    const params = new URLSearchParams(search);
    const villageSlug = params.get('village');
    if (villageSlug) {
      const matched = JAWAI_VILLAGES.find((v) => v.slug === villageSlug);
      if (matched) {
        setMapArea({
          label: `${matched.name}, ${matched.district}`,
          lat: matched.lat,
          lng: matched.lng,
          zoom: matched.zoom,
          radiusMeters: 25000,
        });
      }
    }
    const cat = params.get('category') as PlaceCategory | null;
    if (cat && VALID_CATEGORIES.includes(cat)) {
      setActiveCategory(cat);
    }
    if (normalizedPath === '/map') {
      const q = (params.get('q') || '').trim().slice(0, 80);
      setMapInitialKeyword(q);
    }
    const tab = params.get('tab') as ExploreTabId | null;
    if (tab && VALID_EXPLORE_TABS.includes(tab)) {
      setExploreTab(tab);
    } else if (normalizedPath === '/explore') {
      setExploreTab('planner');
    }
  }, []);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      const previous = window.history.scrollRestoration;
      window.history.scrollRestoration = 'manual';
      return () => {
        window.history.scrollRestoration = previous;
      };
    }
    return undefined;
  }, []);

  useLayoutEffect(() => {
    scrollToTopInstant();
  }, [currentPath]);

  useEffect(() => {
    const handlePopState = () => {
      const nextPath = normalizePath(window.location.pathname);
      scrollToTopInstant();
      setCurrentPath(nextPath);
      syncQueryParams(window.location.search, nextPath);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [syncQueryParams]);

  const navigate = useCallback(
    (targetPath: string) => {
      const [withoutHash, rawHash] = targetPath.split('#');
      const [rawPathname, rawSearch] = withoutHash.split('?');
      const normalized = normalizePath(rawPathname);
      const hashPart = rawHash ? `#${rawHash}` : '';
      const fullUrl = `${normalized}${rawSearch ? `?${rawSearch}` : ''}${hashPart}`;

      syncQueryParams(rawSearch ? `?${rawSearch}` : '', normalized);

      if (
        fullUrl !==
        `${normalizePath(window.location.pathname)}${window.location.search}${window.location.hash}`
      ) {
        window.history.pushState({}, '', fullUrl);
      }
      if (rawHash) {
        setCurrentPath(normalized);
        window.setTimeout(() => {
          document.getElementById(rawHash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      } else {
        scrollToTopInstant();
        setCurrentPath(normalized);
      }
    },
    [syncQueryParams]
  );

  const handleExploreCategory = useCallback(
    (category: PlaceCategory) => {
      setActiveCategory(category);
      navigate('/map');
    },
    [navigate]
  );

  const handleExploreVillage = useCallback(
    (village: VillageArea) => {
      setMapArea({
        label: `${village.name}, ${village.district}`,
        lat: village.lat,
        lng: village.lng,
        zoom: village.zoom,
        radiusMeters: 25000,
      });
      setActiveCategory('all');
      navigate('/map');
    },
    [navigate]
  );

  const handleOpenMapFocus = useCallback(
    (area: SearchArea, category: PlaceCategory = 'all') => {
      setMapArea(area);
      setActiveCategory(category);
      navigate('/map');
    },
    [navigate]
  );

  const handleFindHotelsNearMe = useCallback(() => {
    setActiveCategory('all');
    setNearMeCounter((c) => c + 1);
    if (currentPath === '/') {
      document.getElementById('live-map-preview')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/map');
    }
  }, [currentPath, navigate]);

  const handleReportCorrection = useCallback(
    (place: OsmPlace) => {
      setCorrectionPlace(place);
      navigate('/contact');
    },
    [navigate]
  );

  const handleClaimProperty = useCallback(
    (place: OsmPlace) => {
      setClaimedPlace(place);
      navigate('/list-property');
    },
    [navigate]
  );

  const renderPage = () => {
    if (currentPath === '/' || currentPath === '') {
      return (
        <HomePage
          area={mapArea}
          activeCategory={activeCategory}
          onAreaChange={setMapArea}
          onCategoryChange={setActiveCategory}
          onNavigate={navigate}
          onExploreCategory={handleExploreCategory}
          onExploreVillage={handleExploreVillage}
          onFindHotelsNearMe={handleFindHotelsNearMe}
          onReportCorrection={handleReportCorrection}
          onClaimProperty={handleClaimProperty}
          triggerNearMeCounter={nearMeCounter}
        />
      );
    }

    if (currentPath === '/map') {
      return (
        <LiveMapPage
          area={mapArea}
          activeCategory={activeCategory}
          initialKeyword={mapInitialKeyword}
          onAreaChange={setMapArea}
          onCategoryChange={setActiveCategory}
          onNavigate={navigate}
          onReportCorrection={handleReportCorrection}
          onClaimProperty={handleClaimProperty}
          triggerNearMeCounter={nearMeCounter}
        />
      );
    }

    if (
      currentPath === '/from-usa' ||
      currentPath === '/from-uk' ||
      currentPath === '/from-canada' ||
      currentPath === '/from-australia'
    ) {
      return (
        <CountryGuidePage
          slug={currentPath.slice(1) as 'from-usa' | 'from-uk' | 'from-canada' | 'from-australia'}
          onNavigate={navigate}
        />
      );
    }

    if (currentPath === '/guide' || currentPath.startsWith('/guide/')) {
      const slug = currentPath.startsWith('/guide/')
        ? currentPath.slice('/guide/'.length)
        : 'about-jawai';
      return (
        <GuidePage
          slug={slug}
          onNavigate={navigate}
          onOpenMapFocus={handleOpenMapFocus}
          onExploreVillage={handleExploreVillage}
        />
      );
    }

    if (currentPath === '/gallery') {
      return <GalleryPage onNavigate={navigate} />;
    }

    if (currentPath === '/explore') {
      return (
        <ExploreHubPage
          initialTab={exploreTab}
          onNavigate={navigate}
          onOpenHelp={() => setHelpOpen(true)}
        />
      );
    }

    if (currentPath === '/list-property') {
      return (
        <ListPropertyPage
          claimedPlace={claimedPlace}
          onClearClaim={() => setClaimedPlace(null)}
          onNavigate={navigate}
        />
      );
    }

    if (currentPath === '/day-trips') {
      return <DayTripsPage onNavigate={navigate} onOpenMapFocus={handleOpenMapFocus} />;
    }

    if (currentPath === '/essentials') {
      return <EssentialsPage onNavigate={navigate} />;
    }

    if (currentPath === '/reviews') {
      return <ReviewsPage onNavigate={navigate} />;
    }

    if (currentPath === '/dam-status') {
      return <DamStatusPage onNavigate={navigate} />;
    }

    if (currentPath === '/trip-pass') {
      return <TripPassPage onNavigate={navigate} onOpenMapFocus={handleOpenMapFocus} />;
    }

    if (currentPath === '/rabari-heritage') {
      return <RabariHeritagePage onNavigate={navigate} />;
    }

    if (currentPath === '/sightings') {
      return <SightingsPage onNavigate={navigate} />;
    }

    if (currentPath === '/drivers') {
      return <LocalDriversPage onNavigate={navigate} />;
    }

    if (currentPath === '/articles' || currentPath.startsWith('/articles/')) {
      const slug = currentPath.startsWith('/articles/')
        ? currentPath.slice('/articles/'.length)
        : undefined;
      return <ArticlesPage slug={slug} onNavigate={navigate} />;
    }

    if (currentPath === '/contact') {
      return (
        <ContactCorrectionPage
          prefilledPlace={correctionPlace}
          onClearPrefill={() => setCorrectionPlace(null)}
          onNavigate={navigate}
        />
      );
    }

    if (currentPath === '/about') {
      return <AboutPage onNavigate={navigate} />;
    }

    if (currentPath === '/privacy') {
      return <PrivacyPage onNavigate={navigate} />;
    }

    if (currentPath === '/disclaimer') {
      return <DisclaimerPage onNavigate={navigate} />;
    }

    if (currentPath === '/admin') {
      return <AdminPanelPage onNavigate={navigate} />;
    }

    // Fallback to HomePage for any unrecognized path
    return (
      <HomePage
        area={mapArea}
        activeCategory={activeCategory}
        onAreaChange={setMapArea}
        onCategoryChange={setActiveCategory}
        onNavigate={navigate}
        onExploreCategory={handleExploreCategory}
        onExploreVillage={handleExploreVillage}
        onFindHotelsNearMe={handleFindHotelsNearMe}
        onReportCorrection={handleReportCorrection}
        onClaimProperty={handleClaimProperty}
        triggerNearMeCounter={nearMeCounter}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#1A1D1B]">
      <Header
        currentPath={currentPath}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
      />
      <div className="flex-1 min-h-screen [overflow-anchor:none]">
        <Suspense
          fallback={
            <div
              className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 flex flex-col items-center justify-center gap-3.5 text-center bg-[#F7F4EE]"
              aria-live="polite"
            >
              <div className="jc-boot-flip-stage">
                <div className="jc-boot-flip-card">
                  <img
                    src="/logo-64.png"
                    alt="JAWAI CONNECT logo"
                    width={74}
                    height={74}
                    className="jc-boot-face jc-boot-front"
                  />
                  <img
                    src="/gallery-images/leopard-sunrise-ridge.jpg"
                    alt="Wild leopard on Jawai granite ridge"
                    width={74}
                    height={74}
                    className="jc-boot-face jc-boot-back"
                  />
                </div>
              </div>
              <p className="font-serif text-lg font-semibold tracking-tight text-[#1C3B2E]">
                JAWAI CONNECT
              </p>
              <p className="text-xs font-medium tracking-wide text-[#4C524E] -mt-2">
                Wild Leopards · Camps · Guides
              </p>
              <div className="w-28 h-1 rounded-full bg-[#DDD6C9] overflow-hidden relative mt-1">
                <div className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-[#1C3B2E] animate-pulse" />
              </div>
            </div>
          }
        >
          <div key={currentPath} className="jc-page-enter">
            {renderPage()}
          </div>
        </Suspense>
      </div>
      <ScrollReveal
        key={`bottom-${currentPath}`}
        lazyMount
        minHeightClass="min-h-[160px]"
        rootMargin="220px 0px"
      >
        <Suspense fallback={null}>
          {currentPath !== '/admin' &&
            currentPath !== '/' &&
            currentPath !== '/explore' &&
            currentPath !== '/gallery' &&
            currentPath !== '/contact' && <LazyNativeAdBanner />}
          <LazyFooter onNavigate={navigate} onExploreVillage={handleExploreVillage} />
        </Suspense>
      </ScrollReveal>
      <BackToTopButton />
      {searchOpen && (
        <Suspense fallback={null}>
          <LazyQuickSearchModal
            isOpen={searchOpen}
            onClose={() => setSearchOpen(false)}
            onNavigate={navigate}
          />
        </Suspense>
      )}
      <Suspense fallback={null}>
        <LazyOfflineIndicator />
        <LazyFloatingHelpWidget
          isOpen={helpOpen}
          onOpen={() => setHelpOpen(true)}
          onClose={() => setHelpOpen(false)}
          currentPath={currentPath}
          onNavigate={navigate}
        />
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <GeoRegionProvider>
          <LanguageProvider>
            <GoogleMapsProvider>
              <AppContent />
            </GoogleMapsProvider>
          </LanguageProvider>
        </GeoRegionProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
