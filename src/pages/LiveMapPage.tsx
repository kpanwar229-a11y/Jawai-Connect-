import { ArrowRight, Building2 } from 'lucide-react';
import type { OsmPlace, PlaceCategory, SearchArea } from '../types/osm';
import { MapExplorer } from '../components/map/MapExplorer';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';
import { getRouteSeoData } from '../data/seoRoutes';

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
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';

  useSeo(getRouteSeoData('/map', window.location.origin, lang));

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

      {/* Hotel / Resort / Camp Owner CTA */}
      <section className="mt-8 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
            <Building2 className="w-4 h-4" aria-hidden="true" />
            <span>
              {isHi ? 'होटल, रिसॉर्ट, कैंप व सफारी संचालकों के लिए' : 'For Local Property Owners'}
            </span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B]">
            {isHi
              ? 'आपका होटल या कैंप इस मैप पर नहीं दिख रहा या विवरण अपडेट करना है?'
              : 'Don’t see your hotel, camp, or safari on this map—or want to claim it?'}
          </h2>
          <p className="text-sm text-[#4C524E] leading-relaxed">
            {isHi
              ? 'अपनी प्रॉपर्टी बिल्कुल फ्री लिस्ट करें या वेरिफाइड पार्टनर बनें — 0% कमीशन में सीधे यात्रियों से संपर्क पाएं।'
              : 'List your property free or claim your existing OpenStreetMap entry to receive direct tourist calls and WhatsApp inquiries with 0% commission.'}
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
          <span>{isHi ? 'फ्री प्रॉपर्टी लिस्ट करें' : 'List Your Property Free'}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </section>
    </main>
  );
}
