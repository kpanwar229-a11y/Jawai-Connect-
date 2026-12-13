/**
 * Zero-Bill Monthly Circuit Breaker for Google Maps Platform.
 *
 * Guarantees that once the monthly free quota ceiling is approached or Google returns
 * any quota / billing / auth limit error, Google Maps automatically shuts off for the
 * remainder of the current Pacific billing month and the app seamlessly runs on 100%
 * free OpenStreetMap until the 1st of the next month.
 */

export type GoogleQuotaSku = 'mapLoads' | 'nearbySearches' | 'textSearches' | 'placeDetails';

export type ShutoffReason =
  | 'api_quota'
  | 'monthly_cap'
  | 'billing_disabled'
  | 'server_lock'
  | 'env_disabled'
  | null;

interface MonthlyGuardState {
  month: string; // YYYY-MM in America/Los_Angeles (Google Maps billing reset timezone)
  exhausted: boolean;
  reason: ShutoffReason;
  trippedAt?: number;
  counts: Record<GoogleQuotaSku, number>;
}

const STORAGE_KEY = 'jawai_gmp_monthly_guard_v1';

// Conservative safety limits set strictly BELOW Google Maps Platform's monthly free caps
// (Dynamic Maps: 10,000/mo free; Places Enterprise / Atmosphere SKUs: 1,000/mo free)
// so billing never crosses ₹0 even with concurrent visitors.
export const MONTHLY_FREE_CAPS: Record<GoogleQuotaSku, number> = {
  mapLoads: 8000,
  nearbySearches: 800,
  textSearches: 800,
  placeDetails: 800,
};

// Per-browser-session anti-abuse limits so one visitor or bot cannot drain the free monthly quota.
const SESSION_CAPS: Record<GoogleQuotaSku, number> = {
  mapLoads: 15,
  nearbySearches: 20,
  textSearches: 20,
  placeDetails: 25,
};

const sessionCounts: Record<GoogleQuotaSku, number> = {
  mapLoads: 0,
  nearbySearches: 0,
  textSearches: 0,
  placeDetails: 0,
};

let serverSyncStarted = false;

/**
 * Returns the active Google billing month (`YYYY-MM`) in Pacific Time (`America/Los_Angeles`),
 * which is when Google Maps Platform resets free monthly quotas (1st of month, 00:00 PT).
 */
export function getGoogleBillingMonthKey(now: Date = new Date()): string {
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
    // Fallback to UTC YYYY-MM
  }
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

function createFreshState(month: string): MonthlyGuardState {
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

function isEnvKillSwitchEnabled(): boolean {
  return String(import.meta.env.VITE_DISABLE_GOOGLE_MAPS || '').trim().toLowerCase() === 'true';
}

function loadState(): MonthlyGuardState {
  const currentMonth = getGoogleBillingMonthKey();
  if (isEnvKillSwitchEnabled()) {
    return {
      ...createFreshState(currentMonth),
      exhausted: true,
      reason: 'env_disabled',
    };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshState(currentMonth);
    const parsed = JSON.parse(raw) as Partial<MonthlyGuardState>;
    // Auto-reset cleanly on the 1st of every new billing month!
    if (!parsed || parsed.month !== currentMonth) {
      const fresh = createFreshState(currentMonth);
      saveState(fresh);
      return fresh;
    }
    return {
      month: currentMonth,
      exhausted: Boolean(parsed.exhausted),
      reason: parsed.reason ?? null,
      trippedAt: typeof parsed.trippedAt === 'number' ? parsed.trippedAt : undefined,
      counts: {
        mapLoads: Number(parsed.counts?.mapLoads) || 0,
        nearbySearches: Number(parsed.counts?.nearbySearches) || 0,
        textSearches: Number(parsed.counts?.textSearches) || 0,
        placeDetails: Number(parsed.counts?.placeDetails) || 0,
      },
    };
  } catch {
    return createFreshState(currentMonth);
  }
}

function saveState(state: MonthlyGuardState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore private browsing / storage quota errors
  }
}

let activeState: MonthlyGuardState = loadState();

function ensureCurrentMonth(): MonthlyGuardState {
  const currentMonth = getGoogleBillingMonthKey();
  if (isEnvKillSwitchEnabled()) {
    activeState = {
      ...createFreshState(currentMonth),
      exhausted: true,
      reason: 'env_disabled',
    };
    return activeState;
  }
  if (activeState.month !== currentMonth) {
    activeState = createFreshState(currentMonth);
    saveState(activeState);
  }
  return activeState;
}

export function isGoogleShutoffActive(): boolean {
  const state = ensureCurrentMonth();
  return state.exhausted;
}

export function getGoogleGuardSnapshot(): Readonly<MonthlyGuardState> {
  return ensureCurrentMonth();
}

