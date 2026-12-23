import { useMemo, useState } from 'react';
import { Calculator, Check, Copy, Info, Share2 } from 'lucide-react';

type StayTier = 'budget' | 'mid' | 'luxury';
type TravelMode = 'airport_taxi' | 'train' | 'self_drive';
type CurrencyCode = 'USD' | 'GBP' | 'CAD' | 'AUD' | 'EUR' | 'INR';

interface BudgetEstimatorProps {
  onOpenHelp?: () => void;
}

const CURRENCIES: Record<
  CurrencyCode,
  { symbol: string; perInr: number; label: string }
> = {
  USD: { symbol: '$', perInr: 1 / 84, label: '🇺🇸 USD ($)' },
  GBP: { symbol: '£', perInr: 1 / 106, label: '🇬🇧 GBP (£)' },
  CAD: { symbol: 'C$', perInr: 1 / 61, label: '🇨🇦 CAD (C$)' },
  AUD: { symbol: 'A$', perInr: 1 / 55, label: '🇦🇺 AUD (A$)' },
  EUR: { symbol: '€', perInr: 1 / 91, label: '🇪🇺 EUR (€)' },
  INR: { symbol: '₹', perInr: 1, label: '🇮🇳 INR (₹)' },
};

const STAY_RATES_PER_ROOM_NIGHT: Record<
  StayTier,
  { min: number; max: number; label: string; note: string }
> = {
  budget: {
    min: 1800,
    max: 3500,
    label: 'Guesthouse / Homestay',
    note: 'Clean local homestays & town hotels near Jawai Bandh or Sumerpur',
  },
  mid: {
    min: 5500,
    max: 11000,
    label: 'Boutique Safari Lodge',
    note: 'Countryside resorts & granite-view lodges around Bera, Sena & Perwa',
  },
  luxury: {
    min: 16000,
    max: 34000,
    label: 'Luxury Tented Camp',
    note: 'Private canvas suites & heritage estates (often meal-inclusive)',
  },
};

const SAFARI_PER_JEEP = { min: 3500, max: 5000 }; // Typical private 4x4 Gypsy (up to 6 guests)

const TRAVEL_COSTS: Record<
  TravelMode,
  { min: number; max: number; perPerson?: boolean; label: string }
> = {
  airport_taxi: {
    min: 6500,
    max: 11500,
    perPerson: false,
    label: 'Private Car Transfer (Udaipur / Jodhpur Airport)',
  },
  train: {
    min: 1200,
    max: 2600,
    perPerson: true,
    label: 'AC Express Train (Falna / JWB) + Private Pickup',
  },
  self_drive: {
    min: 3200,
    max: 6500,
    perPerson: false,
    label: 'Chauffeured Rajasthan Circuit (Fuel & Tolls)',
  },
};

function formatCurrency(amountInr: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency];
  const converted = amountInr * cfg.perInr;
  const rounded =
    currency === 'INR'
      ? Math.round(converted / 100) * 100
      : converted >= 100
        ? Math.round(converted / 5) * 5
        : Math.max(1, Math.round(converted));
  return `${cfg.symbol}${rounded.toLocaleString('en-US')}`;
}

