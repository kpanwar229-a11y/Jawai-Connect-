/**
 * JAWAI CONNECT — Phase 2 Firebase Integration Architecture
 *
 * Phase 1 runs fully without Firebase credentials or active cloud connections.
 * This module defines the environment contract, Firestore collection schema,
 * and repository interfaces so Phase 2 (saved itineraries, business correction
 * tracking, and community editorial updates) can plug into Firebase cleanly.
 */

export interface FirebaseEnvConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

export const FIREBASE_COLLECTIONS = {
  CORRECTION_REQUESTS: 'correction_requests',
  SAVED_PLACES: 'saved_places',
  EDITORIAL_UPDATES: 'editorial_updates',
} as const;

export interface CorrectionRequestRecord {
  id: string;
  requestType: 'correction' | 'removal' | 'new_osm_note' | 'general';
  placeName: string;
  osmReference?: string;
  contactName: string;
  contactEmail: string;
  details: string;
  createdAtIso: string;
  status: 'queued_locally' | 'submitted';
}

export function getFirebaseEnvConfig(): FirebaseEnvConfig {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
}

export function isFirebaseConfigured(): boolean {
  const cfg = getFirebaseEnvConfig();
  return Boolean(cfg.apiKey && cfg.projectId && cfg.appId);
}

const LOCAL_REQUESTS_KEY = 'jawai_connect_phase1_requests_v1';

/**
 * Phase 1 local persistence adapter for correction & removal requests.
 * In Phase 2, swap the body to write directly to Firestore `correction_requests`.
 */
export async function submitCorrectionRequest(
  payload: Omit<CorrectionRequestRecord, 'id' | 'createdAtIso' | 'status'>
): Promise<CorrectionRequestRecord> {
  const record: CorrectionRequestRecord = {
    ...payload,
    id: `req_${Date.now().toString(36)}`,
    createdAtIso: new Date().toISOString(),
    status: isFirebaseConfigured() ? 'submitted' : 'queued_locally',
  };

  try {
    const existingRaw = window.localStorage.getItem(LOCAL_REQUESTS_KEY);
    const existing: CorrectionRequestRecord[] = existingRaw ? JSON.parse(existingRaw) : [];
    existing.unshift(record);
    window.localStorage.setItem(LOCAL_REQUESTS_KEY, JSON.stringify(existing.slice(0, 20)));
  } catch {
    // Ignore storage errors in restricted environments
  }

  return record;
}
