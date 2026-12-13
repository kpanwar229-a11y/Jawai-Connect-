/**
 * Zero-Bill Daily + Monthly Circuit Breaker for Google Maps Platform.
 *
 * Enforces strict free-tier caps:
 * - Google Map loads: 320 / day · 9,800 / month
 * - Places Search (Nearby / Text combined): 30 / day · 800 / month
 * - Place Details (View Info): 30 / day · 800 / month
 *
 * Behavior:
 * - If any daily cap is reached: Google Maps pauses for the rest of the day and all
 *   searches run 100% on free OpenStreetMap; automatically resumes the next day.
 * - If any monthly cap is reached (or Google returns a quota/billing/auth error):
 *   Google Maps pauses for the rest of the Pacific billing month (`YYYY-MM`) and
 *   automatically resumes on the 1st of the next month.
 */

export type GoogleQuotaSku = 'mapLoads' | 'placesSearch' | 'placeDetails';

export type ShutoffReason =
  | 'daily_cap'
  | 'monthly_cap'
  | 'api_quota'
  | 'billing_disabled'
  | 'server_lock'
  | 'env_disabled'
  | null;

interface QuotaGuardState {
  month: string; // YYYY-MM in America/Los_Angeles
  day: string; // YYYY-MM-DD in America/Los_Angeles
  exhausted: boolean; // Locked for the full month
  dailyExhausted: boolean; // Locked for today only (auto-resets tomorrow)
  reason: ShutoffReason;
  trippedAt?: number;
  counts: Record<GoogleQuotaSku, number>; // Monthly counts
  dailyCounts: Record<GoogleQuotaSku, number>; // Daily counts
}

const STORAGE_KEY = 'jawai_gmp_quota_guard_v4';

export const MONTHLY_FREE_CAPS: Record<GoogleQuotaSku, number> = {
  mapLoads: 9800,
  placesSearch: 800,
  placeDetails: 800,
};

export const DAILY_FREE_CAPS: Record<GoogleQuotaSku, number> = {
  mapLoads: 320,
  placesSearch: 30,
  placeDetails: 30,
};

// Per-browser-session anti-abuse limits so one visitor or bot cannot exhaust the day's quota.
const SESSION_CAPS: Record<GoogleQuotaSku, number> = {
  mapLoads: 20,
  placesSearch: 15,
  placeDetails: 15,
};

const sessionCounts: Record<GoogleQuotaSku, number> = {
  mapLoads: 0,
  placesSearch: 0,
  placeDetails: 0,
};

let serverSyncDayKey = '';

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

export function getGoogleBillingMonthKey(now: Date = new Date()): string {
  return getPacificDateParts(now).month;
}

export function getGoogleBillingDayKey(now: Date = new Date()): string {
  return getPacificDateParts(now).day;
}

function createZeroCounts(): Record<GoogleQuotaSku, number> {
  return {
    mapLoads: 0,
    placesSearch: 0,
    placeDetails: 0,
  };
}

function createFreshState(month: string, day: string): QuotaGuardState {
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

function isEnvKillSwitchEnabled(): boolean {
  return String(import.meta.env.VITE_DISABLE_GOOGLE_MAPS || '').trim().toLowerCase() === 'true';
}

function loadState(): QuotaGuardState {
  const { month, day } = getPacificDateParts();
  if (isEnvKillSwitchEnabled()) {
    return {
      ...createFreshState(month, day),
      exhausted: true,
      reason: 'env_disabled',
    };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshState(month, day);
    const parsed = JSON.parse(raw) as Partial<QuotaGuardState>;

    // Auto-reset everything on the 1st of a new billing month
    if (!parsed || parsed.month !== month) {
      const fresh = createFreshState(month, day);
      saveState(fresh);
      return fresh;
    }

    const sameDay = parsed.day === day;
    const monthlyExhausted = Boolean(parsed.exhausted);
    const dailyExhausted = sameDay ? Boolean(parsed.dailyExhausted) : false;

    const restored: QuotaGuardState = {
      month,
      day,
      exhausted: monthlyExhausted,
      dailyExhausted,
      reason: monthlyExhausted
        ? (parsed.reason ?? 'monthly_cap')
        : dailyExhausted
          ? 'daily_cap'
          : null,
      trippedAt: typeof parsed.trippedAt === 'number' ? parsed.trippedAt : undefined,
      counts: {
        mapLoads: Number(parsed.counts?.mapLoads) || 0,
        placesSearch: Number(parsed.counts?.placesSearch) || 0,
        placeDetails: Number(parsed.counts?.placeDetails) || 0,
      },
      dailyCounts: sameDay
        ? {
            mapLoads: Number(parsed.dailyCounts?.mapLoads) || 0,
            placesSearch: Number(parsed.dailyCounts?.placesSearch) || 0,
            placeDetails: Number(parsed.dailyCounts?.placeDetails) || 0,
          }
        : createZeroCounts(),
    };

    if (!sameDay) {
      saveState(restored);
    }
    return restored;
  } catch {
    return createFreshState(month, day);
  }
}

function saveState(state: QuotaGuardState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore private browsing / storage quota errors
  }
}

