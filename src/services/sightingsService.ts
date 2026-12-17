import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export type SightingZone =
  | 'bera'
  | 'perwa'
  | 'sena'
  | 'kambeshwar'
  | 'devgiri'
  | 'dam-banks';

export type SightingSpecies =
  | 'leopard'
  | 'crocodile'
  | 'migratory-birds'
  | 'hyena'
  | 'sloth-bear-other';

export type SightingSession = 'morning' | 'evening';
export type SightingReporterRole = 'traveler' | 'local-guide' | 'camp-host';
export type SightingStatus = 'pending' | 'approved' | 'rejected';

export interface WildlifeSighting {
  id: string;
  authorUid: string;
  reporterName: string;
  reporterRole: SightingReporterRole;
  zone: SightingZone;
  species: SightingSpecies;
  session: SightingSession;
  sightingDate: string;
  count: number;
  note: string;
  status: SightingStatus;
  adminNote: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface NewSightingInput {
  authorUid: string;
  reporterName: string;
  reporterRole: SightingReporterRole;
  zone: SightingZone;
  species: SightingSpecies;
  session: SightingSession;
  sightingDate: string;
  count: number;
  note: string;
  autoApprove?: boolean;
}

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const SIGHTING_BOUNDS = {
  reporterNameMin: 2,
  reporterNameMax: 60,
  noteMin: 10,
  noteMax: 320,
  adminNoteMax: 200,
  countMin: 1,
  countMax: 20,
  dateRegex: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
} as const;

export const SIGHTING_ZONES: {
  id: SightingZone;
  en: string;
  habitatEn: string;
}[] = [
  {
    id: 'bera',
    en: 'Bera Granite Hills',
    habitatEn: 'High granite domes & cave ridges',
  },
  {
    id: 'perwa',
    en: 'Perwa Ridge',
    habitatEn: 'Quiet boulder outcrops & scrub valleys',
  },
  {
    id: 'sena',
    en: 'Sena Hills',
    habitatEn: 'Village border hills & grazing lanes',
  },
  {
    id: 'kambeshwar',
    en: 'Kambeshwar Corridor',
    habitatEn: 'Steep rocky slopes & temple hillside',
  },
  {
    id: 'devgiri',
    en: 'Devgiri Hill Zone',
    habitatEn: 'Sacred cave hill & open boulder ledges',
  },
  {
    id: 'dam-banks',
    en: 'Jawai Dam Banks',
    habitatEn: 'Reservoir shores, islets & basking rocks',
  },
];

export const SIGHTING_SPECIES: { id: SightingSpecies; en: string }[] = [
  { id: 'leopard', en: 'Indian Leopard' },
  { id: 'crocodile', en: 'Marsh Crocodile' },
  { id: 'migratory-birds', en: 'Flamingos & Migratory Birds' },
  { id: 'hyena', en: 'Striped Hyena / Jungle Cat' },
  { id: 'sloth-bear-other', en: 'Sloth Bear / Nilgai / Other' },
];

export const REPORTER_ROLES: { id: SightingReporterRole; en: string }[] = [
  { id: 'traveler', en: 'Traveler / Photographer' },
  { id: 'local-guide', en: 'Local Safari Driver / Guide' },
  { id: 'camp-host', en: 'Camp / Homestay Host' },
];

function timestampToMs(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (
    value &&
    typeof value === 'object' &&
    'seconds' in value &&
    typeof (value as { seconds: unknown }).seconds === 'number'
  ) {
    return (value as { seconds: number }).seconds * 1000;
  }
  return Date.now();
}

function mapDocToSighting(id: string, data: Record<string, unknown>): WildlifeSighting {
  return {
    id,
    authorUid: String(data.authorUid || ''),
    reporterName: String(data.reporterName || ''),
    reporterRole: (data.reporterRole as SightingReporterRole) || 'traveler',
    zone: (data.zone as SightingZone) || 'bera',
    species: (data.species as SightingSpecies) || 'leopard',
    session: (data.session as SightingSession) || 'morning',
    sightingDate: String(data.sightingDate || ''),
    count: typeof data.count === 'number' ? data.count : 1,
    note: String(data.note || ''),
    status: (data.status as SightingStatus) || 'pending',
    adminNote: String(data.adminNote || ''),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
  };
}

function cleanText(raw: string, maxLen: number): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function validateSightingInput(
  input: Omit<NewSightingInput, 'authorUid' | 'autoApprove'>
): string | null {
  const reporterName = cleanText(input.reporterName, SIGHTING_BOUNDS.reporterNameMax);
  const note = cleanText(input.note, SIGHTING_BOUNDS.noteMax);

  if (reporterName.length < SIGHTING_BOUNDS.reporterNameMin) {
    return 'Please enter your name (at least 2 characters).';
  }
  if (!SIGHTING_BOUNDS.dateRegex.test(input.sightingDate)) {
    return 'Please choose a valid sighting date.';
  }
  if (!Number.isInteger(input.count) || input.count < SIGHTING_BOUNDS.countMin || input.count > SIGHTING_BOUNDS.countMax) {
    return 'Count must be a whole number between 1 and 20.';
  }
  if (note.length < SIGHTING_BOUNDS.noteMin) {
    return 'Please add a short observation note (at least 10 characters, without exact GPS or den pinpoints).';
  }
  return null;
}

export async function fetchApprovedSightings(): Promise<WildlifeSighting[]> {
  const path = 'sightings';
  try {
    const q = query(collection(db, path), where('status', '==', 'approved'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToSighting(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => {
        if (b.sightingDate !== a.sightingDate) return b.sightingDate.localeCompare(a.sightingDate);
        return b.createdAtMs - a.createdAtMs;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMySightings(authorUid: string): Promise<WildlifeSighting[]> {
  const path = 'sightings';
  try {
    const q = query(collection(db, path), where('authorUid', '==', authorUid), limit(20));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToSighting(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllSightingsForAdmin(): Promise<WildlifeSighting[]> {
  const path = 'sightings';
  try {
    const q = query(collection(db, path), limit(60));
    const snap = await getDocs(q);
    const rank: Record<SightingStatus, number> = { pending: 0, approved: 1, rejected: 2 };
    return snap.docs
      .map((d) => mapDocToSighting(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => {
        if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
        return b.createdAtMs - a.createdAtMs;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitWildlifeSighting(input: NewSightingInput): Promise<string> {
  const sightingId = `sgt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `sightings/${sightingId}`;

  const payload = {
    authorUid: input.authorUid,
    reporterName: cleanText(input.reporterName, SIGHTING_BOUNDS.reporterNameMax),
    reporterRole: input.reporterRole,
    zone: input.zone,
    species: input.species,
    session: input.session,
    sightingDate: input.sightingDate.trim().slice(0, 10),
    count: Math.max(SIGHTING_BOUNDS.countMin, Math.min(SIGHTING_BOUNDS.countMax, Math.round(input.count))),
    note: cleanText(input.note, SIGHTING_BOUNDS.noteMax),
    status: input.autoApprove ? 'approved' : 'pending',
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'sightings', sightingId), payload);
    return sightingId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function moderateWildlifeSighting(
  sightingId: string,
  nextStatus: SightingStatus,
  adminNote = ''
): Promise<void> {
  const path = `sightings/${sightingId}`;
  try {
    await updateDoc(doc(db, 'sightings', sightingId), {
      status: nextStatus,
      adminNote: cleanText(adminNote, SIGHTING_BOUNDS.adminNoteMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateWildlifeSightingAdmin(
  sightingId: string,
  updates: {
    reporterName: string;
    reporterRole: SightingReporterRole;
    zone: SightingZone;
    species: SightingSpecies;
    session: SightingSession;
    sightingDate: string;
    count: number;
    note: string;
    status: SightingStatus;
    adminNote: string;
  }
): Promise<void> {
  const path = `sightings/${sightingId}`;
  try {
    await updateDoc(doc(db, 'sightings', sightingId), {
      reporterName: cleanText(updates.reporterName, SIGHTING_BOUNDS.reporterNameMax),
      reporterRole: updates.reporterRole,
      zone: updates.zone,
      species: updates.species,
      session: updates.session,
      sightingDate: updates.sightingDate.trim().slice(0, 10),
      count: Math.max(
        SIGHTING_BOUNDS.countMin,
        Math.min(SIGHTING_BOUNDS.countMax, Math.round(updates.count))
      ),
      note: cleanText(updates.note, SIGHTING_BOUNDS.noteMax),
      status: updates.status,
      adminNote: cleanText(updates.adminNote, SIGHTING_BOUNDS.adminNoteMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWildlifeSighting(sightingId: string): Promise<void> {
  const path = `sightings/${sightingId}`;
  try {
    await deleteDoc(doc(db, 'sightings', sightingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
