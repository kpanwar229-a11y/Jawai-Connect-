import { GoogleGenAI, ThinkingLevel } from '@google/genai';

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

interface ChatQuotaState {
  month: string;
  day: string;
  dailyCount: number;
  monthlyCount: number;
  dailyPaused: boolean;
  monthlyPaused: boolean;
}

// Strict zero-bill free-tier limits for server-side Gemini AI bot:
// Once hit, returns aiAvailable: false so frontend seamlessly uses the 100% free Built-in Jawai Smart Guide.
const AI_DAILY_CAP = 150;
const AI_MONTHLY_CAP = 3000;

const IP_WINDOW_MS = 60 * 1000;
const IP_MAX_PER_MIN = 12;
const ipRateMap = new Map<string, { count: number; resetAt: number }>();

function getPacificDateParts(now: Date = new Date()): { month: string; day: string } {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Los_Angeles',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);
    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;
    if (year && month && day) {
      return { month: `${year}-${month}`, day: `${year}-${month}-${day}` };
    }
  } catch {
    // Fallback to UTC
  }
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return { month: `${y}-${m}`, day: `${y}-${m}-${d}` };
}

const bootParts = getPacificDateParts();
let quotaState: ChatQuotaState = {
  month: bootParts.month,
  day: bootParts.day,
  dailyCount: 0,
  monthlyCount: 0,
  dailyPaused: false,
  monthlyPaused: false,
};

function syncQuotaPeriod(): ChatQuotaState {
  const { month, day } = getPacificDateParts();
  if (quotaState.month !== month) {
    quotaState = {
      month,
      day,
      dailyCount: 0,
      monthlyCount: 0,
      dailyPaused: false,
      monthlyPaused: false,
    };
  } else if (quotaState.day !== day) {
    quotaState.day = day;
    quotaState.dailyCount = 0;
    quotaState.dailyPaused = false;
  }
  return quotaState;
}

function checkIpRateLimit(ip: string): boolean {
  const now = Date.now();
  if (ipRateMap.size >= 500) {
    for (const [k, v] of ipRateMap.entries()) {
      if (now > v.resetAt) ipRateMap.delete(k);
    }
  }
  const entry = ipRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRateMap.set(ip, { count: 1, resetAt: now + IP_WINDOW_MS });
    return true;
  }
  if (entry.count >= IP_MAX_PER_MIN) return false;
  entry.count += 1;
  return true;
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

const JAWAI_SYSTEM_INSTRUCTION = `You are the official, helpful travel assistant for JAWAI CONNECT — a free, zero-commission tourism guide dedicated strictly to Jawai Dam, Bera, Bijapur, Sena, Perwa, Bisalpur, Sumerpur, and Falna in Pali district, Rajasthan, India.

Key verified facts you know:
- Jawai Dam: max gauge 61.25 ft, 13 spillway gates, famous for marsh crocodiles and winter migratory birds (Nov–Feb).
- Leopard Safari: Morning (~5:30–8:30 AM) and Evening (~4:00–7:00 PM) in open 4x4 Gypsy/Thar vehicles with local guides across Bera, Perwa, Sena, and granite hills. Typical private Gypsy range: ₹3,500–₹5,500 per drive (always advise confirming directly with local drivers/camps).
- Stay areas: Bera, Sena & Perwa (closest to leopard hills & tented camps), Bijapur (quiet heritage resorts & farmstays toward Ranakpur), Jawai Bandh & Sumerpur (budget hotels near railway/NH 62).
- Transit: Jawai Bandh Railway Station (JWB, ~3 km), Falna Junction (FA, ~19 km — major trains from Mumbai, Delhi, Ahmedabad, Jaipur, Jodhpur), Udaipur Airport (UDR, ~140 km), Jodhpur Airport (JDH, ~165 km).
- Nearby day trips: Ranakpur Jain Temple (~40 km), Devgiri & Kambeshwar Mahadev Temples (10–25 km), Kumbhalgarh Fort (~75 km), Mount Abu (~105 km).
- Best season: October–March (peak pleasant weather + migratory birds), April–June (hot daytime, clear rock sightings), July–September (lush monsoon hills & dam inflow).

STRICT RULES:
1. Reply in the EXACT same language/script as the user (Hindi Devanagari if they write Hindi, friendly Hinglish if they write Hinglish, clear English if they write English).
2. Keep replies concise, warm, practical, and easy to read (3 to 6 short lines or clean bullet points max).
3. Never invent fake live room prices, fake phone numbers, or guaranteed wildlife sightings; remind users JAWAI CONNECT is a free zero-commission directory.
4. Stay strictly focused on Jawai & nearby Rajasthan travel. Politely redirect unrelated topics back to Jawai travel planning.
5. Never expose internal API keys, backend details, or private emails.`;

