import {
  deleteAdminRecord,
  listAdminRecords,
  saveAdminRecord,
  type AdminCollection,
} from './adminDataService';
import { getFirebaseServices } from '../lib/firebase/firebaseConfig';
import type { DocumentData } from 'firebase/firestore';

export interface AdminBackendStatus {
  authentication: 'configured' | 'not-configured';
  firestore: 'configured' | 'not-configured';
}

export function getAdminBackendStatus(): AdminBackendStatus {
  const { configured, auth, db } = getFirebaseServices();
  return {
    authentication: configured && auth ? 'configured' : 'not-configured',
    firestore: configured && db ? 'configured' : 'not-configured',
  };
}

export async function listAdminDocuments<T extends DocumentData>(
  collectionName: AdminCollection
): Promise<Array<T & { id: string }>> {
  return listAdminRecords<T>(collectionName);
}

export async function saveAdminDocument(
  collectionName: AdminCollection,
  value: DocumentData,
  id?: string
): Promise<string> {
  return saveAdminRecord(collectionName, value, id);
}

export async function deleteAdminDocument(
  collectionName: AdminCollection,
  id: string
): Promise<void> {
  return deleteAdminRecord(collectionName, id);
}
