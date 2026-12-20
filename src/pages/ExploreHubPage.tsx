import { Suspense, lazy, useEffect, useState } from 'react';
import { scrollToTopInstant } from '../utils/scroll';
import {
  Binoculars,
  Calculator,
  Calendar,
  CalendarDays,
  Camera,
  CloudSun,
  HelpCircle,
  Route,
  Sparkles,
  Train,
} from 'lucide-react';
import type { ExploreTabId } from '../data/exploreData';
import { EXPLORE_FAQS, getRouteSeoData } from '../data/seoRoutes';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { InquiryBox } from '../components/InquiryBox';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { SponsoredPartnerCard } from '../components/SponsoredPartnerCard';
import { SeoFaqSection } from '../components/SeoFaqSection';
import type { PlannerStyle } from '../components/explore/TripPlanner';

const TripPlanner = lazy(() =>
  import('../components/explore/TripPlanner').then((m) => ({ default: m.TripPlanner }))
);
const BudgetEstimator = lazy(() =>
  import('../components/explore/BudgetEstimator').then((m) => ({ default: m.BudgetEstimator }))
);
const SeasonCalendar = lazy(() =>
  import('../components/explore/SeasonCalendar').then((m) => ({ default: m.SeasonCalendar }))
);
const TrainFinder = lazy(() =>
  import('../components/explore/TrainFinder').then((m) => ({ default: m.TrainFinder }))
);
const LiveWeatherPanel = lazy(() =>
  import('../components/explore/LiveWeatherPanel').then((m) => ({ default: m.LiveWeatherPanel }))
);
const WildlifeSpotter = lazy(() =>
  import('../components/explore/WildlifeSpotter').then((m) => ({ default: m.WildlifeSpotter }))
);
const JawaiQuiz = lazy(() =>
  import('../components/explore/JawaiQuiz').then((m) => ({ default: m.JawaiQuiz }))
);
const RoadTripExplorer = lazy(() =>
  import('../components/explore/RoadTripExplorer').then((m) => ({ default: m.RoadTripExplorer }))
);
const CustomItineraryBuilder = lazy(() =>
  import('../components/explore/CustomItineraryBuilder').then((m) => ({
    default: m.CustomItineraryBuilder,
  }))
);
const CameraAndPackingCoach = lazy(() =>
  import('../components/explore/CameraAndPackingCoach').then((m) => ({
    default: m.CameraAndPackingCoach,
  }))
);
const WildlifePhotoIdentifier = lazy(() =>
  import('../components/explore/WildlifePhotoIdentifier').then((m) => ({
    default: m.WildlifePhotoIdentifier,
  }))
);

interface ExploreHubPageProps {
  initialTab?: ExploreTabId;
  onNavigate: (path: string) => void;
  onOpenHelp?: () => void;
}

