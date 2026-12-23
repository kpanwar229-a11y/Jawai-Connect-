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

export type GuideVillageZone = string;

export type GuideRoleType =
  | 'gypsy-driver'
  | 'thar-driver'
  | 'bolero-driver'
  | 'village-naturalist';

export type GuideStatus = 'pending' | 'approved' | 'rejected';

export interface LocalSafariGuide {
  id: string;
  authorUid: string;
  fullName: string;
  villageZone: GuideVillageZone;
  roleType: GuideRoleType;
  vehicleModel: string;
  experienceYears: number;
  languages: string;
  businessPhone: string;
  whatsappEnabled: boolean;
  bio: string;
  status: GuideStatus;
  adminNote: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface NewLocalGuideInput {
  authorUid: string;
  fullName: string;
  villageZone: GuideVillageZone;
  roleType: GuideRoleType;
  vehicleModel: string;
  experienceYears: number;
  languages: string;
  businessPhone: string;
  whatsappEnabled: boolean;
  bio: string;
  autoApprove?: boolean;
}

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const LOCAL_GUIDE_BOUNDS = {
  fullNameMin: 2,
  fullNameMax: 60,
  villageZoneMin: 2,
  villageZoneMax: 60,
  vehicleModelMin: 2,
  vehicleModelMax: 60,
  experienceMin: 0,
  experienceMax: 50,
  languagesMin: 2,
  languagesMax: 80,
  phoneRegex: /^[6-9][0-9]{9}$/,
  bioMin: 15,
  bioMax: 360,
  adminNoteMax: 200,
} as const;

export const GUIDE_VILLAGE_ZONES: { id: GuideVillageZone; en: string }[] = [
  { id: 'bera', en: 'Bera' },
  { id: 'perwa', en: 'Perwa' },
  { id: 'sena', en: 'Sena' },
  { id: 'jawai-bandh', en: 'Jawai Bandh' },
  { id: 'sumerpur', en: 'Sumerpur' },
  { id: 'falna', en: 'Falna Station' },
  { id: 'bijapur', en: 'Bijapur' },
  { id: 'jeewada', en: 'Jeewada' },
  { id: 'bhagli', en: 'Bhagli' },
  { id: 'bhatund', en: 'Bhatund' },
  { id: 'sokda', en: 'Sokda' },
  { id: 'velar', en: 'Velar' },
  { id: 'kothar', en: 'Kothar' },
  { id: 'chamundery', en: 'Chamundery' },
  { id: 'varaval', en: 'Varaval' },
  { id: 'nana', en: 'Nana' },
];

export const GUIDE_ROLE_TYPES: { id: GuideRoleType; en: string }[] = [
  { id: 'gypsy-driver', en: '4x4 Open Gypsy Driver' },
  { id: 'thar-driver', en: 'Mahindra Thar 4x4 Driver' },
  { id: 'bolero-driver', en: '4x4 Bolero / Safari Jeep' },
  { id: 'village-naturalist', en: 'Village Guide & Naturalist' },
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

function mapDocToGuide(id: string, data: Record<string, unknown>): LocalSafariGuide {
  return {
    id,
    authorUid: String(data.authorUid || ''),
    fullName: String(data.fullName || ''),
    villageZone: (data.villageZone as GuideVillageZone) || 'bera',
    roleType: (data.roleType as GuideRoleType) || 'gypsy-driver',
    vehicleModel: String(data.vehicleModel || ''),
    experienceYears: typeof data.experienceYears === 'number' ? data.experienceYears : 0,
    languages: String(data.languages || ''),
    businessPhone: String(data.businessPhone || ''),
    whatsappEnabled: Boolean(data.whatsappEnabled),
    bio: String(data.bio || ''),
    status: (data.status as GuideStatus) || 'pending',
    adminNote: String(data.adminNote || ''),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
  };
}

function cleanText(raw: string, maxLen: number): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function validateLocalGuideInput(
  input: Omit<NewLocalGuideInput, 'authorUid' | 'autoApprove'>
): string | null {
  const fullName = cleanText(input.fullName, LOCAL_GUIDE_BOUNDS.fullNameMax);
  const villageZone = cleanText(input.villageZone, LOCAL_GUIDE_BOUNDS.villageZoneMax);
  const vehicleModel = cleanText(input.vehicleModel, LOCAL_GUIDE_BOUNDS.vehicleModelMax);
  const languages = cleanText(input.languages, LOCAL_GUIDE_BOUNDS.languagesMax);
  const bio = cleanText(input.bio, LOCAL_GUIDE_BOUNDS.bioMax);
  const phone = normalizeIndianPhone(input.businessPhone);

  if (fullName.length < LOCAL_GUIDE_BOUNDS.fullNameMin) {
    return 'Please enter your full name (at least 2 characters).';
  }
  if (villageZone.length < LOCAL_GUIDE_BOUNDS.villageZoneMin) {
    return 'Please enter your base village or town (at least 2 characters).';
  }
  if (vehicleModel.length < LOCAL_GUIDE_BOUNDS.vehicleModelMin) {
    return 'Please enter your vehicle model or guide specialty.';
  }
  if (
    !Number.isInteger(input.experienceYears) ||
    input.experienceYears < LOCAL_GUIDE_BOUNDS.experienceMin ||
    input.experienceYears > LOCAL_GUIDE_BOUNDS.experienceMax
  ) {
    return 'Experience must be a whole number between 0 and 50 years.';
  }
  if (languages.length < LOCAL_GUIDE_BOUNDS.languagesMin) {
    return 'Please list spoken languages (e.g., English, Marwari).';
  }
  if (!LOCAL_GUIDE_BOUNDS.phoneRegex.test(phone)) {
    return 'Please enter a valid 10-digit Indian mobile number starting with 6–9.';
  }
  if (bio.length < LOCAL_GUIDE_BOUNDS.bioMin) {
    return 'Please write a short introduction (at least 15 characters).';
  }
  return null;
}

export async function fetchApprovedLocalGuides(): Promise<LocalSafariGuide[]> {
  const path = 'local_guides';
  try {
    const q = query(collection(db, path), where('status', '==', 'approved'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToGuide(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.experienceYears - a.experienceYears || b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMyLocalGuides(authorUid: string): Promise<LocalSafariGuide[]> {
  const path = 'local_guides';
  try {
    const q = query(collection(db, path), where('authorUid', '==', authorUid), limit(10));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToGuide(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllLocalGuidesForAdmin(): Promise<LocalSafariGuide[]> {
  const path = 'local_guides';
  try {
    const q = query(collection(db, path), limit(60));
    const snap = await getDocs(q);
    const rank: Record<GuideStatus, number> = { pending: 0, approved: 1, rejected: 2 };
    return snap.docs
      .map((d) => mapDocToGuide(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => {
        if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
        return b.createdAtMs - a.createdAtMs;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitLocalGuideProfile(input: NewLocalGuideInput): Promise<string> {
  const guideId = `drv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `local_guides/${guideId}`;

  const payload = {
    authorUid: input.authorUid,
    fullName: cleanText(input.fullName, LOCAL_GUIDE_BOUNDS.fullNameMax),
    villageZone: cleanText(input.villageZone, LOCAL_GUIDE_BOUNDS.villageZoneMax),
    roleType: input.roleType,
    vehicleModel: cleanText(input.vehicleModel, LOCAL_GUIDE_BOUNDS.vehicleModelMax),
    experienceYears: Math.max(
      LOCAL_GUIDE_BOUNDS.experienceMin,
      Math.min(LOCAL_GUIDE_BOUNDS.experienceMax, Math.round(input.experienceYears))
    ),
    languages: cleanText(input.languages, LOCAL_GUIDE_BOUNDS.languagesMax),
    businessPhone: normalizeIndianPhone(input.businessPhone),
    whatsappEnabled: Boolean(input.whatsappEnabled),
    bio: cleanText(input.bio, LOCAL_GUIDE_BOUNDS.bioMax),
    status: input.autoApprove ? 'approved' : 'pending',
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'local_guides', guideId), payload);
    return guideId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function moderateLocalGuide(
  guideId: string,
  nextStatus: GuideStatus,
  adminNote = ''
): Promise<void> {
  const path = `local_guides/${guideId}`;
  try {
    await updateDoc(doc(db, 'local_guides', guideId), {
      status: nextStatus,
      adminNote: cleanText(adminNote, LOCAL_GUIDE_BOUNDS.adminNoteMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateLocalGuideAdmin(
  guideId: string,
  updates: {
    fullName: string;
    villageZone: GuideVillageZone;
    roleType: GuideRoleType;
    vehicleModel: string;
    experienceYears: number;
    languages: string;
    businessPhone: string;
    whatsappEnabled: boolean;
    bio: string;
    status: GuideStatus;
    adminNote: string;
  }
): Promise<void> {
  const path = `local_guides/${guideId}`;
  try {
    await updateDoc(doc(db, 'local_guides', guideId), {
      fullName: cleanText(updates.fullName, LOCAL_GUIDE_BOUNDS.fullNameMax),
      villageZone: cleanText(updates.villageZone, LOCAL_GUIDE_BOUNDS.villageZoneMax),
      roleType: updates.roleType,
      vehicleModel: cleanText(updates.vehicleModel, LOCAL_GUIDE_BOUNDS.vehicleModelMax),
      experienceYears: Math.max(
        LOCAL_GUIDE_BOUNDS.experienceMin,
        Math.min(LOCAL_GUIDE_BOUNDS.experienceMax, Math.round(updates.experienceYears))
      ),
      languages: cleanText(updates.languages, LOCAL_GUIDE_BOUNDS.languagesMax),
      businessPhone: normalizeIndianPhone(updates.businessPhone),
      whatsappEnabled: Boolean(updates.whatsappEnabled),
      bio: cleanText(updates.bio, LOCAL_GUIDE_BOUNDS.bioMax),
      status: updates.status,
      adminNote: cleanText(updates.adminNote, LOCAL_GUIDE_BOUNDS.adminNoteMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLocalGuide(guideId: string): Promise<void> {
  const path = `local_guides/${guideId}`;
  try {
    await deleteDoc(doc(db, 'local_guides', guideId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
