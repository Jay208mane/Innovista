import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  getFirebaseAuthErrorMessage,
  hasAdminClaim,
  isFirebaseAuthConfigured,
  signInAdmin,
  signOutAdmin,
  subscribeToAuthState,
} from '../lib/firebase/authService';

interface AdminAuthContextValue {
  configured: boolean;
  loading: boolean;
  user: User | null;
  authorized: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export const AdminAuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [configured, setConfigured] = useState(isFirebaseAuthConfigured);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let claimCheck = 0;

    try {
      const unsubscribe = subscribeToAuthState(
        (state) => {
          if (!active) return;
          setConfigured(state.configured);
          setUser(state.user);
          setError(null);
          const currentCheck = ++claimCheck;

          if (!state.configured || !state.user) {
            setAuthorized(false);
            setLoading(false);
            return;
          }

          setAuthorized(false);
          setLoading(true);
          void hasAdminClaim(state.user)
            .then((isAuthorized) => {
              if (active && currentCheck === claimCheck) setAuthorized(isAuthorized);
            })
            .catch((authError: unknown) => {
              if (active && currentCheck === claimCheck) {
                setAuthorized(false);
                setError(getFirebaseAuthErrorMessage(authError));
              }
            })
            .finally(() => {
              if (active && currentCheck === claimCheck) setLoading(false);
            });
        },
        (authError) => {
          if (!active) return;
          setUser(null);
          setAuthorized(false);
          setLoading(false);
          setError(getFirebaseAuthErrorMessage(authError));
        }
      );

      return () => {
        active = false;
        claimCheck += 1;
        unsubscribe();
      };
    } catch (authError: unknown) {
      setConfigured(false);
      setLoading(false);
      setError(getFirebaseAuthErrorMessage(authError));
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setError(null);
    try {
      await signInAdmin(email, password);
    } catch (authError: unknown) {
      setError(getFirebaseAuthErrorMessage(authError));
    }
  }, []);

  const signOut = useCallback(async () => {
    setError(null);
    try {
      await signOutAdmin();
    } catch (authError: unknown) {
      setError(getFirebaseAuthErrorMessage(authError));
      throw authError;
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({
      configured,
      loading,
      user,
      authorized,
      error,
      signIn,
      signOut,
      clearError,
    }),
    [configured, loading, user, authorized, error, signIn, signOut, clearError]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
};

export function useAdminAuth(): AdminAuthContextValue {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error('useAdminAuth must be used within AdminAuthProvider.');
  return context;
}
