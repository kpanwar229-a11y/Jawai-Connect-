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
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { InquirySubmissionPayload } from './inquiryDelivery';

export type InquiryRecordType =
  | 'visitor'
  | 'property_listing'
  | 'driver_registration'
  | 'correction';

export type InquiryRecordStatus = 'new' | 'contacted' | 'resolved' | 'archived';
export type InquiryListingPlan = '' | 'free' | 'featured' | 'claim';

export interface AdminInquiryRecord {
  id: string;
  referenceId: string;
  type: InquiryRecordType;
  name: string;
  city: string;
  mobile: string;
  email: string;
  requestType: string;
  propertyName: string;
  propertyType: string;
  locationArea: string;
  listingPlan: InquiryListingPlan;
  websiteOrSocial: string;
  osmUrl: string;
  driverRole: string;
  vehicleModel: string;
  experienceYears: number;
  languagesSpoken: string;
  whatsappEnabled: boolean;
  query: string;
  status: InquiryRecordStatus;
  adminNote: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface AdminInquiryUpdateInput {
  type?: InquiryRecordType;
  name?: string;
  city?: string;
  mobile?: string;
  email?: string;
  requestType?: string;
  propertyName?: string;
  propertyType?: string;
  locationArea?: string;
  listingPlan?: InquiryListingPlan;
  websiteOrSocial?: string;
  osmUrl?: string;
  driverRole?: string;
  vehicleModel?: string;
  experienceYears?: number;
  languagesSpoken?: string;
  whatsappEnabled?: boolean;
  query?: string;
  status?: InquiryRecordStatus;
  adminNote?: string;
}

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const INQUIRY_BOUNDS = {
  referenceIdMax: 32,
  nameMin: 2,
  nameMax: 80,
  cityMax: 80,
  mobileMax: 24,
  emailMax: 120,
  requestTypeMax: 80,
  propertyNameMax: 120,
  propertyTypeMax: 60,
  locationAreaMax: 80,
  websiteOrSocialMax: 200,
  osmUrlMax: 240,
  driverRoleMax: 80,
  vehicleModelMax: 80,
  experienceMin: 0,
  experienceMax: 60,
  languagesSpokenMax: 120,
  queryMin: 3,
  queryMax: 1800,
  adminNoteMax: 400,
} as const;

function cleanLine(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function cleanMultiLine(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

function normalizeRefId(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, INQUIRY_BOUNDS.referenceIdMax);
  return cleaned.length >= 3 ? cleaned : `JC-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

function normalizeType(raw: unknown): InquiryRecordType {
  if (
    raw === 'visitor' ||
    raw === 'property_listing' ||
    raw === 'driver_registration' ||
    raw === 'correction'
  ) {
    return raw;
  }
  return 'visitor';
}

function normalizePlan(raw: unknown): InquiryListingPlan {
  if (raw === 'free' || raw === 'featured' || raw === 'claim') return raw;
  return '';
}

function normalizeStatus(raw: unknown): InquiryRecordStatus {
  if (raw === 'new' || raw === 'contacted' || raw === 'resolved' || raw === 'archived') {
    return raw;
  }
  return 'new';
}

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

function mapDocToInquiry(id: string, data: Record<string, unknown>): AdminInquiryRecord {
  return {
    id,
    referenceId: String(data.referenceId || id),
    type: normalizeType(data.type),
    name: String(data.name || ''),
    city: String(data.city || ''),
    mobile: String(data.mobile || ''),
    email: String(data.email || ''),
    requestType: String(data.requestType || ''),
    propertyName: String(data.propertyName || ''),
    propertyType: String(data.propertyType || ''),
    locationArea: String(data.locationArea || ''),
    listingPlan: normalizePlan(data.listingPlan),
    websiteOrSocial: String(data.websiteOrSocial || ''),
    osmUrl: String(data.osmUrl || ''),
    driverRole: String(data.driverRole || ''),
    vehicleModel: String(data.vehicleModel || ''),
    experienceYears: typeof data.experienceYears === 'number' ? data.experienceYears : 0,
    languagesSpoken: String(data.languagesSpoken || ''),
    whatsappEnabled: Boolean(data.whatsappEnabled),
    query: String(data.query || ''),
    status: normalizeStatus(data.status),
    adminNote: String(data.adminNote || ''),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
  };
}

/**
 * Stores every valid visitor inquiry, property listing, safari driver application,
 * or map correction in the private Firestore /inquiries collection so it appears
 * immediately in the owner-only Admin Panel.
 */
export async function saveInquiryToFirestore(
  payload: InquirySubmissionPayload,
  referenceId: string
): Promise<string | null> {
  const cleanName = cleanLine(payload.name, INQUIRY_BOUNDS.nameMax);
  const cleanQuery = cleanMultiLine(payload.query, INQUIRY_BOUNDS.queryMax);

  if (cleanName.length < INQUIRY_BOUNDS.nameMin || cleanQuery.length < INQUIRY_BOUNDS.queryMin) {
    return null;
  }

  const inquiryId = `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const safeExp = Number.isFinite(Number(payload.experienceYears))
    ? Math.max(
        INQUIRY_BOUNDS.experienceMin,
        Math.min(INQUIRY_BOUNDS.experienceMax, Math.round(Number(payload.experienceYears)))
      )
    : 0;

  const docData = {
    referenceId: normalizeRefId(referenceId),
    type: normalizeType(payload.type),
    name: cleanName,
    city: cleanLine(payload.city, INQUIRY_BOUNDS.cityMax),
    mobile: cleanLine(payload.mobile, INQUIRY_BOUNDS.mobileMax),
    email: cleanLine(payload.email, INQUIRY_BOUNDS.emailMax),
    requestType: cleanLine(payload.requestType, INQUIRY_BOUNDS.requestTypeMax),
    propertyName: cleanLine(payload.propertyName, INQUIRY_BOUNDS.propertyNameMax),
    propertyType: cleanLine(payload.propertyType, INQUIRY_BOUNDS.propertyTypeMax),
    locationArea: cleanLine(payload.locationArea, INQUIRY_BOUNDS.locationAreaMax),
    listingPlan: normalizePlan(payload.listingPlan),
    websiteOrSocial: cleanLine(payload.websiteOrSocial, INQUIRY_BOUNDS.websiteOrSocialMax),
    osmUrl: cleanLine(payload.osmUrl, INQUIRY_BOUNDS.osmUrlMax),
    driverRole: cleanLine(payload.driverRole, INQUIRY_BOUNDS.driverRoleMax),
    vehicleModel: cleanLine(payload.vehicleModel, INQUIRY_BOUNDS.vehicleModelMax),
    experienceYears: safeExp,
    languagesSpoken: cleanLine(payload.languagesSpoken, INQUIRY_BOUNDS.languagesSpokenMax),
    whatsappEnabled: Boolean(payload.whatsappEnabled),
    query: cleanQuery,
    status: 'new' as const,
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'inquiries', inquiryId), docData);
    return inquiryId;
  } catch (error) {
    // Log structured context without blocking email delivery if client is offline
    console.warn('Could not mirror inquiry to Firestore:', error);
    return null;
  }
}