export function BudgetEstimator({ onOpenHelp }: BudgetEstimatorProps) {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [travelers, setTravelers] = useState(2);
  const [nights, setNights] = useState(3);
  const [stayTier, setStayTier] = useState<StayTier>('mid');
  const [safariDrives, setSafariDrives] = useState(3);
  const [travelMode, setTravelMode] = useState<TravelMode>('airport_taxi');
  const [copied, setCopied] = useState(false);

  const fmt = (val: number) => formatCurrency(val, currency);

  const estimate = useMemo(() => {
    const rooms = Math.max(1, Math.ceil(travelers / 2));
    const jeeps = Math.max(1, Math.ceil(travelers / 6));

    const stayCfg = STAY_RATES_PER_ROOM_NIGHT[stayTier];
    const stayMin = rooms * nights * stayCfg.min;
    const stayMax = rooms * nights * stayCfg.max;

    const safariMin = safariDrives * jeeps * SAFARI_PER_JEEP.min;
    const safariMax = safariDrives * jeeps * SAFARI_PER_JEEP.max;

    const foodPerPersonDay =
      stayTier === 'luxury'
        ? { min: 400, max: 900 }
        : stayTier === 'mid'
          ? { min: 900, max: 1600 }
          : { min: 550, max: 1000 };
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

  const summaryText = `Jawai Rajasthan Safari Budget Estimate (${currency} · JAWAI CONNECT)\n• Travelers: ${travelers} | Nights: ${nights} (${estimate.rooms} room${estimate.rooms > 1 ? 's' : ''})\n• Stay: ${STAY_RATES_PER_ROOM_NIGHT[stayTier].label} (${fmt(estimate.stayMin)} – ${fmt(estimate.stayMax)})\n• Private 4×4 Safari (${safariDrives} drive${safariDrives === 1 ? '' : 's'}): ${fmt(estimate.safariMin)} – ${fmt(estimate.safariMax)}\n• Meals & Refreshments: ${fmt(estimate.foodMin)} – ${fmt(estimate.foodMax)}\n• Airport / Local Transfers: ${fmt(estimate.travelMin)} – ${fmt(estimate.travelMax)}\n• Estimated Total: ${fmt(estimate.totalMin)} – ${fmt(estimate.totalMax)} (~${fmt(estimate.perPersonMin)} – ${fmt(estimate.perPersonMax)} per person)\nhttps://jawaiconnect.vercel.app/explore?tab=budget`;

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
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
                <Calculator className="w-4 h-4" aria-hidden="true" />
                <span>International Jawai Trip Cost Planner</span>
              </div>
              <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
                Estimate Your Jawai Safari Budget
              </h2>
            </div>

            {/* Currency Switcher for USA, UK, Canada, Australia, Europe & Local */}
            <div className="space-y-1">
              <label
                htmlFor="budget-currency"
                className="block text-[11px] font-semibold text-[#4C524E] uppercase tracking-wider"
              >
                Display Currency
              </label>
              <select
                id="budget-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs font-semibold text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] cursor-pointer"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCIES[code].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Travelers & Nights Sliders/Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#1A1D1B]">
                <label htmlFor="budget-travelers">Number of Travelers</label>
                <span className="font-mono text-sm text-[#1C3B2E] tabular-nums">
                  {travelers} {travelers === 1 ? 'guest' : 'guests'}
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
              <p className="text-xs font-semibold text-[#1A1D1B]">Nights in Jawai</p>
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
            <p className="text-xs font-semibold text-[#1A1D1B]">Accommodation Style</p>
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
                    <p className="text-sm font-semibold">{cfg.label}</p>
                    <p className="text-[11px] text-[#4C524E] mt-1 leading-snug">{cfg.note}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Safari Drives */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#1A1D1B]">
              Leopard Safari Drives (Private 4×4 Open Jeep)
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
            <p className="text-xs font-semibold text-[#1A1D1B]">Arrival &amp; Transfer Mode</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(['airport_taxi', 'train', 'self_drive'] as TravelMode[]).map((mode) => {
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
                    {cfg.label}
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
              Estimated Group Budget ({currency}) · {travelers}{' '}
              {travelers === 1 ? 'guest' : 'guests'} · {nights}N
            </p>
            <p className="font-serif text-3xl sm:text-4xl font-medium mt-1.5 tabular-nums">
              {fmt(estimate.totalMin)} – {fmt(estimate.totalMax)}
            </p>
            <p className="text-xs text-[#E5E0D5] mt-1 tabular-nums">
              Approx. per person:{' '}
              <strong className="text-[#FDFCF9]">
                {fmt(estimate.perPersonMin)} – {fmt(estimate.perPersonMax)}
              </strong>
            </p>
          </div>

          <dl className="divide-y divide-[#FDFCF9]/15 text-sm">
            <div className="py-2.5 flex items-center justify-between gap-2">
              <dt className="text-[#E5E0D5]">
                Stay ({estimate.rooms} room{estimate.rooms > 1 ? 's' : ''} × {nights}N)
              </dt>
              <dd className="font-mono text-xs sm:text-sm tabular-nums text-right">
                {fmt(estimate.stayMin)} – {fmt(estimate.stayMax)}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <dt className="text-[#E5E0D5]">
                Safari ({safariDrives} drive{safariDrives === 1 ? '' : 's'} · {estimate.jeeps}{' '}
                {estimate.jeeps === 1 ? 'jeep' : 'jeeps'})
              </dt>
              <dd className="font-mono text-xs sm:text-sm tabular-nums text-right">
                {safariDrives === 0
                  ? `${CURRENCIES[currency].symbol}0`
                  : `${fmt(estimate.safariMin)} – ${fmt(estimate.safariMax)}`}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <dt className="text-[#E5E0D5]">Meals &amp; Refreshments</dt>
              <dd className="font-mono text-xs sm:text-sm tabular-nums text-right">
                {fmt(estimate.foodMin)} – {fmt(estimate.foodMax)}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <dt className="text-[#E5E0D5]">Airport / Ground Transfers</dt>
              <dd className="font-mono text-xs sm:text-sm tabular-nums text-right">
                {fmt(estimate.travelMin)} – {fmt(estimate.travelMax)}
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
              <span>Share Estimate</span>
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="h-11 px-4 rounded-lg border border-[#FDFCF9]/30 text-[#FDFCF9] text-xs font-medium hover:bg-[#FDFCF9]/10 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#D6A461]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy</span>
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
              Need Help Choosing the Right Safari Zone? Ask Free
            </button>
          )}

          <p className="text-[11px] text-[#C7C2B8] leading-relaxed flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D6A461]" aria-hidden="true" />
            <span>
              Indicative planning estimate only (converted from typical local tariffs; international flights not included). Always confirm exact seasonal rates directly with camps and local safari operators.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
