type QuotaSku = 'mapLoads' | 'nearbySearches' | 'textSearches' | 'placeDetails';

interface SharedQuotaState {
  month: string;
  exhausted: boolean;
  reason: string | null;
  counts: Record<QuotaSku, number>;
}

// Conservative monthly hard caps strictly below Google Maps Platform's free monthly tier
const SERVER_MONTHLY_CAPS: Record<QuotaSku, number> = {
  mapLoads: 8000,
  nearbySearches: 800,
  textSearches: 800,
  placeDetails: 800,
};

const VALID_SKUS = new Set<string>(['mapLoads', 'nearbySearches', 'textSearches', 'placeDetails']);

function getBillingMonthKey(now: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Los_Angeles',
      year: 'numeric',
      month: '2-digit',
    }).formatToParts(now);
    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    if (year && month) return `${year}-${month}`;
  } catch {
    // Fallback to UTC
  }
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

function createFreshServerState(month: string): SharedQuotaState {
  return {
    month,
    exhausted: false,
    reason: null,
    counts: {
      mapLoads: 0,
      nearbySearches: 0,
      textSearches: 0,
      placeDetails: 0,
    },
  };
}

let sharedState: SharedQuotaState = createFreshServerState(getBillingMonthKey());

function getActiveState(): SharedQuotaState {
  const currentMonth = getBillingMonthKey();
  if (sharedState.month !== currentMonth) {
    sharedState = createFreshServerState(currentMonth);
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
    res.status(200).json({
      month: state.month,
      exhausted: state.exhausted,
      reason: state.reason,
      counts: state.counts,
      caps: SERVER_MONTHLY_CAPS,
    });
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
    sharedState.reason = sharedState.reason || safeReason;
    res.status(200).json({
      month: sharedState.month,
      exhausted: true,
      reason: sharedState.reason,
      counts: sharedState.counts,
      caps: SERVER_MONTHLY_CAPS,
    });
    return;
  }

  if (body.action === 'consume' && typeof body.sku === 'string' && VALID_SKUS.has(body.sku)) {
    const sku = body.sku as QuotaSku;
    if (!sharedState.exhausted) {
      sharedState.counts[sku] += 1;
      if (sharedState.counts[sku] >= SERVER_MONTHLY_CAPS[sku]) {
        sharedState.exhausted = true;
        sharedState.reason = 'monthly_cap';
      }
    }
    res.status(200).json({
      month: sharedState.month,
      exhausted: sharedState.exhausted,
      reason: sharedState.reason,
      counts: sharedState.counts,
      caps: SERVER_MONTHLY_CAPS,
    });
    return;
  }

  res.status(400).json({ error: 'Invalid quota action' });
}
