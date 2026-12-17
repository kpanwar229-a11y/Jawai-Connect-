import { useEffect, useMemo, useState } from 'react';
import { Award, Binoculars, Check, CheckCircle2, Circle, Clock, Download, MapPin, RotateCcw } from 'lucide-react';
import {
  JAWAI_WILDLIFE_SPECIES,
  type WildlifeCategory,
} from '../../data/exploreData';

const SPOTTED_STORAGE_KEY = 'jawai_connect_wildlife_spotted_v1';
const BINGO_STORAGE_KEY = 'jawai_connect_safari_bingo_v1';

const SAFARI_BINGO_MOMENTS = [
  { id: 'rabari-turban', en: 'Rabari Elder in Red Turban' },
  { id: 'dam-sunset', en: 'Golden Sunset Over Jawai Dam' },
  { id: 'devgiri-hill', en: 'Granite Hilltop Temple View' },
  { id: 'marwar-stars', en: 'Clear Starry Marwar Night Sky' },
] as const;

export function WildlifeSpotter() {
  const [category, setCategory] = useState<WildlifeCategory>('all');
  const [explorerName, setExplorerName] = useState('');
  const [certDownloaded, setCertDownloaded] = useState(false);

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

  const [bingoIds, setBingoIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(BINGO_STORAGE_KEY);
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

  useEffect(() => {
    try {
      localStorage.setItem(BINGO_STORAGE_KEY, JSON.stringify(bingoIds));
    } catch {
      // Ignore storage failures
    }
  }, [bingoIds]);

  const filteredSpecies = useMemo(() => {
    if (category === 'all') return JAWAI_WILDLIFE_SPECIES;
    return JAWAI_WILDLIFE_SPECIES.filter((s) => s.category === category);
  }, [category]);

  const toggleSpotted = (id: string) => {
    setSpottedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleBingo = (id: string) => {
    setBingoIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const totalChecklistCount = JAWAI_WILDLIFE_SPECIES.length + SAFARI_BINGO_MOMENTS.length;
  const totalCheckedCount = spottedIds.length + bingoIds.length;
  const progressPct = Math.round((totalCheckedCount / totalChecklistCount) * 100);

  const explorerRank =
    totalCheckedCount >= 12
      ? 'Master Jawai Naturalist'
      : totalCheckedCount >= 6
        ? 'Granite Hills Ranger'
        : 'Junior Jawai Tracker';

  const handleDownloadCertificate = () => {
    const name = explorerName.trim() || 'Jawai Explorer';
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#F7F4EE';
    ctx.fillRect(0, 0, 1200, 900);

    ctx.strokeStyle = '#1C3B2E';
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, 1128, 828);
    ctx.strokeStyle = '#D6A461';
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, 1088, 788);

    ctx.fillStyle = '#1C3B2E';
    ctx.fillRect(56, 56, 1088, 128);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#D6A461';
    ctx.font = '600 20px system-ui, -apple-system, sans-serif';
    ctx.fillText('JAWAI DAM & BERA LEOPARD HILLS · PALI, RAJASTHAN', 600, 104);

    ctx.fillStyle = '#FDFCF9';
    ctx.font = '700 44px Georgia, serif';
    ctx.fillText('JAWAI WILDLIFE EXPLORER CERTIFICATE', 600, 158);

    ctx.fillStyle = '#4C524E';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('This certifies that', 600, 265);

    ctx.fillStyle = '#1A1D1B';
    ctx.font = '700 58px Georgia, serif';
    ctx.fillText(name.slice(0, 32), 600, 342, 960);

    ctx.fillStyle = '#D6A461';
    ctx.fillRect(360, 366, 480, 3);

    ctx.fillStyle = '#4C524E';
    ctx.font = '400 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `has respectfully explored the granite hills & wetlands of Jawai and logged`,
      600,
      424,
      980
    );

    ctx.fillStyle = '#EFEAE0';
    ctx.fillRect(240, 464, 720, 116);
    ctx.strokeStyle = '#DDD6C9';
    ctx.lineWidth = 2;
    ctx.strokeRect(240, 464, 720, 116);

    ctx.fillStyle = '#1C3B2E';
    ctx.font = '700 44px monospace';
    ctx.fillText(`${totalCheckedCount} / ${totalChecklistCount} SAFARI CHECKLIST ITEMS`, 600, 522, 680);

    ctx.fillStyle = '#1A1D1B';
    ctx.font = '600 24px Georgia, serif';
    ctx.fillText(`Earned Rank: ${explorerRank}`, 600, 560, 680);

    const spottedNames = [
      ...JAWAI_WILDLIFE_SPECIES.filter((s) => spottedIds.includes(s.id)).map((s) => s.nameEn),
      ...SAFARI_BINGO_MOMENTS.filter((m) => bingoIds.includes(m.id)).map((m) => m.en),
    ].slice(0, 6);

    ctx.fillStyle = '#4C524E';
    ctx.font = '400 20px system-ui, -apple-system, sans-serif';
    if (spottedNames.length > 0) {
      const line1 = `Highlights: ${spottedNames.slice(0, 3).join(' · ')}`;
      const line2 = spottedNames.length > 3 ? spottedNames.slice(3, 6).join(' · ') : '';
      ctx.fillText(line1, 600, line2 ? 634 : 646, 980);
      if (line2) {
        ctx.fillText(line2, 600, 666, 980);
      }
    } else {
      ctx.fillText(
        'Committed to Peaceful Coexistence & Responsible Wildlife Tourism',
        600,
        646,
        980
      );
    }

    const todayStr = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    ctx.strokeStyle = '#DDD6C9';
    ctx.beginPath();
    ctx.moveTo(120, 742);
    ctx.lineTo(1080, 742);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1A1D1B';
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Date: ${todayStr}`, 120, 788);
    ctx.fillStyle = '#4C524E';
    ctx.font = '400 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('Jawai Dam · 25.0938° N, 73.1518° E', 120, 818);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1C3B2E';
    ctx.font = '700 26px Georgia, serif';
    ctx.fillText('JAWAI CONNECT', 1080, 788);
    ctx.fillStyle = '#4C524E';
    ctx.font = '400 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('jawaiconnect.vercel.app', 1080, 818);

    const safeSlug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'traveler';
    const link = document.createElement('a');
    link.download = `jawai-explorer-certificate-${safeSlug}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();

    setCertDownloaded(true);
    setTimeout(() => setCertDownloaded(false), 3000);
  };

  const tabs: { id: WildlifeCategory; labelEn: string }[] = [
    { id: 'all', labelEn: 'All Species' },
    { id: 'mammals_reptiles', labelEn: 'Mammals & Reptiles' },
    { id: 'migratory_birds', labelEn: 'Migratory Birds' },
    { id: 'resident_birds', labelEn: 'Resident Birds' },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#1C3B2E] inline-flex items-center gap-1.5">
              <Binoculars className="w-4 h-4" aria-hidden="true" />
              <span>Interactive Field Guide · Safari Bingo & Explorer Certificate</span>
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
              Jawai Wildlife Spotter & Safari Bingo
            </h2>
            <p className="text-sm text-[#4C524E] max-w-2xl">
              Tick off Jawai’s 12 wildlife species plus 4 iconic cultural safari moments—then enter your name (or your child’s) to download a free Jawai Wildlife Explorer Certificate PNG.
            </p>
          </div>

          <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] px-4 py-3 min-w-[220px] space-y-2 shrink-0">
            <div className="flex items-center justify-between text-xs font-semibold text-[#1A1D1B]">
              <span>{explorerRank}</span>
              <span className="font-mono tabular-nums text-[#1C3B2E]">
                {totalCheckedCount} / {totalChecklistCount}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#DDD6C9] overflow-hidden">
              <div
                className="h-full bg-[#1C3B2E] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            {totalCheckedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSpottedIds([]);
                  setBingoIds([]);
                }}
                className="text-[11px] text-[#4C524E] hover:text-[#1A1D1B] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Reset checklist</span>
              </button>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFEAE0] space-y-2.5">
          <p className="text-xs font-semibold text-[#1A1D1B]">
            Family Safari Bingo Bonus Moments (4 Iconic Sights)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {SAFARI_BINGO_MOMENTS.map((moment) => {
              const checked = bingoIds.includes(moment.id);
              return (
                <button
                  key={moment.id}
                  type="button"
                  onClick={() => toggleBingo(moment.id)}
                  className={`text-left px-3.5 py-2.5 rounded-lg border text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                    checked
                      ? 'border-[#1C3B2E] bg-[#E8EFEA] text-[#1C3B2E]'
                      : 'border-[#DDD6C9] bg-[#F7F4EE]/70 text-[#1A1D1B] hover:border-[#1C3B2E]'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-[#1C3B2E]" aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4 shrink-0 text-[#4C524E]" aria-hidden="true" />
                  )}
                  <span>{moment.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-[#1C3B2E]/30 bg-[#EFEAE0]/60 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Award className="w-5 h-5 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#1A1D1B]">
                Download Your Jawai Wildlife Explorer Certificate (PNG)
              </p>
              <p className="text-xs text-[#4C524E]">
                Enter your name or your child’s name to save a vintage 1200×900 certificate with your spotted tally.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
            <input
              type="text"
              value={explorerName}
              maxLength={32}
              onChange={(e) => setExplorerName(e.target.value)}
              placeholder="Traveler / Child Name…"
              aria-label="Explorer Name"
              className="h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] sm:w-52"
            />
            <button
              type="button"
              onClick={handleDownloadCertificate}
              className="h-10 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              {certDownloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              <span>{certDownloaded ? 'Certificate Saved' : 'Download Certificate PNG'}</span>
            </button>
          </div>
        </div>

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
                {tab.labelEn}
              </button>
            );
          })}
        </div>
      </div>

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
                      alt={species.nameEn}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-5 space-y-3">
                  <div>
                    <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                      {species.nameEn}
                    </h3>
                    <p className="text-xs italic text-[#4C524E]">{species.scientificName}</p>
                  </div>

                  <p className="text-sm text-[#4C524E] leading-relaxed">{species.factEn}</p>

                  <div className="space-y-1.5 pt-2 border-t border-[#DDD6C9]/80 text-xs text-[#4C524E]">
                    <p className="flex items-start gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <strong className="text-[#1A1D1B]">Best Window:</strong>{' '}
                        {species.bestSeasonEn} · {species.bestTimeEn}
                      </span>
                    </p>
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <strong className="text-[#1A1D1B]">Habitat:</strong> {species.habitatEn}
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
                      <span>Spotted in Jawai</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4" aria-hidden="true" />
                      <span>Mark as Spotted</span>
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
