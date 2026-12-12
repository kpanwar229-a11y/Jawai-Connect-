import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { collection, doc, getDoc, getDocs, limit, query } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';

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

async function resolveAdminStatus(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === 'jawaiconnect@gmail.com') return true;

  // Ensure a fresh auth token is attached before probing Firestore admin capability
  try {
    await user.getIdToken();
  } catch {
    // Proceed with current token
  }

  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    if (adminSnap.exists()) return true;
  } catch {
    // Not in /admins collection or no access
  }

  // Probe server-enforced admin list rule on /admins (strictly isAdmin() with zero filter conflicts)
  try {
    await getDocs(query(collection(db, 'admins'), limit(1)));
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
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      const adminFlag = await resolveAdminStatus(nextUser);
      if (!active) return;
      setIsAdmin(adminFlag);
      setAuthReady(true);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const refreshAdminStatus = useCallback(async () => {
    const current = auth.currentUser;
    const adminFlag = await resolveAdminStatus(current);
    setIsAdmin(adminFlag);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const adminFlag = await resolveAdminStatus(result.user);
      setIsAdmin(adminFlag);
    } catch (error) {
      const friendly = formatFriendlyAuthError(error);
      if (friendly) {
        setAuthError(friendly);
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signOut(auth);
      setIsAdmin(false);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign-out failed.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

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
