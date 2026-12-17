import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  type DocumentData,
  type Unsubscribe,
} from 'firebase/firestore';
import { requireAdminUser } from '../lib/firebase/authService';
import { getFirebaseServices } from '../lib/firebase/firebaseConfig';

export type AdminCollection =
  | 'products'
  | 'projects'
  | 'industries'
  | 'galleryItems'
  | 'contactEnquiries'
  | 'quoteRequests'
  | 'customers'
  | 'productEvents'
  | 'analyticsDaily'
  | 'siteSettings'
  | 'publicSiteSettings';

function getDb() {
  const { configured, db } = getFirebaseServices();
  if (!configured || !db) {
    throw new Error('Firebase Firestore is not configured.');
  }
  return db;
}

function stripUndefinedFields(value: DocumentData): DocumentData {
  const cleaned: DocumentData = {};
  for (const [key, entry] of Object.entries(value)) {
    if (entry !== undefined) {
      cleaned[key] = entry;
    }
  }
  return cleaned;
}

function toSortableTimestamp(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (
    typeof value === 'object' &&
    value !== null &&
    'toMillis' in value &&
    typeof (value as { toMillis: unknown }).toMillis === 'function'
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

function sortRecords<T extends DocumentData>(
  records: Array<T & { id: string }>,
  orderField?: string,
  direction: 'asc' | 'desc' = 'asc'
): Array<T & { id: string }> {
  if (!orderField) return records;

  return [...records].sort((left, right) => {
    const leftVal = left[orderField];
    const rightVal = right[orderField];

    if (orderField === 'createdAt' || orderField === 'updatedAt') {
      const diff = toSortableTimestamp(leftVal) - toSortableTimestamp(rightVal);
      return direction === 'desc' ? -diff : diff;
    }

    if (typeof leftVal === 'number' && typeof rightVal === 'number') {
      return direction === 'desc' ? rightVal - leftVal : leftVal - rightVal;
    }

    const comparison = String(leftVal ?? '').localeCompare(String(rightVal ?? ''));
    return direction === 'desc' ? -comparison : comparison;
  });
}

export function getAdminOperationErrorMessage(error: unknown): string {
  const code =
    error instanceof Error && 'code' in error && typeof error.code === 'string'
      ? error.code
      : '';

  switch (code) {
    case 'permission-denied':
      return 'Firestore denied permission for this operation. Verify your account has the admin=true custom claim and rules are deployed.';
    case 'unauthenticated':
      return 'Your administrator session expired. Sign out and sign in again.';
    case 'unavailable':
      return 'Firebase is temporarily unavailable. Check your network connection and retry.';
    default:
      if (error instanceof Error) return error.message;
      return 'The operation could not be completed.';
  }
}

export async function listAdminRecords<T extends DocumentData>(
  collectionName: AdminCollection,
  orderField?: string,
  direction: 'asc' | 'desc' = 'asc'
): Promise<Array<T & { id: string }>> {
  await requireAdminUser();
  const db = getDb();
  const snapshot = await getDocs(collection(db, collectionName));
  const records = snapshot.docs.map(
    (record) => ({ id: record.id, ...record.data() }) as T & { id: string }
  );
  return sortRecords(records, orderField, direction);
}

export function subscribeAdminRecords<T extends DocumentData>(
  collectionName: AdminCollection,
  onData: (records: Array<T & { id: string }>) => void,
  onError: (error: unknown) => void,
  orderField?: string,
  direction: 'asc' | 'desc' = orderField === 'createdAt' ? 'desc' : 'asc'
): Unsubscribe {
  let active = true;
  let unsubscribe: Unsubscribe | undefined;

  void requireAdminUser()
    .then(() => {
      if (!active) return;
      const db = getDb();
      unsubscribe = onSnapshot(
        collection(db, collectionName),
        (snapshot) => {
          const records = snapshot.docs.map(
            (record) => ({ id: record.id, ...record.data() }) as T & { id: string }
          );
          onData(sortRecords(records, orderField, direction));
        },
        onError
      );
    })
    .catch((error: unknown) => {
      if (active) onError(error);
    });

  return () => {
    active = false;
    unsubscribe?.();
  };
}

export async function saveAdminRecord(
  collectionName: AdminCollection,
  value: DocumentData,
  id?: string
): Promise<string> {
  await requireAdminUser();
  const db = getDb();
  const sanitized = stripUndefinedFields(value);

  if (collectionName === 'publicSiteSettings') {
    const targetId = id || 'website';
    const settingsPayload = {
      email: typeof sanitized.email === 'string' ? sanitized.email : '',
      phone: typeof sanitized.phone === 'string' ? sanitized.phone : '',
      address: typeof sanitized.address === 'string' ? sanitized.address : '',
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, collectionName, targetId), settingsPayload);
    return targetId;
  }

  const timestamped = { ...sanitized, updatedAt: serverTimestamp() };
  if (id) {
    await setDoc(doc(db, collectionName, id), timestamped, { merge: true });
    return id;
  }

  const created = await addDoc(collection(db, collectionName), {
    ...timestamped,
    createdAt: serverTimestamp(),
  });
  return created.id;
}

export async function deleteAdminRecord(collectionName: AdminCollection, id: string): Promise<void> {
  await requireAdminUser();
  const db = getDb();
  await deleteDoc(doc(db, collectionName, id));
}
