export type InflowStatus = 'dry-season' | 'steady' | 'rising' | 'gates-open';

export interface DamStatusRecord {
  currentFeet: number;
  gatesOpen: number;
  inflowStatus: InflowStatus;
  rainfallNote: string;
  sourceLabel: string;
  updatedByUid: string;
  updatedAtMs: number;
  isLiveAdminRecord: boolean;
}

export const JAWAI_DAM_SPECS = {
  maxGaugeFeet: 61.25,
  fullCapacityMcft: 7327.5,
  totalGates: 13,
  inauguratedYear: 1957,
  constructionStartedYear: 1946,
  lat: 25.0938,
  lng: 73.1518,
};

export interface GateHistoryRow {
  year: number;
  maxGatesOpened: string;
  noteEn: string;
  noteHi: string;
}

export const JAWAI_GATE_HISTORY: GateHistoryRow[] = [
  {
    year: 2023,
    maxGatesOpened: '6 Gates',
    noteEn: 'Heavy Aravalli & Biporjoy-linked catchment inflow filled Jawai Dam near 61 ft; spillway gates released water into Jawai River.',
    noteHi: 'अरावली व चक्रवाती वर्षा से भारी आवक के बाद जवाई बांध लगभग 61 फीट तक भर गया और 6 फाटक खोले गए।',
  },
  {
    year: 2017,
    maxGatesOpened: '11 Gates',
    noteEn: 'Exceptionally intense July–August monsoon rainfall across Pali & Sirohi led to wide spillway discharge.',
    noteHi: 'पाली और सिरोही में अतिवृष्टि के चलते जुलाई–अगस्त में बांध के 11 फाटक खोलने पड़े।',
  },
  {
    year: 2016,
    maxGatesOpened: '7 Gates',
    noteEn: 'Strong late-monsoon catchment surge filled the reservoir and triggered scenic gate release.',
    noteHi: 'मानसून के उत्तरार्ध में अच्छी आवक से बांध लबालब हुआ और 7 फाटक खोले गए।',
  },
  {
    year: 2006,
    maxGatesOpened: '10 Gates',
    noteEn: 'Historic western Rajasthan monsoon rainfall brought the reservoir to full 61.25 ft capacity.',
    noteHi: 'पश्चिमी राजस्थान में ऐतिहासिक बारिश के बाद बांध अपनी पूर्ण भराव क्षमता 61.25 फीट तक पहुंचा।',
  },
  {
    year: 1992,
    maxGatesOpened: '9 Gates',
    noteEn: 'Major inflow via Jawai River & Sai Dam feeder tunnel filled the dam to spillway overflow.',
    noteHi: 'जवाई नदी व सेई बांध सुरंग से लगातार आवक के कारण 9 फाटक खोले गए।',
  },
  {
    year: 1990,
    maxGatesOpened: '13 Gates',
    noteEn: 'One of the rarest full-spillway events in Jawai Dam history following extreme Aravalli rains.',
    noteHi: 'अरावली क्षेत्र में मूसलाधार बारिश के बाद बांध के सभी 13 फाटक खुलने की दुर्लभ घटना।',
  },
  {
    year: 1973,
    maxGatesOpened: '13 Gates',
    noteEn: 'First recorded all-13-gates flood discharge since the dam was completed in 1957.',
    noteHi: '1957 में निर्माण पूर्ण होने के बाद पहली बार सभी 13 फाटक खोले गए थे।',
  },
];

export function estimateMcftFromFeet(feet: number): number {
  const clamped = Math.max(0, Math.min(JAWAI_DAM_SPECS.maxGaugeFeet, feet));
  const ratio = clamped / JAWAI_DAM_SPECS.maxGaugeFeet;
  // Reservoir volume grows nonlinearly with depth (approx power ~1.85 for valley basins)
  return Math.round(JAWAI_DAM_SPECS.fullCapacityMcft * Math.pow(ratio, 1.85));
}

export interface MoonInfo {
  phaseNameEn: string;
  phaseNameHi: string;
  illuminationPct: number;
  ageDays: number;
  stargazingEn: string;
  stargazingHi: string;
}

