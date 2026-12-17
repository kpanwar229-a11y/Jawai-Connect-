import { useEffect, useMemo, useState } from 'react';
import { Calendar, Check, CheckSquare, Compass, Copy, Link2, Share2, Square } from 'lucide-react';

export type PlannerOrigin = 'udaipur' | 'jodhpur' | 'ahmedabad' | 'jaipur' | 'mumbai' | 'delhi';
export type PlannerSeason = 'winter' | 'monsoon' | 'summer';
export type PlannerStyle = 'wildlife' | 'scenic' | 'photo' | 'culture';

interface TripPlannerProps {
  initialStyle?: PlannerStyle;
  onNavigate: (path: string) => void;
}

interface DayPlan {
  day: number;
  titleEn: string;
  slots: {
    timeEn: string;
    activityEn: string;
  }[];
}

const ORIGIN_INFO: Record<PlannerOrigin, { labelEn: string; routeNoteEn: string }> = {
  udaipur: {
    labelEn: 'Udaipur Airport (UDR · ~145 km)',
    routeNoteEn: '2.5–3 hr scenic drive via Ranakpur Jain Temple & Aravalli foothills.',
  },
  jodhpur: {
    labelEn: 'Jodhpur Airport (JDH · ~165 km)',
    routeNoteEn: '2.5–3 hr smooth four-lane highway drive via Pali & Sumerpur (NH 62).',
  },
  ahmedabad: {
    labelEn: 'Ahmedabad Airport (AMD · ~280 km)',
    routeNoteEn: '4.5–5 hr highway drive via Palanpur, Abu Road & Sirohi, or express train to Falna.',
  },
  jaipur: {
    labelEn: 'Jaipur (JAI · ~390 km)',
    routeNoteEn: '6 hr drive via Ajmer–Beawar–Pali, or ~5 hr direct train to Falna Junction (FA).',
  },
  mumbai: {
    labelEn: 'Mumbai Int’l (BOM · Flight / Rail)',
    routeNoteEn: '1h15m flight into Udaipur (UDR) + 2.5 hr cab, or overnight 1A/2A train to Falna (FA).',
  },
  delhi: {
    labelEn: 'Delhi Int’l (DEL · Flight / Rail)',
    routeNoteEn: '1h15m flight into Udaipur (UDR) / Jodhpur (JDH), or overnight 1A/2A rail to Falna (FA).',
  },
};

const PACKING_STORAGE_KEY = 'jawai_connect_packing_v1';

function buildPackingItems(season: PlannerSeason, style: PlannerStyle) {
  const base = [
    { id: 'binoculars', en: 'Binoculars (8x42 or 10x42 for hills & birds)' },
    { id: 'earth-clothes', en: 'Muted earthy clothing (olive, beige, khaki)' },
    { id: 'shoes', en: 'Comfortable closed walking shoes' },
    { id: 'sunscreen', en: 'Sun hat, sunglasses & reusable water bottle' },
    { id: 'powerbank', en: 'Power bank & offline Jawai map saved' },
  ];

  if (season === 'winter') {
    base.push({
      id: 'winter-layer',
      en: 'Warm windproof jacket & beanie (dawn rides drop to 43–50°F / 6–10°C)',
    });
  } else if (season === 'monsoon') {
    base.push({
      id: 'rain-gear',
      en: 'Light rain poncho & waterproof camera pouch',
    });
  } else {
    base.push({
      id: 'summer-gear',
      en: 'Breathable cotton scarf & electrolyte hydration packs',
    });
  }

  if (style === 'photo' || style === 'wildlife') {
    base.push({
      id: 'telephoto',
      en: 'Telephoto lens (200–400mm) + extra memory cards',
    });
  }

  return base;
}

