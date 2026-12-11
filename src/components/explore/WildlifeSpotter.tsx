import { useEffect, useMemo, useState } from 'react';
import { Binoculars, CheckCircle2, Circle, Clock, MapPin, RotateCcw } from 'lucide-react';
import {
  JAWAI_WILDLIFE_SPECIES,
  type WildlifeCategory,
} from '../../data/exploreData';
import { useLanguage } from '../../context/LanguageContext';

const SPOTTED_STORAGE_KEY = 'jawai_connect_wildlife_spotted_v1';

export function WildlifeSpotter() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [category, setCategory] = useState<WildlifeCategory>('all');
  const [spottedIds, setSpottedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(SPOTTED_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // Ignore storage failures
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(SPOTTED_STORAGE_KEY, JSON.stringify(spottedIds));
    } catch {
      // Ignore storage failures
    }
  }, [spottedIds]);

  const filteredSpecies = useMemo(() => {
    if (category === 'all') return JAWAI_WILDLIFE_SPECIES;
    return JAWAI_WILDLIFE_SPECIES.filter((s) => s.category === category);
  }, [category]);

  const toggleSpotted = (id: string) => {
    setSpottedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const progressPct = Math.round((spottedIds.length / JAWAI_WILDLIFE_SPECIES.length) * 100);

  const tabs: { id: WildlifeCategory; labelEn: string; labelHi: string }[] = [
    { id: 'all', labelEn: 'All Species', labelHi: 'सभी प्रजातियां' },
    { id: 'mammals_reptiles', labelEn: 'Mammals & Reptiles', labelHi: 'स्तनधारी व सरीसृप' },
    { id: 'migratory_birds', labelEn: 'Migratory Birds', labelHi: 'प्रवासी पक्षी' },
    { id: 'resident_birds', labelEn: 'Resident Birds', labelHi: 'स्थानीय पक्षी' },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Saved Progress Bar */}
      <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#1C3B2E] inline-flex items-center gap-1.5">
              <Binoculars className="w-4 h-4" aria-hidden="true" />
              <span>{isHi ? 'इंटरैक्टिव फील्ड गाइड व चेकलिस्ट' : 'Interactive Field Guide & Checklist'}</span>
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
              {isHi ? 'जवाई वाइल्डलाइफ और बर्ड स्पॉटर' : 'Jawai Wildlife & Bird Spotter'}
            </h2>
            <p className="text-sm text-[#4C524E] max-w-2xl">
              {isHi
                ? 'जवाई के 12 प्रमुख वन्यजीवों और पक्षियों के बारे में जानें। जिन्हें आपने देखा है उन पर "Spotted ✓" टिक करें — आपकी सूची आपके फोन में सेव रहेगी।'
                : 'Explore 12 authentic wildlife and bird species of the Jawai ecosystem. Tap "Mark Spotted" on sightings—your checklist stays saved on your device.'}
            </p>
          </div>

          <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] px-4 py-3 min-w-[210px] space-y-2 shrink-0">
            <div className="flex items-center justify-between text-xs font-semibold text-[#1A1D1B]">
              <span>{isHi ? 'आपकी स्पॉटिंग प्रगति' : 'Your Sighting Log'}</span>
              <span className="font-mono tabular-nums text-[#1C3B2E]">
                {spottedIds.length} / {JAWAI_WILDLIFE_SPECIES.length}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#DDD6C9] overflow-hidden">
              <div
                className="h-full bg-[#1C3B2E] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            {spottedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSpottedIds([])}
                className="text-[11px] text-[#4C524E] hover:text-[#1A1D1B] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>{isHi ? 'रीसेट करें' : 'Reset checklist'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Row */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`h-10 px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#4C524E] hover:border-[#1C3B2E] hover:text-[#1A1D1B]'
                }`}
              >
                {isHi ? tab.labelHi : tab.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Species Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredSpecies.map((species) => {
          const isSpotted = spottedIds.includes(species.id);
          return (
            <article
              key={species.id}
              className={`rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${
                isSpotted
                  ? 'border-[#1C3B2E] bg-[#E8EFEA]/35'
                  : 'border-[#DDD6C9] bg-[#FDFCF9]'
              }`}
            >
              <div>
                {species.image && (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFEAE0] border-b border-[#DDD6C9]">
                    <img
                      src={species.image}
                      alt={isHi ? species.nameHi : species.nameEn}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-5 space-y-3">
                  <div>
                    <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                      {isHi ? species.nameHi : species.nameEn}
                    </h3>
                    <p className="text-xs italic text-[#4C524E]">{species.scientificName}</p>
                  </div>

                  <p className="text-sm text-[#4C524E] leading-relaxed">
                    {isHi ? species.factHi : species.factEn}
                  </p>

                  <div className="space-y-1.5 pt-2 border-t border-[#DDD6C9]/80 text-xs text-[#4C524E]">
                    <p className="flex items-start gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <strong className="text-[#1A1D1B]">
                          {isHi ? 'समय / मौसम:' : 'Best Window:'}
                        </strong>{' '}
                        {isHi ? species.bestSeasonHi : species.bestSeasonEn} ·{' '}
                        {isHi ? species.bestTimeHi : species.bestTimeEn}
                      </span>
                    </p>
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <strong className="text-[#1A1D1B]">
                          {isHi ? 'आवास:' : 'Habitat:'}
                        </strong>{' '}
                        {isHi ? species.habitatHi : species.habitatEn}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5">
                <button
                  type="button"
                  onClick={() => toggleSpotted(species.id)}
                  className={`w-full h-11 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    isSpotted
                      ? 'bg-[#1C3B2E] text-[#FDFCF9] hover:bg-[#274E3E]'
                      : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] hover:border-[#1C3B2E]'
                  }`}
                >
                  {isSpotted ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>{isHi ? 'देखा गया (Spotted)' : 'Spotted in Jawai'}</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4" aria-hidden="true" />
                      <span>{isHi ? 'देखा गया मार्क करें' : 'Mark as Spotted'}</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