let activeState: QuotaGuardState = loadState();

function ensureCurrentPeriod(): QuotaGuardState {
  const { month, day } = getPacificDateParts();
  if (isEnvKillSwitchEnabled()) {
    activeState = {
      ...createFreshState(month, day),
      exhausted: true,
      reason: 'env_disabled',
    };
    return activeState;
  }

  // New billing month -> full automatic reset
  if (activeState.month !== month) {
    activeState = createFreshState(month, day);
    sessionCounts.mapLoads = 0;
    sessionCounts.placesSearch = 0;
    sessionCounts.placeDetails = 0;
    serverSyncDayKey = '';
    saveState(activeState);
    return activeState;
  }

  // New day -> auto-reset daily counters & daily lock (monthly lock still respected if active)
  if (activeState.day !== day) {
    activeState.day = day;
    activeState.dailyCounts = createZeroCounts();
    activeState.dailyExhausted = false;
    if (!activeState.exhausted && activeState.reason === 'daily_cap') {
      activeState.reason = null;
    }
    sessionCounts.mapLoads = 0;
    sessionCounts.placesSearch = 0;
    sessionCounts.placeDetails = 0;
    serverSyncDayKey = '';
    saveState(activeState);
  }

  return activeState;
}

export function isGoogleShutoffActive(): boolean {
  const state = ensureCurrentPeriod();
  return state.exhausted || state.dailyExhausted;
}

export function getGoogleGuardSnapshot(): Readonly<QuotaGuardState> {
  return ensureCurrentPeriod();
}

function applyServerQuotaResponse(data: {
  exhausted?: boolean;
  dailyExhausted?: boolean;
  reason?: ShutoffReason;
  counts?: Partial<Record<GoogleQuotaSku, number>>;
  dailyCounts?: Partial<Record<GoogleQuotaSku, number>>;
}): void {
  const state = ensureCurrentPeriod();
  if (data.counts) {
    state.counts.mapLoads = Math.max(state.counts.mapLoads, Number(data.counts.mapLoads) || 0);
    state.counts.placesSearch = Math.max(
      state.counts.placesSearch,
      Number(data.counts.placesSearch) || 0
    );
    state.counts.placeDetails = Math.max(
      state.counts.placeDetails,
      Number(data.counts.placeDetails) || 0
    );
  }
  if (data.dailyCounts) {
    state.dailyCounts.mapLoads = Math.max(
      state.dailyCounts.mapLoads,
      Number(data.dailyCounts.mapLoads) || 0
    );
    state.dailyCounts.placesSearch = Math.max(
      state.dailyCounts.placesSearch,
      Number(data.dailyCounts.placesSearch) || 0
    );
    state.dailyCounts.placeDetails = Math.max(
      state.dailyCounts.placeDetails,
      Number(data.dailyCounts.placeDetails) || 0
    );
  }

  if (data.exhausted && !state.exhausted) {
    tripMonthlyGoogleShutoff(data.reason || 'server_lock', false);
  } else if (data.dailyExhausted && !state.dailyExhausted && !state.exhausted) {
    tripDailyGoogleShutoff(false);
  } else {
    saveState(state);
  }
}

function notifyServerQuotaEvent(payload: {
  action: 'consume' | 'trip' | 'trip_daily';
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
        exhausted?: boolean;
        dailyExhausted?: boolean;
        reason?: ShutoffReason;
        counts?: Partial<Record<GoogleQuotaSku, number>>;
        dailyCounts?: Partial<Record<GoogleQuotaSku, number>>;
      };
      applyServerQuotaResponse(data);
    })
    .catch(() => {
      // Never break user flow if optional server quota sync is unreachable
    });
}

