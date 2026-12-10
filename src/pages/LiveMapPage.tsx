import type { OsmPlace, PlaceCategory, SearchArea } from '../types/osm';
import { MapExplorer } from '../components/map/MapExplorer';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';

interface LiveMapPageProps {
  area: SearchArea;
  activeCategory: PlaceCategory;
  onAreaChange: (area: SearchArea) => void;
  onCategoryChange: (category: PlaceCategory) => void;
  onReportCorrection: (place: OsmPlace) => void;
  triggerNearMeCounter: number;
}

export function LiveMapPage({
  area,
  activeCategory,
  onAreaChange,
  onCategoryChange,
  onReportCorrection,
  triggerNearMeCounter,
}: LiveMapPageProps) {
  const { lang, t } = useLanguage();

  useSeo({
    title:
      lang === 'hi'
        ? 'लाइव मैप – जवाई बांध, होटल, रिसॉर्ट, सफारी और कैंपिंग | JAWAI CONNECT'
        : 'Live Interactive Map – Jawai Dam, Hotels, Camps & Places | JAWAI CONNECT',
    description:
      lang === 'hi'
        ? 'जवाई बांध, बेरा, सुमेरपुर और आसपास के गांवों का लाइव OpenStreetMap मैप। होटल, रिसॉर्ट, सफारी, कैंपिंग और रेस्टोरेंट खोजें।'
        : 'Explore the live OpenStreetMap directory for Jawai Dam, Bera, Sumerpur, and nearby Rajasthan villages. Search hotels, resorts, camping sites, restaurants, and tourist viewpoints.',
    canonicalPath: '/map',
    ogType: 'website',
  });

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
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
        onAreaChange={onAreaChange}
        onCategoryChange={onCategoryChange}
        onReportCorrection={onReportCorrection}
        mode="full"
        triggerNearMeCounter={triggerNearMeCounter}
      />
    </main>
  );
}
