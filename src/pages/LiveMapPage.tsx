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
  triggerNearMeCounter,
}: LiveMapPageProps) {
  const { lang, t } = useLanguage();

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
        mode="full"
        triggerNearMeCounter={triggerNearMeCounter}
      />
    </main>
  );
}
