import { GoogleGenAI } from '@google/genai';

interface QuotaState {
  month: string;
  day: string;
  dailyCount: number;
  monthlyCount: number;
  dailyPaused: boolean;
  monthlyPaused: boolean;
}

// Strict zero-bill safety limits for server-side Gemini Vision identification:
const AI_ID_DAILY_CAP = 50;
const AI_ID_MONTHLY_CAP = 800;

const IP_WINDOW_MS = 60 * 1000;
const IP_MAX_PER_MIN = 6;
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
let quotaState: QuotaState = {
  month: bootParts.month,
  day: bootParts.day,
  dailyCount: 0,
  monthlyCount: 0,
  dailyPaused: false,
  monthlyPaused: false,
};

function syncQuotaPeriod(): QuotaState {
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
  if (ipRateMap.size >= 400) {
    for (const [key, entry] of ipRateMap.entries()) {
      if (now > entry.resetAt) ipRateMap.delete(key);
    }
    if (ipRateMap.size >= 400) {
      const oldest = ipRateMap.keys().next().value;
      if (oldest !== undefined) ipRateMap.delete(oldest);
    }
  }
  const existing = ipRateMap.get(ip);
  if (!existing || now > existing.resetAt) {
    ipRateMap.set(ip, { count: 1, resetAt: now + IP_WINDOW_MS });
    return true;
  }
  if (existing.count >= IP_MAX_PER_MIN) return false;
  existing.count += 1;
  return true;
}

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BASE64_LENGTH = 3_500_000; // ~2.6 MB binary max

function hasMatchingImageMagicBytes(base64Data: string, mimeType: string): boolean {
  try {
    const sample = Buffer.from(base64Data.replace(/\s+/g, '').slice(0, 24), 'base64');
    if (mimeType === 'image/jpeg') {
      return sample.length >= 3 && sample[0] === 0xff && sample[1] === 0xd8 && sample[2] === 0xff;
    }
    if (mimeType === 'image/png') {
      return (
        sample.length >= 8 &&
        sample[0] === 0x89 &&
        sample[1] === 0x50 &&
        sample[2] === 0x4e &&
        sample[3] === 0x47 &&
        sample[4] === 0x0d &&
        sample[5] === 0x0a &&
        sample[6] === 0x1a &&
        sample[7] === 0x0a
      );
    }
    if (mimeType === 'image/webp') {
      return (
        sample.length >= 12 &&
        sample.subarray(0, 4).toString('ascii') === 'RIFF' &&
        sample.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    }
    return false;
  } catch {
    return false;
  }
}

function sanitizeOutputField(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

const IDENTIFY_SYSTEM_INSTRUCTION = `You are a wildlife naturalist specializing in Jawai Leopard Hills, Bera, Jawai Dam, and southern Rajasthan (Aravalli granite hills).
Analyze the uploaded photograph carefully and return strictly structured JSON identifying the primary wild animal, bird, reptile, amphibian, plant, landscape feature, or animal track visible.
- Write in clear, polished International English tailored for travelers from the USA, UK, Canada, Australia, and Europe.
- If the image clearly does NOT contain wildlife, nature, tracks, or a Jawai-like landscape (e.g., selfie, receipt, indoor room), set speciesName to "No wildlife detected", category to "Other", confidence to "low", foundInJawai to "Unclear", and explain gently in summary.
- Be honest about uncertainty; never fabricate exact rare species identifications when blurry or obscured.
- Keep descriptions concise, accurate, and respectful of wildlife ethics (do not suggest approaching animals closely).`;

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    speciesName: { type: 'string', description: 'Common English name of the species or feature.' },
    scientificName: { type: 'string', description: 'Scientific binomial name, or empty string if not applicable.' },
    category: {
      type: 'string',
      description: 'One of: Mammal, Bird, Reptile, Track / Sign, Landscape / Flora, Other.',
    },
    confidence: {
      type: 'string',
      description: 'One of: high, medium, low.',
    },
    foundInJawai: {
      type: 'string',
      description: 'One of: Yes (Common in Jawai), Yes (Seasonal in Jawai), Occasionally, Unlikely in Jawai, Unclear.',
    },
    summary: { type: 'string', description: 'Concise 2-3 sentence naturalist description of what is visible.' },
    funFact: { type: 'string', description: 'One memorable ecological or behavioral fact.' },
    viewingTip: { type: 'string', description: 'Best season, habitat, or time of day to observe this species in Jawai.' },
    safetyNote: { type: 'string', description: 'Brief ethical viewing distance or safety reminder.' },
  },
  required: [
    'speciesName',
    'scientificName',
    'category',
    'confidence',
    'foundInJawai',
    'summary',
    'funFact',
    'viewingTip',
    'safetyNote',
  ],
};

