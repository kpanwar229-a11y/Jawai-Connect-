import { useEffect, useMemo, useState } from 'react';
import { Calendar, Check, CheckSquare, Compass, Copy, Link2, Share2, Square } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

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
  titleHi: string;
  slots: {
    timeEn: string;
    timeHi: string;
    activityEn: string;
    activityHi: string;
  }[];
}

const ORIGIN_INFO: Record<
  PlannerOrigin,
  { labelEn: string; labelHi: string; routeNoteEn: string; routeNoteHi: string }
> = {
  udaipur: {
    labelEn: 'Udaipur Airport (UDR · ~145 km)',
    labelHi: 'उदयपुर एयरपोर्ट (~145 किमी)',
    routeNoteEn: '2.5–3 hr scenic drive via Ranakpur Jain Temple & Aravalli foothills.',
    routeNoteHi: 'रणकपुर जैन मंदिर व अरावली की पहाड़ियों से 2.5–3 घंटे का सुंदर सफर।',
  },
  jodhpur: {
    labelEn: 'Jodhpur Airport (JDH · ~165 km)',
    labelHi: 'जोधपुर एयरपोर्ट (~165 किमी)',
    routeNoteEn: '2.5–3 hr smooth four-lane highway drive via Pali & Sumerpur (NH 62).',
    routeNoteHi: 'पाली और सुमेरपुर (NH 62) से 2.5–3 घंटे का सीधा फोर-लेन सफर।',
  },
  ahmedabad: {
    labelEn: 'Ahmedabad Airport (AMD · ~280 km)',
    labelHi: 'अहमदाबाद (~280 किमी)',
    routeNoteEn: '4.5–5 hr highway drive via Palanpur, Abu Road & Sirohi, or express train to Falna.',
    routeNoteHi: 'पालनपुर, आबू रोड व सिरोही होकर 4.5–5 घंटे ड्राइव, या फालना तक ट्रेन।',
  },
  jaipur: {
    labelEn: 'Jaipur (JAI · ~390 km)',
    labelHi: 'जयपुर (~390 किमी)',
    routeNoteEn: '6 hr drive via Ajmer–Beawar–Pali, or ~5 hr direct train to Falna Junction (FA).',
    routeNoteHi: 'अजमेर–ब्यावर होकर 6 घंटे ड्राइव, या फालना (FA) तक ~5 घंटे की सीधी ट्रेन।',
  },
  mumbai: {
    labelEn: 'Mumbai Int’l (BOM · Flight / Rail)',
    labelHi: 'मुंबई (फ्लाइट / ट्रेन)',
    routeNoteEn: '1h15m flight into Udaipur (UDR) + 2.5 hr cab, or overnight 1A/2A train to Falna (FA).',
    routeNoteHi: 'फालना (FA) तक सीधी ओवरनाइट ट्रेन, या उदयपुर (UDR) फ्लाइट + 2.5 घंटे टैक्सी।',
  },
  delhi: {
    labelEn: 'Delhi Int’l (DEL · Flight / Rail)',
    labelHi: 'दिल्ली (फ्लाइट / ट्रेन)',
    routeNoteEn: '1h15m flight into Udaipur (UDR) / Jodhpur (JDH), or overnight 1A/2A rail to Falna (FA).',
    routeNoteHi: 'फालना (FA) तक सीधी ट्रेन, या जोधपुर (JDH) / उदयपुर (UDR) फ्लाइट।',
  },
};

const PACKING_STORAGE_KEY = 'jawai_connect_packing_v1';