export function getMoonPhaseForDate(date: Date): MoonInfo {
  // Known astronomical New Moon reference: 2000-01-06 18:14 UTC
  const synodicMonth = 29.53058867;
  const refMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSinceRef = (date.getTime() - refMs) / 86400000;
  const ageDays = ((daysSinceRef % synodicMonth) + synodicMonth) % synodicMonth;
  const fraction = ageDays / synodicMonth;
  const illuminationPct = Math.round(((1 - Math.cos(fraction * 2 * Math.PI)) / 2) * 100);

  let phaseNameEn = 'New Moon';
  let phaseNameHi = 'अमावस्या (न्यू मून)';
  if (fraction < 0.03 || fraction > 0.97) {
    phaseNameEn = 'New Moon';
    phaseNameHi = 'अमावस्या (न्यू मून)';
  } else if (fraction < 0.22) {
    phaseNameEn = 'Waxing Crescent';
    phaseNameHi = 'शुक्ल पक्ष (बढ़ता चंद्रमा)';
  } else if (fraction < 0.28) {
    phaseNameEn = 'First Quarter';
    phaseNameHi = 'शुक्ल अष्टमी (अर्ध चंद्र)';
  } else if (fraction < 0.47) {
    phaseNameEn = 'Waxing Gibbous';
    phaseNameHi = 'पूर्णिमा की ओर बढ़ता चंद्रमा';
  } else if (fraction < 0.53) {
    phaseNameEn = 'Full Moon';
    phaseNameHi = 'पूर्णिमा (फुल मून)';
  } else if (fraction < 0.72) {
    phaseNameEn = 'Waning Gibbous';
    phaseNameHi = 'कृष्ण पक्ष (घटता चंद्रमा)';
  } else if (fraction < 0.78) {
    phaseNameEn = 'Last Quarter';
    phaseNameHi = 'कृष्ण अष्टमी (अर्ध चंद्र)';
  } else {
    phaseNameEn = 'Waning Crescent';
    phaseNameHi = 'अमावस्या की ओर घटता चंद्रमा';
  }

  const stargazingEn =
    illuminationPct <= 25
      ? 'Prime dark skies over Bera granite hills for Milky Way & astrophotography.'
      : illuminationPct <= 65
        ? 'Balanced moonlight — good for star trails and moonlit silhouette hills.'
        : 'Bright moonlit granite ridges — natural night visibility across Jawai hills.';

  const stargazingHi =
    illuminationPct <= 25
      ? 'बेरा की पहाड़ियों पर तारों और मिल्की-वे फ़ोटोग्राफ़ी के लिए सर्वोत्तम अंधेरा आकाश।'
      : illuminationPct <= 65
        ? 'संतुलित चांदनी — स्टार ट्रेल्स और पहाड़ी सिल्हूट फ़ोटो के लिए अच्छा समय।'
        : 'तेज़ चांदनी रात — जवाई की ग्रेनाइट चट्टानों पर प्राकृतिक रोशनी का सुंदर दृश्य।';

  return {
    phaseNameEn,
    phaseNameHi,
    illuminationPct,
    ageDays: Math.round(ageDays * 10) / 10,
    stargazingEn,
    stargazingHi,
  };
}

export interface SunWindowEstimate {
  sunriseMinutesIst: number;
  sunsetMinutesIst: number;
}

/**
 * Offline fallback approximation of Sunrise & Sunset at Jawai Dam (25.0938N, 73.1518E, IST UTC+5:30).
 * Replaced automatically with exact Open-Meteo daily sunrise/sunset when online.
 */
export function estimateJawaiSunMinutesIst(date: Date): SunWindowEstimate {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / 86400000);
  // Solar declination approximation
  const declRad = (23.44 * Math.PI) / 180 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
  const latRad = (JAWAI_DAM_SPECS.lat * Math.PI) / 180;
  const cosH = Math.max(-1, Math.min(1, -Math.tan(latRad) * Math.tan(declRad)));
  const halfDayHours = (Math.acos(cosH) * 180) / Math.PI / 15;
  // Solar noon at 73.1518°E relative to IST meridian 82.5°E is ~12:37 IST
  const solarNoonMinutes = 12 * 60 + 37;
  const sunriseMinutesIst = Math.round(solarNoonMinutes - halfDayHours * 60);
  const sunsetMinutesIst = Math.round(solarNoonMinutes + halfDayHours * 60);
  return { sunriseMinutesIst, sunsetMinutesIst };
}

export function formatMinutesAsClock(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export function parseIsoTimeToMinutes(isoDateTime: string): number | null {
  const match = isoDateTime.match(/T(\d{2}):(\d{2})/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}