function generateItinerary(
  days: number,
  origin: PlannerOrigin,
  season: PlannerSeason,
  style: PlannerStyle
): DayPlan[] {
  const plans: DayPlan[] = [];
  const morningTime = season === 'summer' ? '5:30 – 8:30 AM' : '6:15 – 9:15 AM';
  const eveningTime = season === 'summer' ? '4:45 – 7:15 PM' : '4:00 – 6:30 PM';

  plans.push({
    day: 1,
    titleEn: 'Arrival, Granite Hills & Sunset Over Jawai Dam',
    slots: [
      {
        timeEn: 'Morning – Early Afternoon',
        activityEn: `Travel from ${ORIGIN_INFO[origin].labelEn}. ${ORIGIN_INFO[origin].routeNoteEn} Check in around Bera, Sena, or Jawai Bandh.`,
      },
      {
        timeEn: eveningTime,
        activityEn:
          style === 'wildlife'
            ? 'First twilight 4x4 granite hill exploration around Bera & Perwa looking for leopards on sunlit rock domes.'
            : style === 'photo'
              ? 'Golden-hour photography session overlooking Jawai Dam embankment & mirrored granite hillocks.'
              : 'Scenic sunset visit to Jawai Dam main wall and quiet lakeside viewpoints with masala kulhad chai.',
      },
      {
        timeEn: '8:00 PM Onwards',
        activityEn: 'Traditional Rajasthani dinner & clear Marwar night-sky stargazing.',
      },
    ],
  });

  if (days >= 2) {
    plans.push({
      day: 2,
      titleEn:
        style === 'culture'
          ? 'Rabari Villages, Hilltop Shrines & Reservoir Shore'
          : 'Dawn Wildlife Drive, Crocodile Point & Birdwatching',
      slots: [
        {
          timeEn: morningTime,
          activityEn:
            style === 'photo'
              ? 'Early sunrise birdwatching along shallow Jawai Dam inlets (Demoiselle Cranes, Flamingos & Bar-headed Geese in winter) + crocodile basking banks.'
              : 'Crisp dawn granite-hill drive across Bera & Sena ridges—peak hours for leopard sightings, peacocks, and scenic valley mist.',
        },
        {
          timeEn: '11:30 AM – 3:00 PM',
          activityEn:
            'Unrushed countryside lunch, rest during warm midday sun, and browse nearby places on the JAWAI CONNECT Live Map.',
        },
        {
          timeEn: eveningTime,
          activityEn:
            style === 'culture'
              ? 'Respectful village walk near Sena / Perwa to observe dry-stone farm lanes, hilltop shrines, and Rabari pastoral heritage.'
              : 'Second scenic drive combining Jawai Dam crocodile basking banks and elevated hilltop temple viewpoints at dusk.',
        },
      ],
    });
  }

  if (days >= 3) {
    plans.push({
      day: 3,
      titleEn: 'Ranakpur Marble Temple Day Loop & Slow Countryside',
      slots: [
        {
          timeEn: '8:30 AM – 2:30 PM',
          activityEn:
            'Scenic 50 km foothill drive through Sadri to the 15th-century Ranakpur Jain Temple (1,444 carved marble pillars) and Aravalli forest road.',
        },
        {
          timeEn: eveningTime,
          activityEn:
            'Return to Jawai for a relaxed final twilight along Bisalpur or Bijapur hills—ideal for starry sky photography after sunset.',
        },
      ],
    });
  }

  if (days >= 4) {
    plans.push({
      day: 4,
      titleEn: 'Final Sunrise Overlook & Return Journey',
      slots: [
        {
          timeEn: morningTime,
          activityEn:
            'Final unhurried morning tea overlooking Jawai reservoir, ticking off your last wildlife sightings on the Jawai Spotter checklist.',
        },
        {
          timeEn: '10:30 AM Onwards',
          activityEn:
            'Check out and head toward Sumerpur / Falna Junction or onward to Udaipur, Jodhpur, or Mount Abu.',
        },
      ],
    });
  }

  return plans;
}

