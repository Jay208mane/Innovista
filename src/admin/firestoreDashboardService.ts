import {
  collection,
  getCountFromServer,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { requireAdminUser } from '../lib/firebase/authService';
import { getFirebaseServices } from '../lib/firebase/firebaseConfig';

export type LiveAdminCollection = 'products' | 'projects' | 'industries' | 'galleryItems';

export interface PrivateCollectionCounts {
  inquiries: number;
  quoteRequests: number;
  customers: number;
}

export function subscribeToLiveCollectionCount(
  collectionName: LiveAdminCollection,
  onCount: (count: number) => void,
  onError: (error: unknown) => void
): () => void {
  let active = true;
  let unsubscribe: Unsubscribe | undefined;

  void requireAdminUser()
    .then(() => {
      if (!active) return;
      const { configured, db } = getFirebaseServices();
      if (!configured || !db) {
        throw new Error('Firebase Firestore is not configured.');
      }
      unsubscribe = onSnapshot(
        collection(db, collectionName),
        (snapshot) => onCount(snapshot.size),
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

export async function getPrivateCollectionCounts(): Promise<PrivateCollectionCounts> {
  await requireAdminUser();
  const { configured, db } = getFirebaseServices();
  if (!configured || !db) {
    throw new Error('Firebase Firestore is not configured.');
  }

  const [inquiries, quoteRequests, customers] = await Promise.all([
    getCountFromServer(collection(db, 'contactEnquiries')),
    getCountFromServer(collection(db, 'quoteRequests')),
    getCountFromServer(collection(db, 'customers')),
  ]);

  return {
    inquiries: inquiries.data().count,
    quoteRequests: quoteRequests.data().count,
    customers: customers.data().count,
  };
}

export function getDashboardReadError(error: unknown): string {
  const code =
    error instanceof Error && 'code' in error && typeof error.code === 'string'
      ? error.code
      : '';

  if (code === 'permission-denied') {
    return 'Firestore denied this read. Confirm the admin-claim security rules are deployed.';
  }
  if (code === 'unauthenticated') {
    return 'Your Firebase session expired. Sign in again to reload these counts.';
  }
  if (code === 'unavailable') {
    return 'Firestore is temporarily unavailable. Try refreshing the counts.';
  }
  if (error instanceof Error && error.message.includes('admin claim')) {
    return 'Administrator access could not be verified. Sign in again or contact an administrator.';
  }
  return 'Could not load this count from Firestore. Try refreshing.';
}
