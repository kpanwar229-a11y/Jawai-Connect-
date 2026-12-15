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

export type ReviewSpotTag =
  | 'leopard-safari'
  | 'jawai-dam'
  | 'bera-hills'
  | 'ranakpur-circuit'
  | 'migratory-birds'
  | 'village-culture';

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface TravelerReview {
  id: string;
  authorUid: string;
  authorName: string;
  city: string;
  visitMonth: string;
  rating: number;
  spotTag: ReviewSpotTag;
  safariTip: string;
  story: string;
  photoUrl: string;
  photoCaption: string;
  status: ReviewStatus;
  adminNote: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface NewReviewInput {
  authorUid: string;
  authorName: string;
  city: string;
  visitMonth: string;
  rating: number;
  spotTag: ReviewSpotTag;
  safariTip: string;
  story: string;
  photoUrl: string;
  photoCaption: string;
  autoApprove?: boolean;
}

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const REVIEW_BOUNDS = {
  authorNameMin: 2,
  authorNameMax: 60,
  cityMin: 2,
  cityMax: 60,
  visitMonthMin: 3,
  visitMonthMax: 32,
  safariTipMin: 5,
  safariTipMax: 240,
  storyMin: 15,
  storyMax: 1200,
  photoUrlMax: 500,
  photoCaptionMax: 140,
  adminNoteMax: 200,
  photoUrlRegex: /^(|https:\/\/[^\s]+)$/,
} as const;

export const SPOT_TAGS: { id: ReviewSpotTag; en: string; hi: string }[] = [
  { id: 'leopard-safari', en: 'Leopard Safari', hi: 'लेपर्ड सफारी' },
  { id: 'jawai-dam', en: 'Jawai Dam', hi: 'जवाई बांध' },
  { id: 'bera-hills', en: 'Bera Granite Hills', hi: 'बेरा पहाड़ियां' },
  { id: 'ranakpur-circuit', en: 'Ranakpur & Temples', hi: 'रणकपुर व मंदिर' },
  { id: 'migratory-birds', en: 'Birds & Crocodiles', hi: 'पक्षी व मगरमच्छ' },
  { id: 'village-culture', en: 'Rabari & Villages', hi: 'रबारी व गांव' },
];

function timestampToMs(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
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

function mapDocToReview(id: string, data: Record<string, unknown>): TravelerReview {
  return {
    id,
    authorUid: String(data.authorUid || ''),
    authorName: String(data.authorName || ''),
    city: String(data.city || ''),
    visitMonth: String(data.visitMonth || ''),
    rating: typeof data.rating === 'number' ? data.rating : 5,
    spotTag: (data.spotTag as ReviewSpotTag) || 'leopard-safari',
    safariTip: String(data.safariTip || ''),
    story: String(data.story || ''),
    photoUrl: String(data.photoUrl || ''),
    photoCaption: String(data.photoCaption || ''),
    status: (data.status as ReviewStatus) || 'pending',
    adminNote: String(data.adminNote || ''),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
  };
}

function cleanText(raw: string, maxLen: number): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function cleanMultiLine(raw: string, maxLen: number): string {
  return raw.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

export function validateReviewInput(
  input: Omit<NewReviewInput, 'authorUid' | 'autoApprove'>,
  isHi: boolean
): string | null {
  const name = cleanText(input.authorName, REVIEW_BOUNDS.authorNameMax);
  const city = cleanText(input.city, REVIEW_BOUNDS.cityMax);
  const visitMonth = cleanText(input.visitMonth, REVIEW_BOUNDS.visitMonthMax);
  const safariTip = cleanText(input.safariTip, REVIEW_BOUNDS.safariTipMax);
  const story = cleanMultiLine(input.story, REVIEW_BOUNDS.storyMax);
  const photoUrl = input.photoUrl.trim();

  if (name.length < REVIEW_BOUNDS.authorNameMin) {
    return isHi ? 'कृपया अपना नाम लिखें (कम से कम 2 अक्षर)।' : 'Please enter your name (at least 2 characters).';
  }
  if (city.length < REVIEW_BOUNDS.cityMin) {
    return isHi ? 'कृपया अपने शहर का नाम लिखें।' : 'Please enter your city.';
  }
  if (visitMonth.length < REVIEW_BOUNDS.visitMonthMin) {
    return isHi ? 'कृपया यात्रा का महीना व वर्ष लिखें (जैसे: नवंबर 2026)।' : 'Please enter your visit month & year (e.g., November 2026).';
  }
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    return isHi ? 'कृपया 1 से 5 के बीच रेटिंग चुनें।' : 'Please select a rating between 1 and 5.';
  }
  if (safariTip.length < REVIEW_BOUNDS.safariTipMin) {
    return isHi ? 'कृपया आने वाले यात्रियों के लिए कम से कम एक छोटा सफारी सुझाव लिखें।' : 'Please share a short safari or travel tip (at least 5 characters).';
  }
  if (story.length < REVIEW_BOUNDS.storyMin) {
    return isHi ? 'कृपया अपना अनुभव कम से कम 15 अक्षरों में लिखें।' : 'Please write your Jawai experience (at least 15 characters).';
  }
  if (photoUrl.length > REVIEW_BOUNDS.photoUrlMax) {
    return isHi ? 'फ़ोटो लिंक 500 अक्षरों से छोटा होना चाहिए।' : 'Photo URL must be 500 characters or shorter.';
  }
  if (photoUrl && !REVIEW_BOUNDS.photoUrlRegex.test(photoUrl)) {
    return isHi
      ? 'कृपया केवल सुरक्षित https:// से शुरू होने वाला फ़ोटो लिंक डालें (या खाली छोड़ दें)।'
      : 'Photo link must start with https:// (or leave blank).';
  }
  return null;
}

export async function fetchApprovedReviews(): Promise<TravelerReview[]> {
  const path = 'reviews';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'approved'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToReview(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMyReviews(authorUid: string): Promise<TravelerReview[]> {
  const path = 'reviews';
  try {
    const q = query(
      collection(db, path),
      where('authorUid', '==', authorUid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToReview(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllReviewsForAdmin(): Promise<TravelerReview[]> {
  const path = 'reviews';
  try {
    const q = query(collection(db, path), limit(60));
    const snap = await getDocs(q);
    const orderRank: Record<ReviewStatus, number> = {
      pending: 0,
      approved: 1,
      rejected: 2,
    };
    return snap.docs
      .map((d) => mapDocToReview(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => {
        if (orderRank[a.status] !== orderRank[b.status]) {
          return orderRank[a.status] - orderRank[b.status];
        }
        return b.createdAtMs - a.createdAtMs;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitTravelerReview(input: NewReviewInput): Promise<string> {
  const reviewId = `rev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `reviews/${reviewId}`;
  const cleanPhotoUrl = input.photoUrl.trim().slice(0, REVIEW_BOUNDS.photoUrlMax);

  const payload = {
    authorUid: input.authorUid,
    authorName: cleanText(input.authorName, REVIEW_BOUNDS.authorNameMax),
    city: cleanText(input.city, REVIEW_BOUNDS.cityMax),
    visitMonth: cleanText(input.visitMonth, REVIEW_BOUNDS.visitMonthMax),
    rating: Math.max(1, Math.min(5, Math.round(input.rating))),
    spotTag: input.spotTag,
    safariTip: cleanText(input.safariTip, REVIEW_BOUNDS.safariTipMax),
    story: cleanMultiLine(input.story, REVIEW_BOUNDS.storyMax),
    photoUrl: REVIEW_BOUNDS.photoUrlRegex.test(cleanPhotoUrl) ? cleanPhotoUrl : '',
    photoCaption: cleanText(input.photoCaption, REVIEW_BOUNDS.photoCaptionMax),
    status: input.autoApprove ? 'approved' : 'pending',
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'reviews', reviewId), payload);
    return reviewId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function moderateTravelerReview(
  reviewId: string,
  nextStatus: ReviewStatus,
  adminNote = ''
): Promise<void> {
  const path = `reviews/${reviewId}`;
  try {
    await updateDoc(doc(db, 'reviews', reviewId), {
      status: nextStatus,
      adminNote: cleanText(adminNote, REVIEW_BOUNDS.adminNoteMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateTravelerReviewAdmin(
  reviewId: string,
  updates: {
    authorName: string;
    city: string;
    visitMonth: string;
    rating: number;
    spotTag: ReviewSpotTag;
    safariTip: string;
    story: string;
    photoUrl: string;
    photoCaption: string;
    status: ReviewStatus;
    adminNote: string;
  }
): Promise<void> {
  const path = `reviews/${reviewId}`;
  const cleanPhotoUrl = updates.photoUrl.trim().slice(0, REVIEW_BOUNDS.photoUrlMax);
  try {
    await updateDoc(doc(db, 'reviews', reviewId), {
      authorName: cleanText(updates.authorName, REVIEW_BOUNDS.authorNameMax),
      city: cleanText(updates.city, REVIEW_BOUNDS.cityMax),
      visitMonth: cleanText(updates.visitMonth, REVIEW_BOUNDS.visitMonthMax),
      rating: Math.max(1, Math.min(5, Math.round(updates.rating))),
      spotTag: updates.spotTag,
      safariTip: cleanText(updates.safariTip, REVIEW_BOUNDS.safariTipMax),
      story: cleanMultiLine(updates.story, REVIEW_BOUNDS.storyMax),
      photoUrl: REVIEW_BOUNDS.photoUrlRegex.test(cleanPhotoUrl) ? cleanPhotoUrl : '',
      photoCaption: cleanText(updates.photoCaption, REVIEW_BOUNDS.photoCaptionMax),
      status: updates.status,
      adminNote: cleanText(updates.adminNote, REVIEW_BOUNDS.adminNoteMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTravelerReview(reviewId: string): Promise<void> {
  const path = `reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