const VALID_ORIGINS: PlannerOrigin[] = ['udaipur', 'jodhpur', 'ahmedabad', 'jaipur', 'mumbai', 'delhi'];
const VALID_SEASONS: PlannerSeason[] = ['winter', 'monsoon', 'summer'];
const VALID_STYLES: PlannerStyle[] = ['wildlife', 'scenic', 'photo', 'culture'];

export function TripPlanner({ initialStyle = 'wildlife', onNavigate }: TripPlannerProps) {
  const [origin, setOrigin] = useState<PlannerOrigin>(() => {
    const p = new URLSearchParams(window.location.search).get('from') as PlannerOrigin | null;
    return p && VALID_ORIGINS.includes(p) ? p : 'udaipur';
  });
  const [days, setDays] = useState<number>(() => {
    const d = Number(new URLSearchParams(window.location.search).get('days'));
    return d >= 1 && d <= 4 ? Math.round(d) : 2;
  });
  const [season, setSeason] = useState<PlannerSeason>(() => {
    const s = new URLSearchParams(window.location.search).get('season') as PlannerSeason | null;
    return s && VALID_SEASONS.includes(s) ? s : 'winter';
  });
  const [style, setStyle] = useState<PlannerStyle>(() => {
    const st = new URLSearchParams(window.location.search).get('style') as PlannerStyle | null;
    return st && VALID_STYLES.includes(st) ? st : initialStyle;
  });
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [checkedPacking, setCheckedPacking] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(PACKING_STORAGE_KEY);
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
    const urlStyle = new URLSearchParams(window.location.search).get('style');
    if (!urlStyle) {
      setStyle(initialStyle);
    }
  }, [initialStyle]);

  useEffect(() => {
    try {
      localStorage.setItem(PACKING_STORAGE_KEY, JSON.stringify(checkedPacking));
    } catch {
      // Ignore storage failures
    }
  }, [checkedPacking]);

  const shareableGroupUrl = useMemo(() => {
    const params = new URLSearchParams({
      tab: 'planner',
      from: origin,
      days: String(days),
      season,
      style,
    });
    const base =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://jawaiconnect.vercel.app';
    return `${base}/explore?${params.toString()}`;
  }, [origin, days, season, style]);

  const itinerary = useMemo(
    () => generateItinerary(days, origin, season, style),
    [days, origin, season, style]
  );

  const packingItems = useMemo(() => buildPackingItems(season, style), [season, style]);

  const togglePacking = (id: string) => {
    setCheckedPacking((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const buildShareText = () => {
    const lines = [
      `My ${days}-Day Jawai Trip Plan (JAWAI CONNECT)`,
      `From: ${ORIGIN_INFO[origin].labelEn}`,
      '',
    ];
    for (const day of itinerary) {
      lines.push(`Day ${day.day}: ${day.titleEn}`);
      for (const slot of day.slots) {
        lines.push(`• ${slot.timeEn} — ${slot.activityEn}`);
      }
      lines.push('');
    }
    lines.push(`Open & tweak this exact group trip plan: ${shareableGroupUrl}`);
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopyGroupLink = async () => {
    try {
      if (window.location.pathname === '/explore') {
        const nextRelative = `/explore?tab=planner&from=${origin}&days=${days}&season=${season}&style=${style}`;
        window.history.replaceState({}, '', nextRelative);
      }
      await navigator.clipboard.writeText(shareableGroupUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Clipboard unavailable
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(buildShareText())}`;

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
              Build Your Custom Jawai Itinerary
            </h2>
            <p className="text-sm text-[#4C524E] mt-1">
              Choose your starting city, days, season, and travel style—then share a live group link with friends on WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyGroupLink}
              className="h-10 px-3.5 rounded-lg border border-[#1C3B2E]/35 bg-[#E8EFEA] text-sm font-medium text-[#1C3B2E] hover:bg-[#DCE7E0] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {copiedLink ? <Check className="w-4 h-4 text-[#1C3B2E]" /> : <Link2 className="w-4 h-4" />}
              <span>{copiedLink ? 'Link Copied' : 'Copy Group Link'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="h-10 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm font-medium text-[#1A1D1B] hover:border-[#1C3B2E] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4 text-[#1C3B2E]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy Plan'}</span>
            </button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp Group</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label
              htmlFor="planner-origin"
              className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
            >
              Starting City
            </label>
            <select
              id="planner-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value as PlannerOrigin)}
              className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] cursor-pointer"
            >
              {(Object.keys(ORIGIN_INFO) as PlannerOrigin[]).map((key) => (
                <option key={key} value={key}>
                  {ORIGIN_INFO[key].labelEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#1A1D1B] mb-1.5">
              Trip Duration
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  aria-pressed={days === d}
                  className={`h-11 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    days === d
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] hover:border-[#1C3B2E]'
                  }`}
                >
                  {d}D
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="planner-season"
              className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
            >
              Travel Season
            </label>
            <select
              id="planner-season"
              value={season}
              onChange={(e) => setSeason(e.target.value as PlannerSeason)}
              className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] cursor-pointer"
            >
              <option value="winter">Winter (Oct – Feb · Peak)</option>
              <option value="monsoon">Monsoon (Jul – Sep · Lush Green)</option>
              <option value="summer">Spring / Summer (Mar – Jun)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="planner-style"
              className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
            >
              Travel Focus
            </label>
            <select
              id="planner-style"
              value={style}
              onChange={(e) => setStyle(e.target.value as PlannerStyle)}
              className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] cursor-pointer"
            >
              <option value="wildlife">Wildlife & Leopard Hills</option>
              <option value="scenic">Family & Scenic Dam</option>
              <option value="photo">Birding & Photography</option>
              <option value="culture">Villages & Heritage</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {itinerary.map((day) => (
            <article
              key={day.day}
              className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center gap-3 pb-3 border-b border-[#DDD6C9]/80">
                <span className="w-9 h-9 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] font-serif text-sm font-semibold inline-flex items-center justify-center shrink-0">
                  D{day.day}
                </span>
                <div>
                  <p className="text-xs text-[#4C524E] inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                    <span>Day {day.day}</span>
                  </p>
                  <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                    {day.titleEn}
                  </h3>
                </div>
              </div>

              <div className="space-y-3.5">
                {day.slots.map((slot, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4">
                    <div className="sm:col-span-4 text-xs font-semibold text-[#1C3B2E] pt-0.5">
                      {slot.timeEn}
                    </div>
                    <p className="sm:col-span-8 text-sm text-[#4C524E] leading-relaxed">
                      {slot.activityEn}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                Smart Packing Checklist
              </h3>
              <span className="text-xs font-mono tabular-nums text-[#1C3B2E]">
                {packingItems.filter((p) => checkedPacking.includes(p.id)).length} /{' '}
                {packingItems.length}
              </span>
            </div>

            <ul className="space-y-2">
              {packingItems.map((item) => {
                const isDone = checkedPacking.includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => togglePacking(item.id)}
                      className={`w-full text-left p-2.5 rounded-lg border text-sm flex items-start gap-2.5 transition-colors cursor-pointer ${
                        isDone
                          ? 'border-[#1C3B2E]/30 bg-[#E8EFEA]/60 text-[#4C524E] line-through'
                          : 'border-[#DDD6C9] bg-[#F7F4EE]/60 text-[#1A1D1B] hover:border-[#1C3B2E]'
                      }`}
                    >
                      {isDone ? (
                        <CheckSquare className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-[#4C524E] shrink-0 mt-0.5" />
                      )}
                      <span className="leading-snug">{item.en}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={() => onNavigate('/map')}
              className="w-full h-11 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Find Stays on Live Map</span>
            </button>
          </div>

          <p className="text-xs text-[#4C524E] leading-relaxed px-1">
            Planning guide only — always confirm safari drive timings and stay details directly with local operators.
          </p>
        </aside>
      </div>
    </div>
  );
}
