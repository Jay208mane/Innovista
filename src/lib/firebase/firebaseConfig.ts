
import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';
import {
  connectStorageEmulator,
  getStorage,
  type FirebaseStorage,
} from 'firebase/storage';

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
}

export interface FirebaseServices {
  configured: boolean;
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Firestore | null;
  storage: FirebaseStorage | null;
}

const env = (import.meta.env ?? {}) as Record<string, string | undefined>;

const firebaseConfig: FirebaseEnvConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || undefined,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: env.VITE_FIREBASE_APP_ID ?? '',
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || undefined,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
  );
}

export function isFirebaseAuthConfigured(): boolean {
  return Boolean(isFirebaseConfigured() && firebaseConfig.authDomain);
}

export function isFirebaseStorageConfigured(): boolean {
  return Boolean(isFirebaseConfigured() && firebaseConfig.storageBucket);
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;

const emulatorApps = new WeakSet<FirebaseApp>();

export function connectFirebaseEmulators(app: FirebaseApp): void {
  if (
    env.VITE_USE_FIREBASE_EMULATORS !== 'true' ||
    emulatorApps.has(app)
  ) {
    return;
  }

  const host = '127.0.0.1';

  connectAuthEmulator(getAuth(app), `http://${host}:9099`, {
    disableWarnings: true,
  });

  connectFirestoreEmulator(getFirestore(app), host, 8080);

  if (isFirebaseStorageConfigured()) {
    connectStorageEmulator(getStorage(app), host, 9199);
  }

  emulatorApps.add(app);
}

export function getFirebaseServices(): FirebaseServices {
  if (!isFirebaseConfigured()) {
    return {
      configured: false,
      app: null,
      auth: null,
      db: null,
      storage: null,
    };
  }

  if (!appInstance) {
    appInstance =
      getApps().find((app) => app.name === '[DEFAULT]') ??
      initializeApp(firebaseConfig);

    authInstance = getAuth(appInstance);
    dbInstance = getFirestore(appInstance);
    storageInstance = isFirebaseStorageConfigured()
      ? getStorage(appInstance)
      : null;

    connectFirebaseEmulators(appInstance);
  }

  return {
    configured: true,
    app: appInstance,
    auth: authInstance,
    db: dbInstance,
    storage: storageInstance,
  };
}
