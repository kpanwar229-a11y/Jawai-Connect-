type QuotaSku = 'mapLoads' | 'placesSearch' | 'placeDetails';

interface SharedQuotaState {
  month: string;
  day: string;
  exhausted: boolean;
  dailyExhausted: boolean;
  reason: string | null;
  counts: Record<QuotaSku, number>;
  dailyCounts: Record<QuotaSku, number>;
}

// Strict monthly free-tier hard caps:
// - Google Map loads: 9,800 / month
// - Places Search (Nearby / Text combined): 800 / month
// - Place Details (View Info): 800 / month
const SERVER_MONTHLY_CAPS: Record<QuotaSku, number> = {
  mapLoads: 9800,
  placesSearch: 800,
  placeDetails: 800,
};

// Strict daily free-tier hard caps (auto-reset every day at midnight Pacific):
// - Google Map loads: 320 / day
// - Places Search (Nearby / Text combined): 30 / day
// - Place Details (View Info): 30 / day
const SERVER_DAILY_CAPS: Record<QuotaSku, number> = {
  mapLoads: 320,
  placesSearch: 30,
  placeDetails: 30,
};

const VALID_SKUS = new Set<string>(['mapLoads', 'placesSearch', 'placeDetails']);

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

function createZeroCounts(): Record<QuotaSku, number> {
  return {
    mapLoads: 0,
    placesSearch: 0,
    placeDetails: 0,
  };
}

function createFreshServerState(month: string, day: string): SharedQuotaState {
  return {
    month,
    day,
    exhausted: false,
    dailyExhausted: false,
    reason: null,
    counts: createZeroCounts(),
    dailyCounts: createZeroCounts(),
  };
}

const initialParts = getPacificDateParts();
let sharedState: SharedQuotaState = createFreshServerState(initialParts.month, initialParts.day);

function getActiveState(): SharedQuotaState {
  const { month, day } = getPacificDateParts();
  if (sharedState.month !== month) {
    // Auto-reset monthly + daily counters on 1st of new billing month
    sharedState = createFreshServerState(month, day);
  } else if (sharedState.day !== day) {
    // Auto-reset daily counters & daily lock at midnight Pacific
    sharedState.day = day;
    sharedState.dailyCounts = createZeroCounts();
    sharedState.dailyExhausted = false;
    if (!sharedState.exhausted && sharedState.reason === 'daily_cap') {
      sharedState.reason = null;
    }
  }

  if (String(process.env.DISABLE_GOOGLE_MAPS || '').trim().toLowerCase() === 'true') {
    return {
      ...sharedState,
      exhausted: true,
      reason: 'env_disabled',
    };
  }
  return sharedState;
}

function serializeState(state: SharedQuotaState) {
  return {
    month: state.month,
    day: state.day,
    exhausted: state.exhausted,
    dailyExhausted: state.dailyExhausted,
    reason: state.reason,
    counts: state.counts,
    dailyCounts: state.dailyCounts,
    caps: SERVER_MONTHLY_CAPS,
    dailyCaps: SERVER_DAILY_CAPS,
  };
}

export default async function handler(
  req: { method?: string; body?: unknown },
  res: {
    status: (code: number) => { json: (body: unknown) => void };
    setHeader?: (name: string, value: string) => void;
    json: (body: unknown) => void;
  }
) {
  res.setHeader?.('Cache-Control', 'no-store');

  const state = getActiveState();

  if (req.method === 'GET') {
    res.status(200).json(serializeState(state));
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
    action?: unknown;
    sku?: unknown;
    reason?: unknown;
  };

  if (body.action === 'trip') {
    const safeReason =
      typeof body.reason === 'string' && body.reason.length <= 40 ? body.reason : 'api_quota';
    sharedState.exhausted = true;
    sharedState.reason =
      sharedState.reason && sharedState.reason !== 'daily_cap' ? sharedState.reason : safeReason;
    res.status(200).json(serializeState(sharedState));
    return;
  }

  if (body.action === 'trip_daily') {
    sharedState.dailyExhausted = true;
    if (!sharedState.exhausted) {
      sharedState.reason = 'daily_cap';
    }
    res.status(200).json(serializeState(sharedState));
    return;
  }

  if (body.action === 'consume' && typeof body.sku === 'string' && VALID_SKUS.has(body.sku)) {
    const sku = body.sku as QuotaSku;
    if (!sharedState.exhausted && !sharedState.dailyExhausted) {
      sharedState.counts[sku] += 1;
      sharedState.dailyCounts[sku] += 1;

      if (sharedState.counts[sku] >= SERVER_MONTHLY_CAPS[sku]) {
        sharedState.exhausted = true;
        sharedState.reason = 'monthly_cap';
      } else if (sharedState.dailyCounts[sku] >= SERVER_DAILY_CAPS[sku]) {
        sharedState.dailyExhausted = true;
        sharedState.reason = 'daily_cap';
      }
    }
    res.status(200).json(serializeState(sharedState));
    return;
  }

  res.status(400).json({ error: 'Invalid quota action' });
}
