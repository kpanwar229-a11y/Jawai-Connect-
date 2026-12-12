import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type { DamStatusRecord, InflowStatus } from '../data/damStatusData';

const DAM_STATUS_DOC_PATH = 'dam_status/latest';
const VALID_INFLOW: InflowStatus[] = ['dry-season', 'steady', 'rising', 'gates-open'];

export const DEFAULT_DAM_BASELINE: DamStatusRecord = {
  currentFeet: 48.5,
  gatesOpen: 0,
  inflowStatus: 'steady',
  rainfallNote:
    'Reference seasonal level shown until the JAWAI CONNECT admin publishes today’s latest Irrigation Dept gauge update.',
  sourceLabel: 'JAWAI CONNECT Seasonal Reference',
  updatedByUid: 'baseline',
  updatedAtMs: 0,
  isLiveAdminRecord: false,
};

function tsToMs(value: unknown): number {
  if (value && typeof value === 'object' && 'toMillis' in value) {
    return (value as Timestamp).toMillis();
  }
  return Date.now();
}

export function subscribeDamStatus(
  onData: (record: DamStatusRecord) => void,
  onError?: (message: string) => void
): () => void {
  const ref = doc(db, 'dam_status', 'latest');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_DAM_BASELINE);
        return;
      }
      const d = snap.data();
      const inflow = VALID_INFLOW.includes(d.inflowStatus as InflowStatus)
        ? (d.inflowStatus as InflowStatus)
        : 'steady';
      onData({
        currentFeet:
          typeof d.currentFeet === 'number' && Number.isFinite(d.currentFeet)
            ? Math.max(0, Math.min(62, d.currentFeet))
            : DEFAULT_DAM_BASELINE.currentFeet,
        gatesOpen:
          typeof d.gatesOpen === 'number' && Number.isInteger(d.gatesOpen)
            ? Math.max(0, Math.min(13, d.gatesOpen))
            : 0,
        inflowStatus: inflow,
        rainfallNote: typeof d.rainfallNote === 'string' ? d.rainfallNote : '',
        sourceLabel:
          typeof d.sourceLabel === 'string' && d.sourceLabel.trim()
            ? d.sourceLabel
            : 'Irrigation Dept Pali / Local Update',
        updatedByUid: typeof d.updatedByUid === 'string' ? d.updatedByUid : '',
        updatedAtMs: tsToMs(d.updatedAt),
        isLiveAdminRecord: true,
      });
    },
    (err) => {
      onData(DEFAULT_DAM_BASELINE);
      if (onError) {
        onError(err.message);
      } else {
        handleFirestoreError(err, OperationType.GET, DAM_STATUS_DOC_PATH);
      }
    }
  );
}

export interface DamStatusUpdateInput {
  currentFeet: number;
  gatesOpen: number;
  inflowStatus: InflowStatus;
  rainfallNote: string;
  sourceLabel: string;
}

export async function saveDamStatusAdmin(input: DamStatusUpdateInput): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Admin sign-in required.');
  }

  const currentFeet = Math.round(Math.max(0, Math.min(62, Number(input.currentFeet) || 0)) * 100) / 100;
  const gatesOpen = Math.max(0, Math.min(13, Math.round(Number(input.gatesOpen) || 0)));
  const inflowStatus: InflowStatus = VALID_INFLOW.includes(input.inflowStatus)
    ? input.inflowStatus
    : 'steady';
  const rainfallNote = input.rainfallNote.trim().slice(0, 280);
  const sourceLabel =
    input.sourceLabel.trim().slice(0, 80) || 'Irrigation Dept Pali / Local Update';

  if (sourceLabel.length < 2) {
    throw new Error('Source label must be at least 2 characters.');
  }

  try {
    const ref = doc(db, 'dam_status', 'latest');
    await setDoc(ref, {
      currentFeet,
      gatesOpen,
      inflowStatus,
      rainfallNote,
      sourceLabel,
      updatedByUid: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, DAM_STATUS_DOC_PATH);
  }
}