/**
 * Shuts off Google Maps for the remainder of TODAY (`YYYY-MM-DD`).
 * Automatically resumes tomorrow while still respecting monthly limits.
 */
export function tripDailyGoogleShutoff(reportToServer = true): void {
  const state = ensureCurrentPeriod();
  const wasLocked = state.exhausted || state.dailyExhausted;
  state.dailyExhausted = true;
  if (!state.exhausted) {
    state.reason = 'daily_cap';
  }
  state.trippedAt = state.trippedAt || Date.now();
  saveState(state);

  if (reportToServer) {
    notifyServerQuotaEvent({ action: 'trip_daily', reason: 'daily_cap' });
  }

  if (!wasLocked && typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('gmp-quota-exceeded', {
        detail: { reason: 'daily_cap', day: state.day, month: state.month },
      })
    );
  }
}

/**
 * Permanently shuts off Google Maps for the remainder of the current billing month
 * (persisted in localStorage + reported to shared /api/maps-quota endpoint).
 */
export function tripMonthlyGoogleShutoff(
  reason: ShutoffReason = 'api_quota',
  reportToServer = true
): void {
  const state = ensureCurrentPeriod();
  const wasLocked = state.exhausted || state.dailyExhausted;
  state.exhausted = true;
  state.reason = state.reason && state.reason !== 'daily_cap' ? state.reason : reason;
  state.trippedAt = state.trippedAt || Date.now();
  saveState(state);

  if (reportToServer && reason !== 'env_disabled' && reason !== 'server_lock') {
    notifyServerQuotaEvent({ action: 'trip', reason });
  }

  if (!wasLocked && typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('gmp-quota-exceeded', {
        detail: { reason: state.reason, month: state.month },
      })
    );
  }
}

/**
 * Checks whether a Google Maps Platform call for `sku` is safely within daily, monthly,
 * and per-session free-tier limits.
 */
export function canConsumeGoogleQuota(sku: GoogleQuotaSku): boolean {
  const state = ensureCurrentPeriod();
  if (state.exhausted || state.dailyExhausted) return false;
  if (state.counts[sku] >= MONTHLY_FREE_CAPS[sku]) {
    tripMonthlyGoogleShutoff('monthly_cap', true);
    return false;
  }
  if (state.dailyCounts[sku] >= DAILY_FREE_CAPS[sku]) {
    tripDailyGoogleShutoff(true);
    return false;
  }
  if (sessionCounts[sku] >= SESSION_CAPS[sku]) {
    return false;
  }
  return true;
}

/**
 * Atomically checks and consumes 1 quota unit for `sku` before making a Google Maps request.
 * Returns `false` if daily, monthly, or session cap is reached (caller skips Google and uses OSM).
 */
export function consumeGoogleQuota(sku: GoogleQuotaSku): boolean {
  if (!canConsumeGoogleQuota(sku)) return false;

  const state = ensureCurrentPeriod();
  state.counts[sku] += 1;
  state.dailyCounts[sku] += 1;
  sessionCounts[sku] += 1;
  saveState(state);

  if (state.counts[sku] >= MONTHLY_FREE_CAPS[sku]) {
    tripMonthlyGoogleShutoff('monthly_cap', true);
  } else if (state.dailyCounts[sku] >= DAILY_FREE_CAPS[sku]) {
    tripDailyGoogleShutoff(true);
  } else {
    notifyServerQuotaEvent({ action: 'consume', sku });
  }

  return true;
}

/**
 * Syncs with shared backend `/api/maps-quota` once per day so that if ANY visitor
 * already tripped the daily or monthly free quota cap, this browser immediately stays
 * on free OpenStreetMap without making a single Google Maps request.
 */
export function syncServerGoogleQuotaState(): void {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  const today = getGoogleBillingDayKey();
  if (serverSyncDayKey === today) return;
  serverSyncDayKey = today;

  void fetch('/api/maps-quota', { method: 'GET', headers: { Accept: 'application/json' } })
    .then(async (res) => {
      if (!res.ok) return;
      const data = (await res.json()) as {
        exhausted?: boolean;
        dailyExhausted?: boolean;
        reason?: ShutoffReason;
        counts?: Partial<Record<GoogleQuotaSku, number>>;
        dailyCounts?: Partial<Record<GoogleQuotaSku, number>>;
      };
      applyServerQuotaResponse(data);
    })
    .catch(() => {
      // Ignore network issues; local guard still enforces daily & monthly caps
    });
}
