import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Plane,
  Printer,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { COUNTRY_GUIDES, type CountryGuideSlug } from '../../data/countryGuides';

type TripDays = 2 | 3 | 4 | 5;
type StayTier = 'luxury' | 'boutique' | 'independent';
type SeasonChoice = 'winter' | 'summer' | 'monsoon';
type InterestTag = 'leopards' | 'birds' | 'photography' | 'culture' | 'heritage';

interface ItineraryDay {
  day: number;
  title: string;
  morning: string;
  midday: string;
  evening: string;
}

const CURRENCY_OPTIONS: {
  id: CountryGuideSlug | 'from-europe';
  label: string;
  code: string;
  symbol: string;
  rateFromUsd: number;
  airportNote: string;
  visaNote: string;
}[] = [
  {
    id: 'from-usa',
    label: '🇺🇸 USA (USD $)',
    code: 'USD',
    symbol: '$',
    rateFromUsd: 1,
    airportNote: 'Fly JFK / EWR / SFO / ORD → Delhi (DEL) or Mumbai (BOM) → Udaipur (UDR) or Jodhpur (JDH)',
    visaNote: 'Indian e-Tourist Visa (apply online 7–14 days prior at indianvisaonline.gov.in)',
  },
  {
    id: 'from-uk',
    label: '🇬🇧 UK (GBP £)',
    code: 'GBP',
    symbol: '£',
    rateFromUsd: 0.79,
    airportNote: 'Fly London (LHR) / Manchester → DEL or BOM → Udaipur (UDR) or Jodhpur (JDH)',
    visaNote: 'Indian e-Tourist Visa for British citizens (typically 2–4 working days)',
  },
  {
    id: 'from-canada',
    label: '🇨🇦 Canada (CAD C$)',
    code: 'CAD',
    symbol: 'C$',
    rateFromUsd: 1.38,
    airportNote: 'Fly Toronto (YYZ) / Vancouver (YVR) → DEL → Udaipur (UDR) or Jodhpur (JDH)',
    visaNote: 'Indian e-Tourist Visa / check current official consular portal rules before booking',
  },
  {
    id: 'from-australia',
    label: '🇦🇺 Australia (AUD A$)',
    code: 'AUD',
    symbol: 'A$',
    rateFromUsd: 1.54,
    airportNote: 'Fly SYD / MEL / PER via Singapore/KL/Bangkok → DEL/BOM → UDR or JDH',
    visaNote: 'Indian e-Tourist Visa (30-day, 1-year, or 5-year multiple entry)',
  },
  {
    id: 'from-europe',
    label: '🇪🇺 Europe (EUR €)',
    code: 'EUR',
    symbol: '€',
    rateFromUsd: 0.92,
    airportNote: 'Fly FRA / CDG / AMS / ZRH → DEL or BOM → Udaipur (UDR) or Jodhpur (JDH)',
    visaNote: 'Indian e-Tourist Visa (print ETA copy before boarding departure flight)',
  },
];

const NIGHTLY_USD: Record<StayTier, [number, number]> = {
  luxury: [720, 1280],
  boutique: [185, 360],
  independent: [75, 145],
};

const INTEREST_OPTIONS: { id: InterestTag; label: string }[] = [
  { id: 'leopards', label: 'Leopard Safaris' },
  { id: 'birds', label: 'Flamingos & Dam' },
  { id: 'photography', label: 'Wildlife Photography' },
  { id: 'culture', label: 'Rabari Heritage' },
  { id: 'heritage', label: 'Ranakpur & Forts' },
];

const SEASON_META: Record<SeasonChoice, { label: string; temp: string; slotMorning: string; slotEvening: string; note: string }> = {
  winter: {
    label: 'Oct – Mar (Peak Season)',
    temp: '46°F – 80°F (8°C – 27°C)',
    slotMorning: '6:00 – 9:00 AM',
    slotEvening: '3:45 – 6:30 PM',
    note: 'Crisp blue-hour mornings, flamingos & demoiselle cranes at Jawai Dam, ideal photography light.',
  },
  summer: {
    label: 'Apr – Jun (Warm Season)',
    temp: '72°F – 102°F (22°C – 39°C)',
    slotMorning: '5:30 – 8:30 AM',
    slotEvening: '4:45 – 7:15 PM',
    note: 'Fewer crowds and high leopard visibility near waterholes; rest comfortably indoors midday.',
  },
  monsoon: {
    label: 'Jul – Sep (Green Monsoon)',
    temp: '75°F – 93°F (24°C – 34°C)',
    slotMorning: '6:00 – 8:45 AM',
    slotEvening: '4:15 – 6:45 PM',
    note: 'Unlike Ranthambore (closed Jul–Sep), Jawai stays open year-round with lush emerald granite hills.',
  },
};

