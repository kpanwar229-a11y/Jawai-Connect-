import { ArrowRight, Building2, CloudSun, Compass, Train } from 'lucide-react';
import type { OsmPlace, PlaceCategory, SearchArea } from '../types/osm';
import { MapExplorer } from '../components/map/MapExplorer';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { SeoFaqSection } from '../components/SeoFaqSection';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';
import { useGeoRegion } from '../context/GeoRegionContext';
import { MAP_FAQS, getRouteSeoData } from '../data/seoRoutes';
import { TopicMotionStrip } from '../components/TopicMotionStrip';

interface LiveMapPageProps {
  area: SearchArea;
  activeCategory: PlaceCategory;
  initialKeyword?: string;
  onAreaChange: (area: SearchArea) => void;
  onCategoryChange: (category: PlaceCategory) => void;
  onNavigate: (path: string) => void;
  onReportCorrection: (place: OsmPlace) => void;
  onClaimProperty: (place: OsmPlace) => void;
  triggerNearMeCounter: number;
}

export function LiveMapPage({
  area,
  activeCategory,
  initialKeyword = '',
  onAreaChange,
  onCategoryChange,
  onNavigate,
  onReportCorrection,
  onClaimProperty,
  triggerNearMeCounter,
}: LiveMapPageProps) {
  const { t } = useLanguage();
  const { canSeeIndiaPartnerOnboarding } = useGeoRegion();

  useSeo(getRouteSeoData('/map', window.location.origin));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: t.nav.liveMap },
        ]}
        onNavigate={onNavigate}
        className="mb-4"
      />

      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#1C3B2E]">
            {t.mapSection.pageKicker}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1A1D1B] mt-1">
            {t.mapSection.pageHeading}
          </h1>
        </div>
        <p className="text-sm text-[#4C524E] max-w-md leading-relaxed">
          {t.mapSection.pageSubtitle}
        </p>
      </div>

      <MapExplorer
        area={area}
        activeCategory={activeCategory}
        initialKeyword={initialKeyword}
        onAreaChange={onAreaChange}
        onCategoryChange={onCategoryChange}
        onReportCorrection={onReportCorrection}
        onClaimProperty={onClaimProperty}
        mode="full"
        triggerNearMeCounter={triggerNearMeCounter}
      />

      <div className="mt-8">
        <AdsterraBannerSlot variant="responsive-leaderboard" />
      </div>

      {/* Helpful Travel Map Guide & Quick Tool Links */}
      <section
        aria-labelledby="map-guide-heading"
        className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
            <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Live Location &amp; 10 km Nearby Search</span>
          </div>
          <h2 id="map-guide-heading" className="font-serif text-lg font-medium text-[#1A1D1B]">
            Map Near Me &amp; Popular Places Nearby
          </h2>
          <p className="text-xs text-[#4C524E] leading-relaxed">
            Use your location on this live open map to discover places nearby within 10 km, 25 km, or 50 km—covering the Rajasthan map, Bera village map, and Jawai camping map.
          </p>
        </div>

        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
              <Train className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Train Map &amp; Nearest Railway Station</span>
            </div>
            <h2 className="font-serif text-lg font-medium text-[#1A1D1B]">
              Railway Station Near Me — Jawai Corridors
            </h2>
            <p className="text-xs text-[#4C524E] leading-relaxed">
              Compare Jawai Bandh (JWB), Mori Bera (MOI), and Falna Junction (FA) on our railway map with road times to Jawai Dam.
            </p>
            <TopicMotionStrip variant="train" label="JWB · FA Rail" compact className="mt-2" />
          </div>
          <a
            href="/explore?tab=trains"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/explore?tab=trains');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C3B2E] hover:underline"
          >
            <span>Open Train &amp; Railway Finder</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
              <CloudSun className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Live Map Weather &amp; Travel Planner</span>
            </div>
            <h2 className="font-serif text-lg font-medium text-[#1A1D1B]">
              Build Your Travel Itinerary &amp; Check Weather
            </h2>
            <p className="text-xs text-[#4C524E] leading-relaxed">
              Pair this travel map with live map weather, sunrise golden-hour times, and our free 1–4 day travel planner and itinerary builder.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="/explore?tab=weather"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/explore?tab=weather');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1C3B2E] hover:underline"
            >
              <span>Live Weather</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href="/explore?tab=planner"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/explore?tab=planner');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1C3B2E] hover:underline"
            >
              <span>Travel Planner</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Hotel / Resort / Camp Owner CTA (India & Admin only) */}
      {canSeeIndiaPartnerOnboarding && (
      <section className="mt-8 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
            <Building2 className="w-4 h-4" aria-hidden="true" />
            <span>For Local Property Owners</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B]">
            Don’t see your hotel, camp, or safari on this map—or want to claim it?
          </h2>
          <p className="text-sm text-[#4C524E] leading-relaxed">
            List your property free or claim your existing OpenStreetMap entry to receive direct tourist calls and WhatsApp inquiries.
          </p>
        </div>
        <a
          href="/list-property"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/list-property');
          }}
          className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start md:self-center transition-colors"
        >
          <span>List Your Property Free</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </section>
      )}

      <SeoFaqSection
        faqs={MAP_FAQS}
        titleEn="Live Map, Railway Access & Free Property Listing FAQs"
        className="mt-10"
      />
    </main>
  );
}
