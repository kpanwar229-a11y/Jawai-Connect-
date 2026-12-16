import { Suspense, lazy, useEffect, useState } from 'react';
import {
  Binoculars,
  Calculator,
  Calendar,
  CalendarDays,
  CloudSun,
  HelpCircle,
  Route,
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

interface ExploreHubPageProps {
  initialTab?: ExploreTabId;
  onNavigate: (path: string) => void;
  onOpenHelp?: () => void;
}

const VALID_TABS: ExploreTabId[] = [
  'planner',
  'budget',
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
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';

  const [activeTab, setActiveTab] = useState<ExploreTabId>(
    VALID_TABS.includes(initialTab) ? initialTab : 'planner'
  );
  const [plannerStyle, setPlannerStyle] = useState<PlannerStyle>('wildlife');

  useSeo(getRouteSeoData('/explore', window.location.origin, lang));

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tabItems: {
    id: ExploreTabId;
    labelEn: string;
    labelHi: string;
    icon: typeof Calendar;
  }[] = [
    { id: 'planner', labelEn: 'Trip Planner', labelHi: 'ट्रिप प्लानर', icon: Calendar },
    { id: 'budget', labelEn: 'Budget Estimator', labelHi: 'बजट कैलकुलेटर', icon: Calculator },
    { id: 'calendar', labelEn: 'Season Calendar', labelHi: 'सीज़न कैलेंडर', icon: CalendarDays },
    { id: 'trains', labelEn: 'Flights & Rail', labelHi: 'फ्लाइट व ट्रेन', icon: Train },
    { id: 'weather', labelEn: 'Live Weather', labelHi: 'लाइव मौसम', icon: CloudSun },
    { id: 'wildlife', labelEn: 'Wildlife Spotter', labelHi: 'वाइल्डलाइफ स्पॉटर', icon: Binoculars },
    { id: 'quiz', labelEn: 'Jawai Quiz', labelHi: 'जवाई क्विज़', icon: HelpCircle },
    { id: 'routes', labelEn: 'Road-Trip Routes', labelHi: 'रोड-ट्रिप रूट्स', icon: Route },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
      {/* Header */}
      <div className="space-y-4">
        <Breadcrumbs
          items={[
            { label: t.nav.home, path: '/' },
            { label: isHi ? 'जवाई ट्रिप प्लानर व टूल्स' : 'Plan & Explore Jawai' },
          ]}
          onNavigate={onNavigate}
        />

        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs font-medium text-[#1C3B2E]">
            {isHi
              ? '8 इंटरैक्टिव जवाई टूल्स · निःशुल्क यात्रा साथी'
              : '8 Interactive Jawai Tools · Free Travel Companion'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1A1D1B] leading-tight">
            {isHi
              ? 'अपनी जवाई यात्रा की पूरी योजना बनाएं'
              : 'Plan Your Jawai Journey, Step by Step'}
          </h1>
          <p className="text-base text-[#4C524E] leading-relaxed">
            Your international Rajasthan travel planner &amp; day-by-day itinerary builder: estimate your trip budget in USD, GBP, CAD, AUD, or EUR, inspect the 12-month leopard season calendar, plan Udaipur &amp; Jodhpur airport transfers, check live °F/°C weather, and track 12 wildlife species.
          </p>
        </div>
      </div>

      {/* 8-Tab Interactive Switcher */}
      <div
        role="tablist"
        aria-label={isHi ? 'जवाई इंटरैक्टिव टूल्स' : 'Interactive Jawai tools'}
        className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#DDD6C9]"
      >
        {tabItems.map((tab) => {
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
              <span>{isHi ? tab.labelHi : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tool Stage */}
      <div>
        <Suspense
          fallback={
            <div className="min-h-[320px] rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] flex items-center justify-center text-sm text-[#4C524E]">
              {isHi ? 'टूल लोड हो रहा है…' : 'Loading tool…'}
            </div>
          }
        >
          {activeTab === 'planner' && (
            <TripPlanner initialStyle={plannerStyle} onNavigate={onNavigate} />
          )}
          {activeTab === 'budget' && <BudgetEstimator onOpenHelp={onOpenHelp} />}
          {activeTab === 'calendar' && (
            <SeasonCalendar
              onJumpToPlanner={() => {
                handleSelectTab('planner');
                window.scrollTo({ top: 0, behavior: 'smooth' });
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
        titleHi="जवाई यात्रा खर्च, 3-दिन का प्लान और मौसम FAQ"
      />

      {/* Bottom Inquiry Box */}
      <div className="pt-6 border-t border-[#DDD6C9]">
        <InquiryBox id="explore-inquiry" compact />
      </div>
    </main>
  );
}