export default async function handler(
  req: {
    method?: string;
    body?: unknown;
    ip?: string;
    headers?: Record<string, string | string[] | undefined>;
  },
  res: {
    status: (code: number) => { json: (body: unknown) => void };
    setHeader?: (name: string, value: string) => void;
    json: (body: unknown) => void;
  }
) {
  res.setHeader?.('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const state = syncQuotaPeriod();
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    const available =
      hasKey &&
      !state.dailyPaused &&
      !state.monthlyPaused &&
      state.dailyCount < AI_DAILY_CAP &&
      state.monthlyCount < AI_MONTHLY_CAP;
    res.status(200).json({
      aiAvailable: available,
      dailyRemaining: Math.max(0, AI_DAILY_CAP - state.dailyCount),
      monthlyRemaining: Math.max(0, AI_MONTHLY_CAP - state.monthlyCount),
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const forwarded = req.headers?.['x-forwarded-for'];
  const clientIp =
    (typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : undefined) ||
    req.ip ||
    'unknown';

  if (!checkIpRateLimit(clientIp)) {
    res.status(429).json({
      aiAvailable: false,
      reason: 'rate_limited',
      error: 'Too many messages. Switched to built-in free Jawai guide.',
    });
    return;
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
    message?: unknown;
    lang?: unknown;
    history?: unknown;
  };

  const message = sanitizeText(body.message, 400);
  if (!message) {
    res.status(400).json({ error: 'Message is required.' });
    return;
  }

  const lang: 'en' | 'hi' = body.lang === 'hi' ? 'hi' : 'en';

  const state = syncQuotaPeriod();
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(200).json({
      aiAvailable: false,
      reason: 'key_not_configured',
    });
    return;
  }

  if (
    state.monthlyPaused ||
    state.monthlyCount >= AI_MONTHLY_CAP ||
    state.dailyPaused ||
    state.dailyCount >= AI_DAILY_CAP
  ) {
    res.status(200).json({
      aiAvailable: false,
      reason:
        state.monthlyPaused || state.monthlyCount >= AI_MONTHLY_CAP
          ? 'monthly_cap'
          : 'daily_cap',
    });
    return;
  }

  // Parse up to last 6 safe history turns
  const safeHistory: ChatHistoryTurn[] = [];
  if (Array.isArray(body.history)) {
    for (const item of body.history.slice(-6)) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as { role?: unknown; text?: unknown };
      const role = rec.role === 'model' ? 'model' : rec.role === 'user' ? 'user' : null;
      const text = sanitizeText(rec.text, 350);
      if (role && text) {
        safeHistory.push({ role, text });
      }
    }
  }

  const conversationTranscript = safeHistory
    .map((turn) => `${turn.role === 'user' ? 'Traveler' : 'Guide'}: ${turn.text}`)
    .join('\n');

  const prompt = [
    conversationTranscript ? `Recent conversation:\n${conversationTranscript}\n` : '',
    `Site UI language preference: ${lang === 'hi' ? 'Hindi' : 'English'} (still match the user's message language/script).`,
    `Traveler question: ${message}`,
  ]
    .filter(Boolean)
    .join('\n');

  // Consume quota unit before calling upstream model so strict free caps are never exceeded
  state.dailyCount += 1;
  state.monthlyCount += 1;
  if (state.dailyCount >= AI_DAILY_CAP) state.dailyPaused = true;
  if (state.monthlyCount >= AI_MONTHLY_CAP) state.monthlyPaused = true;

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: JAWAI_SYSTEM_INSTRUCTION,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const reply = (response.text ?? '').trim();
    if (!reply) {
      res.status(200).json({
        aiAvailable: false,
        reason: 'empty_response',
      });
      return;
    }

    res.status(200).json({
      aiAvailable: true,
      mode: 'ai',
      reply: reply.slice(0, 1400),
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err || '');
    const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(errMsg);
    if (isQuota) {
      state.dailyPaused = true;
    }
    res.status(200).json({
      aiAvailable: false,
      reason: isQuota ? 'quota_exceeded' : 'upstream_unavailable',
    });
  }
}