const VALID_TABS: ExploreTabId[] = [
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

export function ExploreHubPage({
  initialTab = 'planner',
  onNavigate,
  onOpenHelp,
}: ExploreHubPageProps) {
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<ExploreTabId>(
    VALID_TABS.includes(initialTab) ? initialTab : 'planner'
  );
  const [plannerStyle, setPlannerStyle] = useState<PlannerStyle>('wildlife');

  useSeo(getRouteSeoData('/explore', window.location.origin));

  useEffect(() => {
    if (VALID_TABS.includes(initialTab)) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const handleSelectTab = (tab: ExploreTabId) => {
    setActiveTab(tab);
    const nextUrl = tab === 'planner' ? '/explore' : `/explore?tab=${tab}`;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState({}, '', nextUrl);
    }
  };

  const handleApplyStyleToPlanner = (style: PlannerStyle) => {
    setPlannerStyle(style);
    handleSelectTab('planner');
    scrollToTopInstant();
  };

  const [showMoreTools, setShowMoreTools] = useState(
    ['calendar', 'trains', 'weather', 'wildlife', 'routes', 'quiz'].includes(initialTab)
  );

  useEffect(() => {
    if (['calendar', 'trains', 'weather', 'wildlife', 'routes', 'quiz'].includes(activeTab)) {
      setShowMoreTools(true);
    }
  }, [activeTab]);

  const primaryTabs: {
    id: ExploreTabId;
    label: string;
    icon: typeof Calendar;
  }[] = [
    { id: 'itinerary', label: 'Custom Itinerary', icon: Sparkles },
    { id: 'budget', label: 'Budget Estimator', icon: Calculator },
    { id: 'coach', label: 'Camera & Packing', icon: Camera },
    { id: 'photo-id', label: 'Photo ID (AI)', icon: Binoculars },
    { id: 'planner', label: 'Trip Planner', icon: Calendar },
  ];

  const secondaryTabs: {
    id: ExploreTabId;
    label: string;
    icon: typeof Calendar;
  }[] = [
    { id: 'calendar', label: 'Best Months', icon: CalendarDays },
    { id: 'trains', label: 'Flights & Rail', icon: Train },
    { id: 'weather', label: 'Weather', icon: CloudSun },
    { id: 'wildlife', label: 'Wildlife List', icon: Binoculars },
    { id: 'routes', label: 'Road Routes', icon: Route },
    { id: 'quiz', label: 'Quiz', icon: HelpCircle },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <Breadcrumbs
          items={[
            { label: t.nav.home, path: '/' },
            { label: 'Plan Trip' },
          ]}
          onNavigate={onNavigate}
        />

        <div className="max-w-2xl space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1A1D1B] leading-tight">
            Plan Your Jawai Trip
          </h1>
          <p className="text-base text-[#4C524E] leading-relaxed">
            Pick a simple tool below to build your daily plan, check budgets in USD/GBP/CAD/AUD, or prepare your safari camera bag.
          </p>
        </div>
      </div>

      {/* Clean Primary Tabs + Expandable More Tools */}
      <div className="space-y-3 border-b border-[#DDD6C9] pb-3">
        <div
          role="tablist"
          aria-label="Primary trip planning tools"
          className="flex flex-wrap items-center gap-2"
        >
          {primaryTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectTab(tab.id)}
                className={`h-11 px-4 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E] hover:border-[#1C3B2E] hover:text-[#1A1D1B]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            aria-expanded={showMoreTools}
            onClick={() => setShowMoreTools((prev) => !prev)}
            className="h-11 px-4 rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] text-sm font-medium text-[#1C3B2E] hover:border-[#1C3B2E] hover:bg-[#E8EFEA] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showMoreTools ? 'Hide extra tools' : 'More tools (6)'}
          </button>
        </div>

        {showMoreTools && (
          <div
            role="tablist"
            aria-label="Additional Jawai tools"
            className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EFEAE0]"
          >
            {secondaryTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`h-10 px-3.5 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E] hover:border-[#1C3B2E] hover:text-[#1A1D1B]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Tool Stage */}
      <div>
        <Suspense
          fallback={
            <div className="min-h-[320px] rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] flex items-center justify-center text-sm text-[#4C524E]">
              Loading tool…
            </div>
          }
        >
          {activeTab === 'planner' && (
            <TripPlanner initialStyle={plannerStyle} onNavigate={onNavigate} />
          )}
          {activeTab === 'itinerary' && <CustomItineraryBuilder onNavigate={onNavigate} />}
          {activeTab === 'budget' && <BudgetEstimator onOpenHelp={onOpenHelp} />}
          {activeTab === 'coach' && <CameraAndPackingCoach />}
          {activeTab === 'photo-id' && <WildlifePhotoIdentifier />}
          {activeTab === 'calendar' && (
            <SeasonCalendar
              onJumpToPlanner={() => {
                handleSelectTab('planner');
                scrollToTopInstant();
              }}
            />
          )}
          {activeTab === 'trains' && <TrainFinder onNavigate={onNavigate} />}
          {activeTab === 'weather' && <LiveWeatherPanel />}
          {activeTab === 'wildlife' && <WildlifeSpotter />}
          {activeTab === 'quiz' && (
            <JawaiQuiz onApplyStyleToPlanner={handleApplyStyleToPlanner} />
          )}
          {activeTab === 'routes' && <RoadTripExplorer onNavigate={onNavigate} />}
        </Suspense>
      </div>

      <AdsterraBannerSlot variant="responsive-leaderboard" />

      <SponsoredPartnerCard />

      <SeoFaqSection
        faqs={EXPLORE_FAQS}
        titleEn="Jawai Trip Cost, 3-Day Itinerary & Season FAQs"
      />

      {/* Bottom Inquiry Box */}
      <div className="pt-6 border-t border-[#DDD6C9]">
        <InquiryBox id="explore-inquiry" compact />
      </div>
    </main>
  );
}