function buildPackingItems(season: PlannerSeason, style: PlannerStyle) {
  const base = [
    { id: 'binoculars', en: 'Binoculars (8x42 or 10x42 for hills & birds)', hi: 'दूरबीन (पहाड़ियों व पक्षियों के लिए)' },
    { id: 'earth-clothes', en: 'Muted earthy clothing (olive, beige, khaki)', hi: 'हल्के प्राकृतिक रंग के कपड़े (खाकी, ऑलिव, क्रीम)' },
    { id: 'shoes', en: 'Comfortable closed walking shoes', hi: 'आरामदायक बंद जूते' },
    { id: 'sunscreen', en: 'Sun hat, sunglasses & reusable water bottle', hi: 'धूप का चश्मा, टोपी और पानी की बोतल' },
    { id: 'powerbank', en: 'Power bank & offline Jawai map saved', hi: 'पावर बैंक और ऑफलाइन मैप जानकारी' },
  ];

  if (season === 'winter') {
    base.push({
      id: 'winter-layer',
      en: 'Warm windproof jacket & beanie (dawn rides drop to 43–50°F / 6–10°C)',
      hi: 'गर्म विंडप्रूफ जैकेट और टोपी (सुबह 6–10°C ठंड रहती है)',
    });
  } else if (season === 'monsoon') {
    base.push({
      id: 'rain-gear',
      en: 'Light rain poncho & waterproof camera pouch',
      hi: 'हल्का रेनकोट और वाटरप्रूफ कैमरा कवर',
    });
  } else {
    base.push({
      id: 'summer-gear',
      en: 'Breathable cotton scarf & electrolyte hydration packs',
      hi: 'सूती स्कार्फ और पर्याप्त पानी/इलेक्ट्रोलाइट',
    });
  }

  if (style === 'photo' || style === 'wildlife') {
    base.push({
      id: 'telephoto',
      en: 'Telephoto lens (200–400mm) + extra memory cards',
      hi: 'ज़ूम लेंस / कैमरा और अतिरिक्त मेमोरी कार्ड',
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
  const morningTime =
    season === 'summer' ? '5:30 – 8:30 AM' : '6:15 – 9:15 AM';
  const morningTimeHi =
    season === 'summer' ? 'सुबह 5:30 – 8:30' : 'सुबह 6:15 – 9:15';
  const eveningTime =
    season === 'summer' ? '4:45 – 7:15 PM' : '4:00 – 6:30 PM';
  const eveningTimeHi =
    season === 'summer' ? 'शाम 4:45 – 7:15' : 'शाम 4:00 – 6:30';

  // Day 1
  plans.push({
    day: 1,
    titleEn: 'Arrival, Granite Hills & Sunset Over Jawai Dam',
    titleHi: 'आगमन, ग्रेनाइट पहाड़ियां और जवाई बांध पर सूर्यास्त',
    slots: [
      {
        timeEn: 'Morning – Early Afternoon',
        timeHi: 'सुबह – दोपहर',
        activityEn: `Travel from ${ORIGIN_INFO[origin].labelEn}. ${ORIGIN_INFO[origin].routeNoteEn} Check in around Bera, Sena, or Jawai Bandh.`,
        activityHi: `${ORIGIN_INFO[origin].labelHi} से यात्रा। ${ORIGIN_INFO[origin].routeNoteHi} बेरा, सेना या जवाई बांध क्षेत्र में विश्राम करें।`,
      },
      {
        timeEn: eveningTime,
        timeHi: eveningTimeHi,
        activityEn:
          style === 'wildlife'
            ? 'First twilight 4x4 granite hill exploration around Bera & Perwa looking for leopards on sunlit rock domes.'
            : style === 'photo'
              ? 'Golden-hour photography session overlooking Jawai Dam embankment & mirrored granite hillocks.'
              : 'Scenic sunset visit to Jawai Dam main wall and quiet lakeside viewpoints with masala kulhad chai.',
        activityHi:
          style === 'wildlife'
            ? 'बेरा और परवा की ग्रेनाइट पहाड़ियों पर पहली शाम की 4x4 सफारी और वन्यजीव दर्शन।'
            : style === 'photo'
              ? 'जवाई बांध की दीवार और जलाशय पर गोल्डन-आवर सूर्यास्त फोटोग्राफी।'
              : 'जवाई बांध व्यूपॉइंट पर सुनहरे सूर्यास्त और शांत झील के दृश्य का आनंद।',
      },
      {
        timeEn: '8:00 PM Onwards',
        timeHi: 'रात 8:00 बजे के बाद',
        activityEn: 'Traditional Rajasthani dinner & clear Marwar night-sky stargazing.',
        activityHi: 'पारंपरिक राजस्थानी भोजन और जवाई के स्वच्छ आकाश में तारों भरी रात का अनुभव।',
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
      titleHi:
        style === 'culture'
          ? 'रबारी गांव, पहाड़ी मंदिर और जलाशय किनारा'
          : 'सुबह की सफारी, मगरमच्छ पॉइंट और बर्डवॉचिंग',
      slots: [
        {
          timeEn: morningTime,
          timeHi: morningTimeHi,
          activityEn:
            style === 'photo'
              ? 'Early sunrise birdwatching along shallow Jawai Dam inlets (Demoiselle Cranes, Flamingos & Bar-headed Geese in winter) + crocodile basking banks.'
              : 'Crisp dawn granite-hill drive across Bera & Sena ridges—peak hours for leopard sightings, peacocks, and scenic valley mist.',
          activityHi:
            style === 'photo'
              ? 'जवाई बांध के उथले किनारों पर सुबह बर्डवॉचिंग (सर्दियों में कुरजां, फ्लेमिंगो) और चट्टानों पर मगरमच्छ दर्शन।'
              : 'बेरा और सेना की पहाड़ियों में तड़के सुबह सफारी—लेपर्ड, मोर और घाटी की धुंध देखने का सबसे उत्तम समय।',
        },
        {
          timeEn: '11:30 AM – 3:00 PM',
          timeHi: 'दोपहर 11:30 – 3:00',
          activityEn:
            'Unrushed countryside lunch, rest during warm midday sun, and browse nearby places on the JAWAI CONNECT Live Map.',
          activityHi:
            'दोपहर का भोजन व आराम; आसपास के स्थानीय स्थानों के लिए JAWAI CONNECT लाइव मैप देखें।',
        },
        {
          timeEn: eveningTime,
          timeHi: eveningTimeHi,
          activityEn:
            style === 'culture'
              ? 'Respectful village walk near Sena / Perwa to observe dry-stone farm lanes, hilltop shrines, and Rabari pastoral heritage.'
              : 'Second scenic drive combining Jawai Dam crocodile basking banks and elevated hilltop temple viewpoints at dusk.',
          activityHi:
            style === 'culture'
              ? 'सेना / परवा गांव के शांत रास्तों, पहाड़ी मंदिरों और रबारी पशुपालक संस्कृति का सौहार्दपूर्ण भ्रमण।'
              : 'जवाई बांध के मगरमच्छ तट और ऊंचे पहाड़ी मंदिर व्यूपॉइंट पर शाम का भ्रमण।',
        },
      ],
    });
  }

  if (days >= 3) {
    plans.push({
      day: 3,
      titleEn: 'Ranakpur Marble Temple Day Loop & Slow Countryside',
      titleHi: 'रणकपुर जैन मंदिर भ्रमण और शांत ग्रामीण शाम',
      slots: [
        {
          timeEn: '8:30 AM – 2:30 PM',
          timeHi: 'सुबह 8:30 – दोपहर 2:30',
          activityEn:
            'Scenic 50 km foothill drive through Sadri to the 15th-century Ranakpur Jain Temple (1,444 carved marble pillars) and Aravalli forest road.',
          activityHi:
            'सादड़ी होकर 50 किमी के सुंदर पहाड़ी रास्ते से 15वीं सदी के रणकपुर जैन मंदिर (1,444 नक्काशीदार स्तंभ) की यात्रा।',
        },
        {
          timeEn: eveningTime,
          timeHi: eveningTimeHi,
          activityEn:
            'Return to Jawai for a relaxed final twilight along Bisalpur or Bijapur hills—ideal for starry sky photography after sunset.',
          activityHi:
            'जवाई लौटकर बिसलपुर या बीजापुर की पहाड़ियों पर शाम की शांति और सूर्यास्त के बाद स्टारगेज़िंग का आनंद लें।',
        },
      ],
    });
  }

  if (days >= 4) {
    plans.push({
      day: 4,
      titleEn: 'Final Sunrise Overlook & Return Journey',
      titleHi: 'अंतिम सूर्योदय और वापसी यात्रा',
      slots: [
        {
          timeEn: morningTime,
          timeHi: morningTimeHi,
          activityEn:
            'Final unhurried morning tea overlooking Jawai reservoir, ticking off your last wildlife sightings on the Jawai Spotter checklist.',
          activityHi:
            'जवाई जलाशय के सामने सुबह की चाय और अपने वाइल्डलाइफ स्पॉटर चेकलिस्ट के अंतिम दृश्य।',
        },
        {
          timeEn: '10:30 AM Onwards',
          timeHi: 'सुबह 10:30 के बाद',
          activityEn:
            'Check out and head toward Sumerpur / Falna Junction or onward to Udaipur, Jodhpur, or Mount Abu.',
          activityHi:
            'सुमेरपुर या फालना जंक्शन होते हुए उदयपुर, जोधपुर, माउंट आबू या अपने शहर की ओर प्रस्थान।',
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
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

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
    const header = isHi
      ? `मेरा ${days}-दिन का जवाई ट्रिप प्लान (JAWAI CONNECT)`
      : `My ${days}-Day Jawai Trip Plan (JAWAI CONNECT)`;
    const lines = [
      header,
      `${isHi ? 'प्रस्थान' : 'From'}: ${isHi ? ORIGIN_INFO[origin].labelHi : ORIGIN_INFO[origin].labelEn}`,
      '',
    ];
    for (const day of itinerary) {
      lines.push(
        `${isHi ? `दिन ${day.day}` : `Day ${day.day}`}: ${isHi ? day.titleHi : day.titleEn}`
      );
      for (const slot of day.slots) {
        lines.push(`• ${isHi ? slot.timeHi : slot.timeEn} — ${isHi ? slot.activityHi : slot.activityEn}`);
      }
      lines.push('');
    }
    lines.push(
      isHi
        ? `इस लाइव ग्रुप प्लान को खोलें व बदलें: ${shareableGroupUrl}`
        : `Open & tweak this exact group trip plan: ${shareableGroupUrl}`
    );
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
      {/* Control Panel */}
      <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
              {isHi ? 'अपना कस्टम जवाई ट्रिप प्लान बनाएं' : 'Build Your Custom Jawai Itinerary'}
            </h2>
            <p className="text-sm text-[#4C524E] mt-1">
              {isHi
                ? 'शहर, दिन, मौसम और पसंद चुनें — तुरंत घंटे-दर-घंटे यात्रा योजना पाएं और ग्रुप लिंक शेयर करें।'
                : 'Choose your starting city, days, season, and travel style—then share a live group link with friends on WhatsApp.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyGroupLink}
              className="h-10 px-3.5 rounded-lg border border-[#1C3B2E]/35 bg-[#E8EFEA] text-sm font-medium text-[#1C3B2E] hover:bg-[#DCE7E0] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {copiedLink ? <Check className="w-4 h-4 text-[#1C3B2E]" /> : <Link2 className="w-4 h-4" />}
              <span>
                {copiedLink
                  ? isHi
                    ? 'लिंक कॉपी हुआ'
                    : 'Link Copied'
                  : isHi
                    ? 'ग्रुप लिंक कॉपी करें'
                    : 'Copy Group Link'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="h-10 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm font-medium text-[#1A1D1B] hover:border-[#1C3B2E] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4 text-[#1C3B2E]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? (isHi ? 'कॉपी हो गया' : 'Copied') : isHi ? 'प्लान कॉपी करें' : 'Copy Plan'}</span>
            </button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>{isHi ? 'व्हाट्सऐप ग्रुप' : 'WhatsApp Group'}</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Origin */}
          <div>
            <label
              htmlFor="planner-origin"
              className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
            >
              {isHi ? 'कहाँ से आ रहे हैं?' : 'Starting City'}
            </label>
            <select
              id="planner-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value as PlannerOrigin)}
              className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] cursor-pointer"
            >
              {(Object.keys(ORIGIN_INFO) as PlannerOrigin[]).map((key) => (
                <option key={key} value={key}>
                  {isHi ? ORIGIN_INFO[key].labelHi : ORIGIN_INFO[key].labelEn}
                </option>
              ))}
            </select>
          </div>

          {/* Days */}
          <div>
            <span className="block text-xs font-semibold text-[#1A1D1B] mb-1.5">
              {isHi ? 'कितने दिन की यात्रा?' : 'Trip Duration'}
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

          {/* Season */}
          <div>
            <label
              htmlFor="planner-season"
              className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
            >
              {isHi ? 'यात्रा का मौसम' : 'Travel Season'}
            </label>
            <select
              id="planner-season"
              value={season}
              onChange={(e) => setSeason(e.target.value as PlannerSeason)}
              className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] cursor-pointer"
            >
              <option value="winter">
                {isHi ? 'सर्दी (अक्टूबर – फरवरी · सर्वश्रेष्ठ)' : 'Winter (Oct – Feb · Peak)'}
              </option>
              <option value="monsoon">
                {isHi ? 'मानसून (जुलाई – सितंबर · हरियाली)' : 'Monsoon (Jul – Sep · Lush Green)'}
              </option>
              <option value="summer">
                {isHi ? 'गर्मी / वसंत (मार्च – जून)' : 'Spring / Summer (Mar – Jun)'}
              </option>
            </select>
          </div>

          {/* Style */}
          <div>
            <label
              htmlFor="planner-style"
              className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
            >
              {isHi ? 'यात्रा की पसंद' : 'Travel Focus'}
            </label>
            <select
              id="planner-style"
              value={style}
              onChange={(e) => setStyle(e.target.value as PlannerStyle)}
              className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] cursor-pointer"
            >
              <option value="wildlife">
                {isHi ? 'लेपर्ड व वाइल्डलाइफ सफारी' : 'Wildlife & Leopard Hills'}
              </option>
              <option value="scenic">
                {isHi ? 'परिवार व जवाई बांध दृश्य' : 'Family & Scenic Dam'}
              </option>
              <option value="photo">
                {isHi ? 'पक्षी व नेचर फोटोग्राफी' : 'Birding & Photography'}
              </option>
              <option value="culture">
                {isHi ? 'रबारी गांव व ग्रामीण संस्कृति' : 'Villages & Heritage'}
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Generated Itinerary + Packing Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Timeline Column */}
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
                    <span>{isHi ? `दिन ${day.day}` : `Day ${day.day}`}</span>
                  </p>
                  <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                    {isHi ? day.titleHi : day.titleEn}
                  </h3>
                </div>
              </div>

              <div className="space-y-3.5">
                {day.slots.map((slot, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4">
                    <div className="sm:col-span-4 text-xs font-semibold text-[#1C3B2E] pt-0.5">
                      {isHi ? slot.timeHi : slot.timeEn}
                    </div>
                    <p className="sm:col-span-8 text-sm text-[#4C524E] leading-relaxed">
                      {isHi ? slot.activityHi : slot.activityEn}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        {/* Interactive Packing Checklist Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                {isHi ? 'पैकिंग चेकलिस्ट' : 'Smart Packing Checklist'}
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
                      <span className="leading-snug">{isHi ? item.hi : item.en}</span>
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
              <span>{isHi ? 'मैप पर स्टे और रास्ते देखें' : 'Find Stays on Live Map'}</span>
            </button>
          </div>

          <p className="text-xs text-[#4C524E] leading-relaxed px-1">
            {isHi
              ? 'नोट: यह यात्रा मार्गदर्शन के लिए है। सफारी समय और ठहरने की पुष्टि सीधे स्थानीय प्रदाता से करें।'
              : 'Planning guide only — always confirm safari drive timings and stay details directly with local operators.'}
          </p>
        </aside>
      </div>
    </div>
  );
}