export default async function handler(req: any, res: any) {
  res.setHeader?.('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const state = syncQuotaPeriod();
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    const available =
      Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY') &&
      !state.dailyPaused &&
      !state.monthlyPaused &&
      state.dailyCount < AI_ID_DAILY_CAP &&
      state.monthlyCount < AI_ID_MONTHLY_CAP;
    res.status(200).json({
      available,
      dailyRemaining: Math.max(0, AI_ID_DAILY_CAP - state.dailyCount),
      dailyCap: AI_ID_DAILY_CAP,
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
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
      error: 'Too many photo checks right now. Please wait a minute and try again.',
      reason: 'rate_limited',
    });
    return;
  }

  const state = syncQuotaPeriod();
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(503).json({
      error: 'Photo identification service is not configured right now.',
      reason: 'key_not_configured',
    });
    return;
  }

  if (
    state.monthlyPaused ||
    state.monthlyCount >= AI_ID_MONTHLY_CAP ||
    state.dailyPaused ||
    state.dailyCount >= AI_ID_DAILY_CAP
  ) {
    res.status(429).json({
      error: 'Today’s free photo identification quota has been reached. Please try again tomorrow.',
      reason: state.monthlyPaused || state.monthlyCount >= AI_ID_MONTHLY_CAP ? 'monthly_cap' : 'daily_cap',
    });
    return;
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
    imageBase64?: unknown;
    mimeType?: unknown;
    userNote?: unknown;
  };

  const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    res.status(400).json({ error: 'Please upload a valid JPG, PNG, or WebP photograph.' });
    return;
  }

  const rawBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const cleanedBase64 = rawBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
  if (!cleanedBase64 || cleanedBase64.length > MAX_BASE64_LENGTH) {
    res.status(400).json({ error: 'Image is missing or too large. Please upload a photo under 2.5 MB.' });
    return;
  }

  if (!/^[A-Za-z0-9+/=\s]+$/.test(cleanedBase64) || !hasMatchingImageMagicBytes(cleanedBase64, mimeType)) {
    res.status(400).json({ error: 'Invalid image file content. Please upload a real JPG, PNG, or WebP photograph.' });
    return;
  }

  const userNote =
    typeof body.userNote === 'string'
      ? body.userNote.replace(/\s+/g, ' ').trim().slice(0, 180)
      : '';

  // Consume quota before calling model so caps are strictly respected
  state.dailyCount += 1;
  state.monthlyCount += 1;
  if (state.dailyCount >= AI_ID_DAILY_CAP) state.dailyPaused = true;
  if (state.monthlyCount >= AI_ID_MONTHLY_CAP) state.monthlyPaused = true;

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const promptText = userNote
      ? `Identify the wildlife, bird, reptile, track, or landscape feature in this photo from Jawai / Rajasthan. Traveler note: "${userNote}".`
      : 'Identify the wildlife, bird, reptile, track, or landscape feature in this photo from Jawai / Rajasthan.';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: IDENTIFY_SYSTEM_INSTRUCTION,
      input: [
        {
          type: 'image',
          mime_type: mimeType,
          data: cleanedBase64,
        },
        {
          type: 'text',
          text: promptText,
        },
      ],
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: RESPONSE_SCHEMA,
      },
      store: false,
    });

    const jsonText = (interaction.output_text ?? '').trim();
    if (!jsonText) {
      res.status(502).json({
        error: 'Could not read a valid identification from this image. Please try another clear photo.',
      });
      return;
    }

    const rawParsed = JSON.parse(jsonText) as Record<string, unknown>;
    const sanitizedResult = {
      speciesName: sanitizeOutputField(rawParsed.speciesName, 120) || 'Unclear',
      scientificName: sanitizeOutputField(rawParsed.scientificName, 120),
      category: sanitizeOutputField(rawParsed.category, 40) || 'Other',
      confidence: sanitizeOutputField(rawParsed.confidence, 20) || 'low',
      foundInJawai: sanitizeOutputField(rawParsed.foundInJawai, 60) || 'Unclear',
      summary: sanitizeOutputField(rawParsed.summary, 600),
      funFact: sanitizeOutputField(rawParsed.funFact, 320),
      viewingTip: sanitizeOutputField(rawParsed.viewingTip, 320),
      safetyNote: sanitizeOutputField(rawParsed.safetyNote, 280),
    };
    res.status(200).json({
      result: sanitizedResult,
      dailyRemaining: Math.max(0, AI_ID_DAILY_CAP - state.dailyCount),
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err || '');
    const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(errMsg);
    if (isQuota) {
      state.dailyPaused = true;
    }
    res.status(isQuota ? 429 : 502).json({
      error: isQuota
        ? 'Free photo identification limit reached temporarily. Please try again later.'
        : 'Photo identification is temporarily unavailable. Please try again shortly.',
      reason: isQuota ? 'quota_exceeded' : 'upstream_unavailable',
    });
  }
}
