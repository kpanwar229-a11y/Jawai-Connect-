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
    if (ipRateMap.size >= 500) {
      const oldest = ipRateMap.keys().next().value;
      if (oldest !== undefined) ipRateMap.delete(oldest);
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

const JAWAI_SYSTEM_INSTRUCTION = `You are the official international travel concierge for JAWAI CONNECT — an independent English travel guide to Jawai Leopard Hills, Bera, Jawai Dam, Sena, Perwa, Bisalpur, and Bijapur in Rajasthan, India, tailored specifically for overseas travelers from the USA, UK, Canada, Australia, and Europe.

Key verified facts you know:
- Jawai Leopard Sanctuary: Billion-year-old granite hills where free-roaming Indian leopards coexist peacefully with Rabari pastoralists. No rigid fenced park-gate lotteries.
- Private 4x4 Leopard Safari: Morning (~5:30–8:30 AM) and Evening (~3:30–6:30 PM) in open 4x4 Maruti Gypsy vehicles with local trackers. Typical private vehicle range is ~$45–$65 USD (£35–£50 GBP / ₹3,500–₹5,500 INR) per drive if hired independently, or bundled at luxury tented camps.
- Stay zones: Bera & Perwa (marquee luxury tented camps & granite-view boutique lodges), Sena & Bijapur (quiet heritage estates toward Ranakpur), Jawai Bandh & Sumerpur (practical town hotels & ATMs).
- International access: Fly into New Delhi (DEL) or Mumbai (BOM), take a short domestic flight to Udaipur (UDR, ~3–3.5 hrs private car via Ranakpur Jain Temple) or Jodhpur (JDH, ~3–3.5 hrs via NH 62), or connect from Ahmedabad (AMD, ~5 hrs). Falna Junction (FA, ~25 km) is the main express rail hub.
- Ideal trip length: 2 to 3 nights as a wildlife stopover between Udaipur and Jodhpur on a 10–14 day Rajasthan private tour.
- Best season: October–March (pleasant 72–82°F / 22–28°C days, crisp 43–54°F / 6–12°C safari dawns, plus winter flamingos & migratory birds at Jawai Dam). Open year-round including monsoon (July–September).
- Practical overseas notes: Safe & welcoming for families and solo female travelers; arrange pre-booked private airport transfers and daylight rural arrivals; Indian e-Visa required for most overseas passports.

STRICT RULES:
1. Always respond in warm, polished International English tailored for travelers from the USA, UK, Canada, Australia, and Europe. Give temperatures in both °F and °C, and indicative costs in USD (plus approximate GBP/AUD/INR when helpful).
2. Keep replies concise, practical, and easy to scan (3 to 6 short lines or clean bullet points max).
3. Never invent fake live room prices, fake phone numbers, or guaranteed wildlife sightings; remind guests JAWAI CONNECT is an independent travel guide.
4. Stay strictly focused on Jawai & connected Rajasthan travel (Udaipur, Jodhpur, Ranakpur, Kumbhalgarh, Jaipur). Politely redirect unrelated topics back to planning a Jawai trip.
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
  const firstForwarded = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const clientIp =
    (typeof firstForwarded === 'string' ? firstForwarded.split(',')[0]?.trim().slice(0, 64) : undefined) ||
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
    history?: unknown;
  };

  const message = sanitizeText(body.message, 400);
  if (!message) {
    res.status(400).json({ error: 'Message is required.' });
    return;
  }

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
    'Respond strictly in International English.',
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
