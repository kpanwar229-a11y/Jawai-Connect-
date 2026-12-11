import { useState } from 'react';
import { Car, Clock, MapPin, Navigation, Route } from 'lucide-react';
import { JAWAI_ROAD_TRIPS } from '../../data/exploreData';
import { useLanguage } from '../../context/LanguageContext';

interface RoadTripExplorerProps {
  onNavigate: (path: string) => void;
}

export function RoadTripExplorer({ onNavigate }: RoadTripExplorerProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [selectedId, setSelectedId] = useState(JAWAI_ROAD_TRIPS[0].id);

  const activeRoute =
    JAWAI_ROAD_TRIPS.find((r) => r.id === selectedId) ?? JAWAI_ROAD_TRIPS[0];

  return (
    <div className="space-y-6">
      {/* Selector Strip */}
      <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-7 space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#1C3B2E] inline-flex items-center gap-1.5">
            <Route className="w-4 h-4" aria-hidden="true" />
            <span>{isHi ? 'रोड-ट्रिप और रेलवे रूट एक्सप्लोरर' : 'Road-Trip & Rail Corridor Explorer'}</span>
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
            {isHi ? 'अपने शहर से जवाई का सफर देखें' : 'Scenic Routes & Stopovers to Jawai'}
          </h2>
          <p className="text-sm text-[#4C524E]">
            {isHi
              ? 'अपना शुरुआती शहर या रेलवे स्टेशन चुनें और दूरी, समय व रास्ते के प्रमुख पड़ाव देखें।'
              : 'Pick your starting city or railway hub to preview distances, highway corridors, and worthwhile stops on the way to Jawai.'}
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {JAWAI_ROAD_TRIPS.map((route) => {
            const active = route.id === activeRoute.id;
            return (
              <button
                key={route.id}
                type="button"
                onClick={() => setSelectedId(route.id)}
                className={`h-10 px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#4C524E] hover:border-[#1C3B2E] hover:text-[#1A1D1B]'
                }`}
              >
                {isHi ? route.originHi : route.originEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Route Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Summary Card */}
        <div className="lg:col-span-5 rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-5">
          <div className="space-y-1">
            <p className="text-xs text-[#4C524E]">
              {isHi ? 'चयनित मार्ग' : 'Selected Corridor'}
            </p>
            <h3 className="font-serif text-2xl font-medium text-[#1A1D1B]">
              {isHi ? `${activeRoute.originHi} → जवाई बांध` : `${activeRoute.originEn} → Jawai Dam`}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-3.5">
              <p className="text-xs text-[#4C524E] inline-flex items-center gap-1">
                <Car className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                <span>{isHi ? 'अनुमानित दूरी' : 'Distance'}</span>
              </p>
              <p className="font-serif text-2xl font-medium text-[#1A1D1B] mt-1 tabular-nums">
                ~{activeRoute.distanceKm} km
              </p>
            </div>
            <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-3.5">
              <p className="text-xs text-[#4C524E] inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                <span>{isHi ? 'अनुमानित समय' : 'Typical Time'}</span>
              </p>
              <p className="font-serif text-2xl font-medium text-[#1A1D1B] mt-1">
                {isHi ? activeRoute.driveTimeHi : activeRoute.driveTimeEn}
              </p>
            </div>
          </div>

          <div className="space-y-2 text-sm text-[#4C524E]">
            <p className="font-mono text-xs text-[#1C3B2E] bg-[#E8EFEA]/60 rounded-lg px-3 py-2">
              {activeRoute.highway}
            </p>
            <p className="leading-relaxed">
              {isHi ? activeRoute.summaryHi : activeRoute.summaryEn}
            </p>
          </div>

          <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70 p-4 text-xs text-[#4C524E] leading-relaxed">
            <strong className="text-[#1A1D1B] block mb-1">
              {isHi ? 'स्थानीय यात्रा टिप:' : 'Local Route Tip:'}
            </strong>
            {isHi ? activeRoute.bestTipHi : activeRoute.bestTipEn}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/map?village=jawai-bandh')}
            className="w-full h-11 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            <span>{isHi ? 'जवाई लाइव मैप पर खोलें' : 'Open Jawai on Live Map'}</span>
          </button>
        </div>

        {/* Visual Step-by-Step Stopover Timeline */}
        <div className="lg:col-span-7 rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-5">
          <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
            {isHi ? 'रास्ते के प्रमुख पड़ाव (Stopovers)' : 'Step-by-Step Route & Stopovers'}
          </h3>

          <ol className="relative space-y-6 before:absolute before:left-[15px] before:top-3 before:bottom-3 before:w-px before:bg-[#DDD6C9]">
            {activeRoute.stops.map((stop, index) => {
              const isLast = index === activeRoute.stops.length - 1;
              return (
                <li key={stop.nameEn} className="relative pl-11">
                  <span
                    className={`absolute left-0 top-0.5 w-8 h-8 rounded-full border flex items-center justify-center text-xs font-mono font-semibold ${
                      isLast
                        ? 'bg-[#1C3B2E] border-[#1C3B2E] text-[#FDFCF9]'
                        : 'bg-[#FDFCF9] border-[#1C3B2E] text-[#1C3B2E]'
                    }`}
                  >
                    {isLast ? <MapPin className="w-4 h-4" /> : index + 1}
                  </span>

                  <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE]/60 p-4 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-serif text-lg font-medium text-[#1A1D1B]">
                        {isHi ? stop.nameHi : stop.nameEn}
                      </h4>
                      <span className="text-xs font-mono tabular-nums text-[#1C3B2E]">
                        {stop.kmFromStart === 0
                          ? isHi
                            ? 'शुरुआत'
                            : 'Start'
                          : `${stop.kmFromStart} km`}
                      </span>
                    </div>
                    <p className="text-sm text-[#4C524E] leading-relaxed">
                      {isHi ? stop.noteHi : stop.noteEn}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
