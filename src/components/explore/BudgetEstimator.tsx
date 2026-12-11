import { useMemo, useState } from 'react';
import { Calculator, Check, Copy, Info, Share2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

type StayTier = 'budget' | 'mid' | 'luxury';
type TravelMode = 'train' | 'self_drive' | 'airport_taxi';

interface BudgetEstimatorProps {
  onOpenHelp?: () => void;
}

const STAY_RATES_PER_ROOM_NIGHT: Record<StayTier, { min: number; max: number; labelEn: string; labelHi: string; noteEn: string; noteHi: string }> = {
  budget: {
    min: 1800,
    max: 3500,
    labelEn: 'Budget Hotel / Homestay',
    labelHi: 'बजट होटल / होमस्टे',
    noteEn: 'Sumerpur, Falna & local village guesthouses',
    noteHi: 'सुमेरपुर, फालना व स्थानीय गेस्ट हाउस',
  },
  mid: {
    min: 5500,
    max: 11000,
    labelEn: 'Mid-Range Resort / Lodge',
    labelHi: 'मिड-रेंज रिसॉर्ट / लॉज',
    noteEn: 'Countryside resorts & boutique lodges near Bera / Jawai Bandh',
    noteHi: 'बेरा और जवाई बांध के पास ग्रामीण रिसॉर्ट व लॉज',
  },
  luxury: {
    min: 16000,
    max: 34000,
    labelEn: 'Luxury Leopard Camp',
    labelHi: 'लक्ज़री लेपर्ड कैंप',
    noteEn: 'Private tented camps & heritage estates (often meal-inclusive)',
    noteHi: 'प्राइवेट टेंटेड कैंप व हेरिटेज एस्टेट (अक्सर भोजन सहित)',
  },
};

const SAFARI_PER_JEEP = { min: 3500, max: 5000 }; // Typical private 4x4 gypsy (up to 6 guests)

const TRAVEL_COSTS: Record<TravelMode, { min: number; max: number; perPerson?: boolean; labelEn: string; labelHi: string }> = {
  train: {
    min: 1200,
    max: 2600,
    perPerson: true,
    labelEn: 'Train (to Falna/JWB) + Station Cab',
    labelHi: 'ट्रेन (फालना/जवाई बांध) + लोकल टैक्सी',
  },
  self_drive: {
    min: 3200,
    max: 6500,
    perPerson: false,
    labelEn: 'Self-Drive Car (Fuel & Tolls)',
    labelHi: 'अपनी कार (पेट्रोल/डीज़ल व टोल)',
  },
  airport_taxi: {
    min: 6500,
    max: 11500,
    perPerson: false,
    labelEn: 'Round-Trip Taxi (Udaipur / Jodhpur)',
    labelHi: 'राउंड-ट्रिप टैक्सी (उदयपुर / जोधपुर)',
  },
};

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function BudgetEstimator({ onOpenHelp }: BudgetEstimatorProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [travelers, setTravelers] = useState(2);
  const [nights, setNights] = useState(2);
  const [stayTier, setStayTier] = useState<StayTier>('mid');
  const [safariDrives, setSafariDrives] = useState(2);
  const [travelMode, setTravelMode] = useState<TravelMode>('train');
  const [copied, setCopied] = useState(false);

  const estimate = useMemo(() => {
    const rooms = Math.max(1, Math.ceil(travelers / 2));
    const jeeps = Math.max(1, Math.ceil(travelers / 6));

    const stayCfg = STAY_RATES_PER_ROOM_NIGHT[stayTier];
    const stayMin = rooms * nights * stayCfg.min;
    const stayMax = rooms * nights * stayCfg.max;

    const safariMin = safariDrives * jeeps * SAFARI_PER_JEEP.min;
    const safariMax = safariDrives * jeeps * SAFARI_PER_JEEP.max;

    // Meals: luxury camps often include meals, so keep extra dining modest
    const foodPerPersonDay =
      stayTier === 'luxury' ? { min: 400, max: 900 } : stayTier === 'mid' ? { min: 900, max: 1600 } : { min: 550, max: 1000 };
    const foodDays = nights + 1;
    const foodMin = travelers * foodDays * foodPerPersonDay.min;
    const foodMax = travelers * foodDays * foodPerPersonDay.max;

    const travelCfg = TRAVEL_COSTS[travelMode];
    const travelMin = travelCfg.perPerson
      ? travelers * travelCfg.min + 1200
      : travelCfg.min;
    const travelMax = travelCfg.perPerson
      ? travelers * travelCfg.max + 2200
      : travelCfg.max;

    const totalMin = stayMin + safariMin + foodMin + travelMin;
    const totalMax = stayMax + safariMax + foodMax + travelMax;

    return {
      rooms,
      jeeps,
      stayMin,
      stayMax,
      safariMin,
      safariMax,
      foodMin,
      foodMax,
      travelMin,
      travelMax,
      totalMin,
      totalMax,
      perPersonMin: Math.round(totalMin / travelers),
      perPersonMax: Math.round(totalMax / travelers),
    };
  }, [travelers, nights, stayTier, safariDrives, travelMode]);

  const summaryText = isHi
    ? `जवाई ट्रिप बजट अनुमान (JAWAI CONNECT)\n• यात्री: ${travelers} | रातें: ${nights} (${estimate.rooms} कमरे)\n• स्टे: ${STAY_RATES_PER_ROOM_NIGHT[stayTier].labelHi} (${formatInr(estimate.stayMin)} – ${formatInr(estimate.stayMax)})\n• सफारी (${safariDrives} ड्राइव): ${formatInr(estimate.safariMin)} – ${formatInr(estimate.safariMax)}\n• भोजन व चाय: ${formatInr(estimate.foodMin)} – ${formatInr(estimate.foodMax)}\n• यात्रा: ${formatInr(estimate.travelMin)} – ${formatInr(estimate.travelMax)}\n• कुल अनुमान: ${formatInr(estimate.totalMin)} – ${formatInr(estimate.totalMax)} (प्रति व्यक्ति ~${formatInr(estimate.perPersonMin)} – ${formatInr(estimate.perPersonMax)})\nhttps://jawaiconnect.vercel.app/explore?tab=budget`
    : `Jawai Trip Budget Estimate (JAWAI CONNECT)\n• Travelers: ${travelers} | Nights: ${nights} (${estimate.rooms} room${estimate.rooms > 1 ? 's' : ''})\n• Stay: ${STAY_RATES_PER_ROOM_NIGHT[stayTier].labelEn} (${formatInr(estimate.stayMin)} – ${formatInr(estimate.stayMax)})\n• Safari (${safariDrives} drive${safariDrives === 1 ? '' : 's'}): ${formatInr(estimate.safariMin)} – ${formatInr(estimate.safariMax)}\n• Food & Chai: ${formatInr(estimate.foodMin)} – ${formatInr(estimate.foodMax)}\n• Transport: ${formatInr(estimate.travelMin)} – ${formatInr(estimate.travelMax)}\n• Estimated Total: ${formatInr(estimate.totalMin)} – ${formatInr(estimate.totalMax)} (~${formatInr(estimate.perPersonMin)} – ${formatInr(estimate.perPersonMax)} per person)\nhttps://jawaiconnect.vercel.app/explore?tab=budget`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Controls */}
        <div className="lg:col-span-7 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 space-y-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
              <Calculator className="w-4 h-4" aria-hidden="true" />
              <span>{isHi ? 'जवाई ट्रिप खर्च कैलकुलेटर' : 'Jawai Trip Cost Planner'}</span>
            </div>
            <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
              {isHi ? 'अपनी जवाई यात्रा का अनुमानित बजट जानें' : 'Estimate Your Jawai Trip Budget'}
            </h2>
          </div>

          {/* Travelers & Nights Sliders/Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#1A1D1B]">
                <label htmlFor="budget-travelers">
                  {isHi ? 'यात्रियों की संख्या' : 'Number of Travelers'}
                </label>
                <span className="font-mono text-sm text-[#1C3B2E] tabular-nums">
                  {travelers} {isHi ? 'लोग' : travelers === 1 ? 'person' : 'people'}
                </span>
              </div>
              <input
                id="budget-travelers"
                type="range"
                min={1}
                max={8}
                value={travelers}
                onChange={(e) => setTravelers(Number(e.target.value))}
                className="w-full accent-[#1C3B2E] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#4C524E] tabular-nums">
                <span>1</span>
                <span>2</span>
                <span>4</span>
                <span>6</span>
                <span>8</span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#1A1D1B]">
                {isHi ? 'कितनी रातें रुकेंगे?' : 'Nights in Jawai'}
              </p>
              <div className="grid grid-cols-4 gap-2" role="group" aria-label="Nights">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNights(n)}
                    className={`h-11 rounded-lg text-sm font-medium tabular-nums transition-colors cursor-pointer ${
                      nights === n
                        ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                        : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] hover:border-[#1C3B2E]'
                    }`}
                  >
                    {n}N
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Stay Tier */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[#1A1D1B]">
              {isHi ? 'ठहरने की श्रेणी चुनें' : 'Accommodation Style'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(['budget', 'mid', 'luxury'] as StayTier[]).map((tier) => {
                const cfg = STAY_RATES_PER_ROOM_NIGHT[tier];
                const active = stayTier === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setStayTier(tier)}
                    className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1C3B2E] bg-[#E8EFEA] text-[#1C3B2E]'
                        : 'border-[#DDD6C9] bg-[#F7F4EE]/60 text-[#1A1D1B] hover:border-[#1C3B2E]/60'
                    }`}
                  >
                    <p className="text-sm font-semibold">
                      {isHi ? cfg.labelHi : cfg.labelEn}
                    </p>
                    <p className="text-[11px] text-[#4C524E] mt-1 leading-snug">
                      {isHi ? cfg.noteHi : cfg.noteEn}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Safari Drives */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#1A1D1B]">
              {isHi ? 'लेपर्ड सफारी ड्राइव (प्राइवेट 4×4 जीप)' : 'Leopard Safari Drives (Private 4×4 Gypsy)'}
            </p>
            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4].map((drives) => (
                <button
                  key={drives}
                  type="button"
                  onClick={() => setSafariDrives(drives)}
                  className={`h-11 rounded-lg text-sm font-medium tabular-nums transition-colors cursor-pointer ${
                    safariDrives === drives
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] hover:border-[#1C3B2E]'
                  }`}
                >
                  {drives}
                </button>
              ))}
            </div>
          </div>

          {/* Travel Mode */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#1A1D1B]">
              {isHi ? 'जवाई कैसे पहुंचेंगे?' : 'Travel Mode'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(['train', 'self_drive', 'airport_taxi'] as TravelMode[]).map((mode) => {
                const cfg = TRAVEL_COSTS[mode];
                const active = travelMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTravelMode(mode)}
                    className={`text-left px-3.5 py-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1C3B2E] bg-[#1C3B2E] text-[#FDFCF9]'
                        : 'border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] hover:border-[#1C3B2E]'
                    }`}
                  >
                    {isHi ? cfg.labelHi : cfg.labelEn}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Live Breakdown Card */}
        <div className="lg:col-span-5 rounded-xl border border-[#1C3B2E] bg-[#1C3B2E] text-[#FDFCF9] p-6 space-y-5">
          <div>
            <p className="text-xs font-medium text-[#D6A461]">
              {isHi ? 'अनुमानित कुल बजट' : 'Estimated Group Budget'} · {travelers}{' '}
              {isHi ? 'लोग' : travelers === 1 ? 'person' : 'people'} · {nights}N
            </p>
            <p className="font-serif text-3xl sm:text-4xl font-medium mt-1.5 tabular-nums">
              {formatInr(estimate.totalMin)} – {formatInr(estimate.totalMax)}
            </p>
            <p className="text-xs text-[#E5E0D5] mt-1 tabular-nums">
              {isHi ? 'प्रति व्यक्ति लगभग:' : 'Approx. per person:'}{' '}
              <strong className="text-[#FDFCF9]">
                {formatInr(estimate.perPersonMin)} – {formatInr(estimate.perPersonMax)}
              </strong>
            </p>
          </div>

          <dl className="divide-y divide-[#FDFCF9]/15 text-sm">
            <div className="py-2.5 flex items-center justify-between gap-2">
              <dt className="text-[#E5E0D5]">
                {isHi
                  ? `ठहरना (${estimate.rooms} कमरा × ${nights} रात)`
                  : `Stay (${estimate.rooms} room${estimate.rooms > 1 ? 's' : ''} × ${nights}N)`}
              </dt>
              <dd className="font-mono text-xs sm:text-sm tabular-nums text-right">
                {formatInr(estimate.stayMin)} – {formatInr(estimate.stayMax)}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <dt className="text-[#E5E0D5]">
                {isHi
                  ? `सफारी (${safariDrives} ड्राइव · ${estimate.jeeps} जीप)`
                  : `Safari (${safariDrives} drive${safariDrives === 1 ? '' : 's'} · ${estimate.jeeps} jeep)`}
              </dt>
              <dd className="font-mono text-xs sm:text-sm tabular-nums text-right">
                {safariDrives === 0
                  ? '₹0'
                  : `${formatInr(estimate.safariMin)} – ${formatInr(estimate.safariMax)}`}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <dt className="text-[#E5E0D5]">{isHi ? 'भोजन व चाय' : 'Meals & Tea'}</dt>
              <dd className="font-mono text-xs sm:text-sm tabular-nums text-right">
                {formatInr(estimate.foodMin)} – {formatInr(estimate.foodMax)}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <dt className="text-[#E5E0D5]">{isHi ? 'यात्रा व लोकल कैब' : 'Transport & Cab'}</dt>
              <dd className="font-mono text-xs sm:text-sm tabular-nums text-right">
                {formatInr(estimate.travelMin)} – {formatInr(estimate.travelMax)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(summaryText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 h-11 px-4 rounded-lg bg-[#FDFCF9] text-[#1C3B2E] text-xs font-semibold hover:bg-[#EFEAE0] inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>{isHi ? 'WhatsApp पर शेयर करें' : 'Share on WhatsApp'}</span>
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="h-11 px-4 rounded-lg border border-[#FDFCF9]/30 text-[#FDFCF9] text-xs font-medium hover:bg-[#FDFCF9]/10 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#D6A461]" aria-hidden="true" />
                  <span>{isHi ? 'कॉपी हुआ' : 'Copied'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>{isHi ? 'कॉपी करें' : 'Copy'}</span>
                </>
              )}
            </button>
          </div>

          {onOpenHelp && (
            <button
              type="button"
              onClick={onOpenHelp}
              className="w-full h-11 rounded-lg border border-[#D6A461]/60 bg-[#D6A461]/15 text-[#FDFCF9] text-xs font-semibold hover:bg-[#D6A461]/25 transition-colors cursor-pointer"
            >
              {isHi
                ? 'अपने बजट में सही एरिया चुनने के लिए फ्री सहायता पाएं'
                : 'Need Help Picking the Right Area for Your Budget? Ask Free'}
            </button>
          )}

          <p className="text-[11px] text-[#C7C2B8] leading-relaxed flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D6A461]" aria-hidden="true" />
            <span>
              {isHi
                ? 'यह केवल यात्रा प्लानिंग के लिए एक अनुमानित रेंज है। सटीक किराया मौसम और तारीख के अनुसार सीधे होटल/ऑपरेटर से जांचें।'
                : 'Indicative planning range only—seasonal rates vary on weekends and holidays. Confirm exact tariffs directly with stays and local safari operators.'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
