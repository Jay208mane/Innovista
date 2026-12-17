import {
  getIdTokenResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
  type Unsubscribe,
} from 'firebase/auth';
import {
  getFirebaseServices,
  isFirebaseAuthConfigured as checkAuthConfigured,
} from './firebaseConfig';

export interface AuthState {
  configured: boolean;
  user: User | null;
}

export function isFirebaseAuthConfigured(): boolean {
  return checkAuthConfigured();
}

export function subscribeToAuthState(
  callback: (state: AuthState) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const { configured, auth } = getFirebaseServices();
  if (!configured || !auth || !isFirebaseAuthConfigured()) {
    callback({ configured: false, user: null });
    return () => {};
  }

  return onAuthStateChanged(
    auth,
    (user) => callback({ configured: true, user }),
    onError
  );
}

export async function signInAdmin(email: string, password: string): Promise<User> {
  const { configured, auth } = getFirebaseServices();
  if (!configured || !auth || !isFirebaseAuthConfigured()) {
    throw new Error('Firebase Authentication is not configured.');
  }

  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function hasAdminClaim(user: User, forceRefresh = true): Promise<boolean> {
  const tokenResult = await getIdTokenResult(user, forceRefresh);
  return tokenResult.claims.admin === true;
}

export async function requireAdminUser(): Promise<User> {
  const { configured, auth } = getFirebaseServices();
  if (!configured || !auth) {
    throw new Error('Firebase Authentication is not configured.');
  }

  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in with an authorized administrator account to access admin data.');
  }

  const isAdmin = await hasAdminClaim(user, false);
  if (!isAdmin) {
    const refreshedIsAdmin = await hasAdminClaim(user, true);
    if (!refreshedIsAdmin) {
      throw new Error('The signed-in account does not have the required admin claim.');
    }
  }

  return user;
}

export async function signOutAdmin(): Promise<void> {
  const { auth } = getFirebaseServices();
  if (!auth) return;
  await signOut(auth);
}

export function getFirebaseAuthErrorMessage(error: unknown): string {
  const code =
    error instanceof Error && 'code' in error && typeof error.code === 'string'
      ? error.code
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'The email address or password is incorrect.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact an administrator.';
    case 'auth/too-many-requests':
      return 'Too many sign-in attempts. Wait a while and try again.';
    case 'auth/network-request-failed':
      return 'Could not reach Firebase. Check your connection and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is not enabled for this Firebase project.';
    case 'auth/invalid-api-key':
      return 'Firebase Authentication is misconfigured. Check the Firebase web app settings.';
    default:
      if (error instanceof Error && error.message === 'Firebase Authentication is not configured.') {
        return error.message;
      }
      return 'Authentication could not be completed. Please try again.';
  }
}