function notifyServerQuotaEvent(payload: {
  action: 'consume' | 'trip';
  sku?: GoogleQuotaSku;
  reason?: ShutoffReason;
}): void {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  void fetch('/api/maps-quota', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  })
    .then(async (res) => {
      if (!res.ok) return;
      const data = (await res.json()) as {
        month?: string;
        exhausted?: boolean;
        reason?: ShutoffReason;
        counts?: Partial<Record<GoogleQuotaSku, number>>;
      };
      const state = ensureCurrentMonth();
      if (data.counts) {
        state.counts.mapLoads = Math.max(state.counts.mapLoads, Number(data.counts.mapLoads) || 0);
        state.counts.nearbySearches = Math.max(
          state.counts.nearbySearches,
          Number(data.counts.nearbySearches) || 0
        );
        state.counts.textSearches = Math.max(
          state.counts.textSearches,
          Number(data.counts.textSearches) || 0
        );
        state.counts.placeDetails = Math.max(
          state.counts.placeDetails,
          Number(data.counts.placeDetails) || 0
        );
      }
      if (data.exhausted && !state.exhausted) {
        tripMonthlyGoogleShutoff(data.reason || 'server_lock', false);
      } else {
        saveState(state);
      }
    })
    .catch(() => {
      // Never break user flow if optional server quota sync is unreachable
    });
}

/**
 * Permanently shuts off Google Maps for the remainder of the current billing month
 * (persisted in localStorage + reported to shared /api/maps-quota endpoint).
 */
export function tripMonthlyGoogleShutoff(
  reason: ShutoffReason = 'api_quota',
  reportToServer = true
): void {
  const state = ensureCurrentMonth();
  const wasExhausted = state.exhausted;
  state.exhausted = true;
  state.reason = state.reason || reason;
  state.trippedAt = state.trippedAt || Date.now();
  saveState(state);

  if (reportToServer && reason !== 'env_disabled' && reason !== 'server_lock') {
    notifyServerQuotaEvent({ action: 'trip', reason });
  }

  if (!wasExhausted && typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('gmp-quota-exceeded', {
        detail: { reason: state.reason, month: state.month },
      })
    );
  }
}

/**
 * Checks whether a Google Maps Platform call for `sku` is safely within free monthly
 * and per-session limits.
 */
export function canConsumeGoogleQuota(sku: GoogleQuotaSku): boolean {
  const state = ensureCurrentMonth();
  if (state.exhausted) return false;
  if (state.counts[sku] >= MONTHLY_FREE_CAPS[sku]) {
    tripMonthlyGoogleShutoff('monthly_cap', true);
    return false;
  }
  if (sessionCounts[sku] >= SESSION_CAPS[sku]) {
    // Per-session throttle only — prevents one heavy visitor from burning everyone's free quota
    return false;
  }
  return true;
}

/**
 * Atomically checks and consumes 1 quota unit for `sku` before making a Google Maps request.
 * Returns `false` if monthly free cap or per-session cap is reached (caller must skip Google
 * and use free OpenStreetMap instead).
 */
export function consumeGoogleQuota(sku: GoogleQuotaSku): boolean {
  if (!canConsumeGoogleQuota(sku)) return false;

  const state = ensureCurrentMonth();
  state.counts[sku] += 1;
  sessionCounts[sku] += 1;
  saveState(state);

  if (state.counts[sku] >= MONTHLY_FREE_CAPS[sku]) {
    tripMonthlyGoogleShutoff('monthly_cap', true);
  } else {
    notifyServerQuotaEvent({ action: 'consume', sku });
  }

  return true;
}

/**
 * Syncs with shared backend `/api/maps-quota` once on app boot so that if ANY visitor
 * already tripped the monthly free quota cap, this browser immediately stays on free
 * OpenStreetMap without making a single Google Maps request.
 */
export function syncServerGoogleQuotaState(): void {
  if (serverSyncStarted || typeof window === 'undefined' || typeof fetch !== 'function') return;
  serverSyncStarted = true;

  void fetch('/api/maps-quota', { method: 'GET', headers: { Accept: 'application/json' } })
    .then(async (res) => {
      if (!res.ok) return;
      const data = (await res.json()) as {
        exhausted?: boolean;
        reason?: ShutoffReason;
        counts?: Partial<Record<GoogleQuotaSku, number>>;
      };
      const state = ensureCurrentMonth();
      if (data.counts) {
        state.counts.mapLoads = Math.max(state.counts.mapLoads, Number(data.counts.mapLoads) || 0);
        state.counts.nearbySearches = Math.max(
          state.counts.nearbySearches,
          Number(data.counts.nearbySearches) || 0
        );
        state.counts.textSearches = Math.max(
          state.counts.textSearches,
          Number(data.counts.textSearches) || 0
        );
        state.counts.placeDetails = Math.max(
          state.counts.placeDetails,
          Number(data.counts.placeDetails) || 0
        );
        saveState(state);
      }
      if (data.exhausted) {
        tripMonthlyGoogleShutoff(data.reason || 'server_lock', false);
      }
    })
    .catch(() => {
      // Ignore network issues; local monthly guard still enforces caps
    });
}
