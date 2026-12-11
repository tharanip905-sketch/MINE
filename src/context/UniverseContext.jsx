import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { STORAGE_KEYS, removeFromStorage } from '../utils/storage';
import { apiUrl } from '../utils/api';

const UniverseContext = createContext(null);

export function UniverseProvider({ children }) {
  const [session, setSession] = useState(null);
  const [pendingSession, setPendingSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [backendAvailable, setBackendAvailable] = useState(true);
  const [backendConfigured, setBackendConfigured] = useState(true);
  const [missingEnvVars, setMissingEnvVars] = useState([]);

  const verifySession = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/auth/session'), {
        method: 'GET',
        credentials: 'include',
      });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        setBackendAvailable(false);
        setBackendConfigured(false);
        setMissingEnvVars([]);
        setSession(null);
        return;
      }
      const data = await res.json();
      setBackendAvailable(true);
      setBackendConfigured(data.configured !== false);
      setMissingEnvVars(Array.isArray(data.missing) ? data.missing : []);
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
      setBackendConfigured(false);
      setSession(null);
    } finally {
      setAuthChecking(false);
    }
  }, []);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  /**
   * Validates both authorized member names and their private passwords through
   * the backend authentication endpoint. Sets an HttpOnly signed cookie on the server;
   * keeps pending state until the user clicks "Enter Our Universe".
   */
  const loginWithNames = useCallback(async ({ firstName, firstPassword, secondName, secondPassword }) => {
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ firstName, firstPassword, secondName, secondPassword }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setBackendAvailable(false);
        setBackendConfigured(false);
        return {
          ok: false,
          noBackend: true,
          message:
            'Authentication server is unreachable. Start the backend (`npm run dev:server`) and frontend (`npm run dev:client`) or configure VITE_API_BASE_URL.',
        };
      }

      const data = await res.json();
      setBackendAvailable(true);

      if (res.status === 503) {
        setBackendConfigured(false);
        return {
          ok: false,
          misconfigured: true,
          message:
            data.message ||
            'Server environment variables (ALLOWED_FIRST_NAME, ALLOWED_SECOND_NAME, SESSION_SECRET) are not configured.',
        };
      }

      setBackendConfigured(true);

      if (!res.ok || !data.ok) {
        return {
          ok: false,
          message:
            data.message ||
            'Oops! Name alladhu password thappa irukku… Indha little universe namma rendu perukkaga mattum dhaan! 💜',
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
      setBackendConfigured(false);
      return {
        ok: false,
        noBackend: true,
        message:
          'Authentication server is unreachable. Start the backend (`npm run dev:server`) and frontend (`npm run dev:client`) or verify your Vercel API deployment.',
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
      await fetch(apiUrl('/api/auth/logout'), {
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
    backendConfigured,
    missingEnvVars,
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
