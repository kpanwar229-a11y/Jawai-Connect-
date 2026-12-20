import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { User } from 'firebase/auth';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authBusy: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshAdminStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface LoadedFirebaseModules {
  firebase: typeof import('../firebase');
  firebaseAuth: typeof import('firebase/auth');
  firebaseFirestore: typeof import('firebase/firestore');
}

const AUTH_HINT_KEY = 'jc_auth_hint';

function hasPriorAuthHint(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(AUTH_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function setPriorAuthHint(signedIn: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (signedIn) {
      window.localStorage.setItem(AUTH_HINT_KEY, '1');
    } else {
      window.localStorage.removeItem(AUTH_HINT_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function shouldLoadAuthImmediately(): boolean {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname;
  return (
    p.startsWith('/admin') ||
    p.startsWith('/reviews') ||
    p.startsWith('/sightings') ||
    p.startsWith('/drivers') ||
    p.startsWith('/dam-status') ||
    p.startsWith('/list-property')
  );
}

async function resolveAdminStatus(
  user: User | null,
  mods: LoadedFirebaseModules
): Promise<boolean> {
  if (!user || !user.emailVerified) return false;

  try {
    await user.getIdToken();
  } catch {
    // Proceed with current token
  }

  // Strictly probe server-enforced sole-admin list rule on /admins (never expose owner email in client JS)
  try {
    const { collection, getDocs, limit, query } = mods.firebaseFirestore;
    await getDocs(query(collection(mods.firebase.db, 'admins'), limit(1)));
    return true;
  } catch {
    return false;
  }
}

function formatFriendlyAuthError(error: unknown): string | null {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const rawMessage = error instanceof Error ? error.message : String(error || '');

  if (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request' ||
    rawMessage.includes('popup-closed-by-user')
  ) {
    return null;
  }

  if (code === 'auth/unauthorized-domain' || rawMessage.includes('unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
    return `Domain "${host}" is not authorized in Firebase Authentication yet. Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains.`;
  }

  if (code === 'auth/popup-blocked' || rawMessage.includes('popup-blocked')) {
    return 'Google sign-in popup was blocked by your browser. Please allow popups or open JAWAI CONNECT directly in Chrome / Safari.';
  }

  if (code === 'auth/network-request-failed') {
    return 'Network error while signing in. Please check your internet connection and try again.';
  }

  return rawMessage || 'Sign-in could not be completed. Please try again.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(
    () => !shouldLoadAuthImmediately() && !hasPriorAuthHint()
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const modulesPromiseRef = useRef<Promise<LoadedFirebaseModules> | null>(null);

  const loadModules = useCallback((): Promise<LoadedFirebaseModules> => {
    if (!modulesPromiseRef.current) {
      modulesPromiseRef.current = Promise.all([
        import('../firebase'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ]).then(([firebase, firebaseAuth, firebaseFirestore]) => ({
        firebase,
        firebaseAuth,
        firebaseFirestore,
      }));
    }
    return modulesPromiseRef.current;
  }, []);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const initAuthListener = async () => {
      try {
        const mods = await loadModules();
        if (!active) return;
        unsubscribe = mods.firebaseAuth.onAuthStateChanged(
          mods.firebase.auth,
          async (nextUser) => {
            if (!active) return;
            setUser(nextUser);
            setPriorAuthHint(Boolean(nextUser));
            const adminFlag = await resolveAdminStatus(nextUser, mods);
            if (!active) return;
            setIsAdmin(adminFlag);
            setAuthReady(true);
          }
        );
      } catch {
        if (active) setAuthReady(true);
      }
    };

    if (shouldLoadAuthImmediately()) {
      void initAuthListener();
    } else if (hasPriorAuthHint() && typeof window !== 'undefined') {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => {
          void initAuthListener();
        }, { timeout: 2200 });
      } else {
        timeoutId = window.setTimeout(() => {
          void initAuthListener();
        }, 1600);
      }
    }

    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
      if (idleId !== undefined && typeof window !== 'undefined' && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [loadModules]);

  const refreshAdminStatus = useCallback(async () => {
    const mods = await loadModules();
    const current = mods.firebase.auth.currentUser;
    const adminFlag = await resolveAdminStatus(current, mods);
    setIsAdmin(adminFlag);
  }, [loadModules]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      const mods = await loadModules();
      const result = await mods.firebaseAuth.signInWithPopup(
        mods.firebase.auth,
        mods.firebase.googleProvider
      );
      setUser(result.user);
      setPriorAuthHint(true);
      const adminFlag = await resolveAdminStatus(result.user, mods);
      setIsAdmin(adminFlag);
      setAuthReady(true);
    } catch (error) {
      const friendly = formatFriendlyAuthError(error);
      if (friendly) {
        setAuthError(friendly);
      }
    } finally {
      setAuthBusy(false);
    }
  }, [loadModules]);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      const mods = await loadModules();
      await mods.firebaseAuth.signOut(mods.firebase.auth);
      setUser(null);
      setPriorAuthHint(false);
      setIsAdmin(false);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign-out failed.');
    } finally {
      setAuthBusy(false);
    }
  }, [loadModules]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        authBusy,
        authError,
        signInWithGoogle,
        signOutUser,
        refreshAdminStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