function fmtMoney(usd: number, rate: number, symbol: string): string {
  const val = Math.round((usd * rate) / 10) * 10;
  return `${symbol}${val.toLocaleString('en-US')}`;
}

export function CustomItineraryBuilder({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [originId, setOriginId] = useState<CountryGuideSlug | 'from-europe'>('from-usa');
  const [days, setDays] = useState<TripDays>(3);
  const [tier, setTier] = useState<StayTier>('boutique');
  const [season, setSeason] = useState<SeasonChoice>('winter');
  const [interests, setInterests] = useState<InterestTag[]>(['leopards', 'birds', 'heritage']);
  const [copied, setCopied] = useState(false);

  const origin = CURRENCY_OPTIONS.find((c) => c.id === originId) ?? CURRENCY_OPTIONS[0];
  const countryGuide = COUNTRY_GUIDES.find((c) => c.slug === originId);
  const seasonInfo = SEASON_META[season];

  const toggleInterest = (tag: InterestTag) => {
    setInterests((prev) =>
      prev.includes(tag)
        ? prev.length > 1
          ? prev.filter((t) => t !== tag)
          : prev
        : [...prev, tag]
    );
  };

  const budget = useMemo(() => {
    const nights = Math.max(1, days - 1);
    const [lowNight, highNight] = NIGHTLY_USD[tier];
    const safarisCount = days === 2 ? 2 : days === 3 ? 4 : days === 4 ? 5 : 6;
    const safariExtraUsd = tier === 'luxury' ? 0 : safarisCount * 55;
    const transfersUsd = 150; // Round-trip / onward UDR-JDH private SUV avg
    const totalLowUsd = lowNight * nights + safariExtraUsd + transfersUsd;
    const totalHighUsd = highNight * nights + safariExtraUsd + transfersUsd;
    return {
      nights,
      safarisCount,
      low: fmtMoney(totalLowUsd, origin.rateFromUsd, origin.symbol),
      high: fmtMoney(totalHighUsd, origin.rateFromUsd, origin.symbol),
      transferApprox: fmtMoney(75, origin.rateFromUsd, origin.symbol),
    };
  }, [days, tier, origin]);

  const schedule = useMemo<ItineraryDay[]>(() => {
    const hasBirds = interests.includes('birds');
    const hasCulture = interests.includes('culture');
    const hasHeritage = interests.includes('heritage');
    const hasPhoto = interests.includes('photography');

    const base: ItineraryDay[] = [
      {
        day: 1,
        title: hasHeritage
          ? 'Arrival via Ranakpur Jain Temple & First Granite Sunset'
          : 'Scenic Transfer to Jawai Hills & Sunset Safari',
        morning: hasHeritage
          ? 'Depart Udaipur Airport (UDR) or hotel in a private SUV; pause 75 mins at Ranakpur’s 1,444 carved marble pillars.'
          : 'Arrive at Udaipur (UDR), Jodhpur (JDH), or Jawai Bandh/Falna station for your private drive to Bera/Sena.',
        midday: 'Check into your granite-hill stay, enjoy a relaxed Marwari lunch, and brief with your local tracker.',
        evening: `First private 4×4 sunset leopard drive (${seasonInfo.slotEvening}) across open granite ridges${hasPhoto ? ' — bring telephoto lens for warm backlight.' : '.'}`,
      },
      {
        day: 2,
        title: hasBirds
          ? 'Dawn Leopard Tracking & Jawai Dam Wetlands'
          : 'Full Wildlife Immersion Across Core Granite Zones',
        morning: `Early open-Gypsy drive (${seasonInfo.slotMorning}) scanning Bera & Perwa boulders while leopards bask in golden morning sun.`,
        midday: hasBirds
          ? 'Mid-morning shoreline visit to Jawai Dam for basking mugger crocodiles, flamingos & winter cranes; leisurely lunch at camp.'
          : 'Slow midday rest at camp, pool or courtyard chai; review morning frames and recharge gear.',
        evening: hasCulture
          ? 'Afternoon Rabari pastoral village walk followed by a twilight 4×4 ridge drive and hilltop sundowner.'
          : `Second golden-hour 4×4 drive (${seasonInfo.slotEvening}) targeting quiet valleys around Sena or Bijapur.`,
      },
    ];

    if (days >= 3) {
      base.push({
        day: 3,
        title:
          days === 3
            ? 'Sunrise Ridge Farewell & Onward Drive to Jodhpur / Udaipur'
            : 'Hidden Granite Valleys & Pastoral Heritage',
        morning: `Final crisp sunrise drive (${seasonInfo.slotMorning})${hasPhoto ? ' focused on silhouettes & perched granite poses' : ' in a fresh hill zone'}.`,
        midday:
          days === 3
            ? 'Hearty breakfast, pack up, and begin your scenic 3-hour transfer toward Jodhpur (JDH) or Udaipur (UDR).'
            : hasCulture
            ? 'Guided Rabari temple & rural craft visit with hot kulhad chai and home-style lunch.'
            : 'Leisurely birdwatching loop along Jawai Dam’s calm southern inlet.',
        evening:
          days === 3
            ? 'Check into your heritage haveli in Jodhpur’s Blue City or catch your evening domestic flight to DEL/BOM.'
            : 'Private dusk safari drive beneath dramatic Aravalli boulder domes; stargazing after dinner.',
      });
    }

    if (days >= 4) {
      base.push({
        day: 4,
        title:
          days === 4
            ? 'Dam Birding Dawn & Onward Transfer'
            : 'Kumbhalgarh Fort Day Excursion',
        morning:
          days === 4
            ? `Relaxed morning safari or Jawai Dam birding (${seasonInfo.slotMorning}) with tea by the reservoir.`
            : 'Day trip through the forested Aravalli hills to UNESCO-listed Kumbhalgarh Fort (second-longest wall in the world).',
        midday:
          days === 4
            ? 'Checkout and private transfer to Jodhpur (JDH) or Udaipur (UDR) with roadside spice/handicraft stops.'
            : 'Lunch in the cool Aravalli valley before returning to Jawai by late afternoon.',
        evening:
          days === 4
            ? 'Arrive at your next Rajasthan city or connecting international departure hub.'
            : 'Optional lantern-lit courtyard dinner and night sky photography session under low light pollution.',
      });
    }

    if (days === 5) {
      base.push({
        day: 5,
        title: 'Final Golden Drive & Relaxed Departure',
        morning: `Unhurried sunrise drive (${seasonInfo.slotMorning}) revisiting your favorite boulder ridge or birding bay.`,
        midday: 'Slow brunch, farewells with camp hosts, and private SUV transfer (~3 hrs) to Jodhpur (JDH) or Udaipur (UDR).',
        evening: 'Evening flight to Delhi (DEL) or Mumbai (BOM) for onward international travel.',
      });
    }

    return base;
  }, [days, interests, seasonInfo]);

  const plainTextPlan = useMemo(() => {
    const lines = [
      `JAWAI CONNECT — Personalized ${days}-Day Jawai Rajasthan Safari Plan`,
      `Origin: ${origin.label} | Stay Tier: ${tier.toUpperCase()} | Season: ${seasonInfo.label}`,
      `Typical Weather: ${seasonInfo.temp}`,
      `Flight Path: ${origin.airportNote}`,
      `Visa Note: ${origin.visaNote}`,
      `Estimated ${budget.nights}-Night Couple Budget: ${budget.low} – ${budget.high} ${origin.code} (incl. ~${budget.transferApprox} one-way private SUV transfer)`,
      '',
      ...schedule.flatMap((d) => [
        `DAY ${d.day}: ${d.title}`,
        `  Morning: ${d.morning}`,
        `  Midday:  ${d.midday}`,
        `  Evening: ${d.evening}`,
        '',
      ]),
      'Plan generated free on JAWAI CONNECT (https://jawaiconnect.vercel.app/explore)',
    ];
    return lines.join('\n');
  }, [days, origin, tier, seasonInfo, budget, schedule]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plainTextPlan);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored cleanly
    }
  };

  const handleDownload = () => {
    const blob = new Blob([plainTextPlan], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jawai-${days}-day-safari-plan.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Configurator */}
      <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFEAE0] pb-4">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Instant Smart Planner · Offline &amp; Free</span>
            </p>
            <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
              Custom Jawai Trip Itinerary Builder
            </h2>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={handleCopy}
              className="jc-btn-hover h-10 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs font-medium text-[#1A1D1B] hover:border-[#1C3B2E] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#1C3B2E]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Plan'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="jc-btn-hover h-10 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs font-medium text-[#1A1D1B] hover:border-[#1C3B2E] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="jc-btn-hover h-10 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Save as PDF</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[#1A1D1B]">Country &amp; Currency</span>
            <select
              value={originId}
              onChange={(e) => setOriginId(e.target.value as CountryGuideSlug | 'from-europe')}
              className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
            >
              {CURRENCY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[#1A1D1B]">Trip Length</span>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value) as TripDays)}
              className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
            >
              <option value={2}>2 Days / 1 Night (Quick Stopover)</option>
              <option value={3}>3 Days / 2 Nights (Recommended)</option>
              <option value={4}>4 Days / 3 Nights (Relaxed Pace)</option>
              <option value={5}>5 Days / 4 Nights (Wildlife + Forts)</option>
            </select>
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[#1A1D1B]">Stay Comfort Tier</span>
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value as StayTier)}
              className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
            >
              <option value="luxury">Luxury Tented Camp (All-Inclusive)</option>
              <option value="boutique">Boutique Heritage / Granite Lodge</option>
              <option value="independent">Independent Stay + Local Gypsy</option>
            </select>
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[#1A1D1B]">Travel Season</span>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as SeasonChoice)}
              className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
            >
              <option value="winter">Oct – Mar (Peak Winter)</option>
              <option value="summer">Apr – Jun (Warm Summer)</option>
              <option value="monsoon">Jul – Sep (Green Monsoon)</option>
            </select>
          </label>
        </div>

        <div className="space-y-2 print:hidden">
          <span className="text-xs font-semibold text-[#1A1D1B]">Prioritize Your Interests</span>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((item) => {
              const selected = interests.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleInterest(item.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#4C524E] hover:border-[#1C3B2E]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Summary Snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
            <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Estimated Couple Budget</span>
          </div>
          <p className="font-serif text-2xl font-medium text-[#1A1D1B] tabular-nums">
            {budget.low} – {budget.high}
          </p>
          <p className="text-xs text-[#4C524E]">
            {budget.nights} nights · {budget.safarisCount} private 4×4 drives · transfers ({origin.code})
          </p>
        </div>

        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
            <Plane className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Recommended Route</span>
          </div>
          <p className="text-sm font-medium text-[#1A1D1B] leading-snug">{origin.airportNote}</p>
          <p className="text-xs text-[#4C524E]">Private SUV transfer ~{budget.transferApprox} one-way</p>
        </div>

        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
            Weather &amp; Visa Check
          </p>
          <p className="text-sm font-medium text-[#1A1D1B] tabular-nums">{seasonInfo.temp}</p>
          <p className="text-xs text-[#4C524E] leading-relaxed">{origin.visaNote}</p>
        </div>
      </div>

      {/* Day-by-Day Blueprint */}
      <div key={`${originId}-${days}-${tier}-${season}-${interests.join(',')}`} className="jc-tab-panel-enter space-y-4">
        {schedule.map((item) => (
          <article
            key={item.day}
            className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFEAE0] pb-3">
              <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                <span className="font-mono text-xs uppercase tracking-wider text-[#1C3B2E] mr-2.5">
                  Day 0{item.day}
                </span>
                {item.title}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
                  Morning
                </p>
                <p className="text-[#4C524E] leading-relaxed">{item.morning}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
                  Midday
                </p>
                <p className="text-[#4C524E] leading-relaxed">{item.midday}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
                  Evening
                </p>
                <p className="text-[#4C524E] leading-relaxed">{item.evening}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      {countryGuide && (
        <div className="print:hidden flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#DDD6C9] bg-[#E8EFEA]/55 p-5">
          <div className="space-y-0.5">
            <p className="font-serif text-lg font-medium text-[#1A1D1B]">
              Want full flight hubs &amp; 10-day Rajasthan pairing for {countryGuide.countryName}?
            </p>
            <p className="text-xs text-[#4C524E]">
              Includes Jaipur, Udaipur, Jodhpur, and Taj Mahal add-on timing in {countryGuide.currencyCode}.
            </p>
          </div>
          <a
            href={`/${countryGuide.slug}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/${countryGuide.slug}`);
            }}
            className="group jc-btn-hover inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] whitespace-nowrap"
          >
            <span>Open {countryGuide.countryName} Edition</span>
            <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}
