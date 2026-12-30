import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from 'firebase/auth';
import {
  mapAuthErrorToKey,
  signOutAdmin,
  subscribeToAuthChanges,
  verifyAdminAccess,
  type AuthErrorKey,
} from '../services/authService';

interface AuthContextValue {
  user: User | null;
  isAuthorizedAdmin: boolean;
  isLoading: boolean;
  authError: AuthErrorKey | null;
  clearAuthError: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<AuthErrorKey | null>(null);

  useEffect(() => {
    let active = true;

    const unsubscribe = subscribeToAuthChanges((nextUser) => {
      if (!active) return;

      if (!nextUser) {
        setUser(null);
        setIsAuthorizedAdmin(false);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      void verifyAdminAccess()
        .then(async (allowed) => {
          if (!active) return;
          if (!allowed) {
            setUser(null);
            setIsAuthorizedAdmin(false);
            setAuthError('notAuthorized');
            await signOutAdmin().catch(() => {});
          } else {
            setUser(nextUser);
            setIsAuthorizedAdmin(true);
            setAuthError(null);
          }
        })
        .catch(async (error) => {
          if (!active) return;
          setUser(null);
          setIsAuthorizedAdmin(false);
          setAuthError(mapAuthErrorToKey(error));
          await signOutAdmin().catch(() => {});
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthorizedAdmin,
      isLoading,
      authError,
      clearAuthError,
      signOut: signOutAdmin,
    }),
    [user, isAuthorizedAdmin, isLoading, authError, clearAuthError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