export async function fetchAllInquiriesForAdmin(): Promise<AdminInquiryRecord[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const statusRank: Record<InquiryRecordStatus, number> = {
      new: 0,
      contacted: 1,
      resolved: 2,
      archived: 3,
    };
    return snap.docs
      .map((d) => mapDocToInquiry(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => {
        if (statusRank[a.status] !== statusRank[b.status]) {
          return statusRank[a.status] - statusRank[b.status];
        }
        return b.createdAtMs - a.createdAtMs;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryAdmin(
  inquiryId: string,
  updates: AdminInquiryUpdateInput
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  const patch: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.type !== undefined) patch.type = normalizeType(updates.type);
  if (updates.name !== undefined) {
    const val = cleanLine(updates.name, INQUIRY_BOUNDS.nameMax);
    if (val.length >= INQUIRY_BOUNDS.nameMin) patch.name = val;
  }
  if (updates.city !== undefined) patch.city = cleanLine(updates.city, INQUIRY_BOUNDS.cityMax);
  if (updates.mobile !== undefined) patch.mobile = cleanLine(updates.mobile, INQUIRY_BOUNDS.mobileMax);
  if (updates.email !== undefined) patch.email = cleanLine(updates.email, INQUIRY_BOUNDS.emailMax);
  if (updates.requestType !== undefined) {
    patch.requestType = cleanLine(updates.requestType, INQUIRY_BOUNDS.requestTypeMax);
  }
  if (updates.propertyName !== undefined) {
    patch.propertyName = cleanLine(updates.propertyName, INQUIRY_BOUNDS.propertyNameMax);
  }
  if (updates.propertyType !== undefined) {
    patch.propertyType = cleanLine(updates.propertyType, INQUIRY_BOUNDS.propertyTypeMax);
  }
  if (updates.locationArea !== undefined) {
    patch.locationArea = cleanLine(updates.locationArea, INQUIRY_BOUNDS.locationAreaMax);
  }
  if (updates.listingPlan !== undefined) patch.listingPlan = normalizePlan(updates.listingPlan);
  if (updates.websiteOrSocial !== undefined) {
    patch.websiteOrSocial = cleanLine(updates.websiteOrSocial, INQUIRY_BOUNDS.websiteOrSocialMax);
  }
  if (updates.osmUrl !== undefined) patch.osmUrl = cleanLine(updates.osmUrl, INQUIRY_BOUNDS.osmUrlMax);
  if (updates.driverRole !== undefined) {
    patch.driverRole = cleanLine(updates.driverRole, INQUIRY_BOUNDS.driverRoleMax);
  }
  if (updates.vehicleModel !== undefined) {
    patch.vehicleModel = cleanLine(updates.vehicleModel, INQUIRY_BOUNDS.vehicleModelMax);
  }
  if (updates.experienceYears !== undefined) {
    patch.experienceYears = Math.max(
      INQUIRY_BOUNDS.experienceMin,
      Math.min(INQUIRY_BOUNDS.experienceMax, Math.round(Number(updates.experienceYears) || 0))
    );
  }
  if (updates.languagesSpoken !== undefined) {
    patch.languagesSpoken = cleanLine(updates.languagesSpoken, INQUIRY_BOUNDS.languagesSpokenMax);
  }
  if (updates.whatsappEnabled !== undefined) patch.whatsappEnabled = Boolean(updates.whatsappEnabled);
  if (updates.query !== undefined) {
    const val = cleanMultiLine(updates.query, INQUIRY_BOUNDS.queryMax);
    if (val.length >= INQUIRY_BOUNDS.queryMin) patch.query = val;
  }
  if (updates.status !== undefined) patch.status = normalizeStatus(updates.status);
  if (updates.adminNote !== undefined) {
    patch.adminNote = cleanLine(updates.adminNote, INQUIRY_BOUNDS.adminNoteMax);
  }

  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryAdmin(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
