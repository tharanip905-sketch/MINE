import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { STORAGE_KEYS, removeFromStorage } from '../utils/storage';

const UniverseContext = createContext(null);

export function UniverseProvider({ children }) {
  const [session, setSession] = useState(null);
  const [pendingSession, setPendingSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [backendAvailable, setBackendAvailable] = useState(true);

  const verifySession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/session', {
        method: 'GET',
        credentials: 'include',
      });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        setBackendAvailable(false);
        setSession(null);
        return;
      }
      const data = await res.json();
      setBackendAvailable(true);
      if (data.authenticated && data.members) {
        setSession({
          member1: data.members.member1,
          member2: data.members.member2,
          photo: data.photo || '/images/profile-couple.jpg',
        });
      } else {
        setSession(null);
      }
    } catch {
      setBackendAvailable(false);
      setSession(null);
    } finally {
      setAuthChecking(false);
    }
  }, []);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  /**
   * Validates the two authorized names through the backend authentication endpoint.
   * Sets an HttpOnly signed cookie on the server; keeps pending state until the user
   * clicks "Enter Our Universe" on the welcome screen.
   */
  const loginWithNames = useCallback(async (firstName, secondName) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ firstName, secondName }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setBackendAvailable(false);
        return {
          ok: false,
          noBackend: true,
          message:
            'Backend authentication server is not running. Start the server (`npm run dev`) to unlock private access.',
        };
      }

      const data = await res.json();
      setBackendAvailable(true);

      if (!res.ok || !data.ok) {
        return {
          ok: false,
          message:
            data.message || 'Oops! Indha little universe namma rendu perukkaga mattum dhaan! 💜',
        };
      }

      const authed = {
        member1: data.members.member1,
        member2: data.members.member2,
        photo: data.photo || '/images/profile-couple.jpg',
      };
      setPendingSession(authed);
      return { ok: true, session: authed };
    } catch {
      setBackendAvailable(false);
      return {
        ok: false,
        noBackend: true,
        message:
          'Backend authentication server is unreachable. Start the backend server (`npm run dev`) to sign in.',
      };
    }
  }, []);

  const confirmEnterUniverse = useCallback(() => {
    if (pendingSession) {
      setSession(pendingSession);
      setPendingSession(null);
    }
  }, [pendingSession]);

  const logout = useCallback(async (clearAllPersonalData = false) => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Proceed clearing local client state even if offline
    }
    if (clearAllPersonalData) {
      Object.values(STORAGE_KEYS).forEach((key) => removeFromStorage(key));
    }
    setSession(null);
    setPendingSession(null);
  }, []);

  const value = {
    session,
    pendingSession,
    isAuthenticated: Boolean(session?.member1 && session?.member2),
    authChecking,
    backendAvailable,
    loginWithNames,
    confirmEnterUniverse,
    logout,
  };

  return <UniverseContext.Provider value={value}>{children}</UniverseContext.Provider>;
}

export function useUniverse() {
  const ctx = useContext(UniverseContext);
  if (!ctx) {
    throw new Error('useUniverse must be used inside UniverseProvider');
  }
  return ctx;
}
