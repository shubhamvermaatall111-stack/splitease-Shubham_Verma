import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, tokenStore, setUnauthorizedHandler, unwrap } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // 'loading' (bootstrapping) | 'authenticated' | 'anonymous'
  const [status, setStatus] = useState('loading');

  const applySession = useCallback((session) => {
    tokenStore.set(session.token);
    setUser(session.user);
    setStatus('authenticated');
  }, []);

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setStatus('anonymous');
  }, []);

  // Bootstrap from a persisted token on first load.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const token = tokenStore.get();
      if (!token) {
        if (!cancelled) setStatus('anonymous');
        return;
      }
      try {
        const { user: me } = unwrap(await api.get('/auth/me'));
        if (!cancelled) {
          setUser(me);
          setStatus('authenticated');
        }
      } catch {
        if (!cancelled) clearSession();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  // When any request returns 401, drop the session.
  useEffect(() => {
    setUnauthorizedHandler(() => clearSession());
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const login = useCallback(
    async (email, password) => {
      const session = unwrap(await api.post('/auth/login', { email, password }));
      applySession(session);
      return session.user;
    },
    [applySession]
  );

  const register = useCallback(
    async (payload) => {
      const session = unwrap(await api.post('/auth/register', payload));
      applySession(session);
      return session.user;
    },
    [applySession]
  );

  const updateUser = useCallback((nextUser) => setUser(nextUser), []);

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated',
      isLoading: status === 'loading',
      login,
      register,
      logout: clearSession,
      updateUser,
    }),
    [user, status, login, register, clearSession, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>');
  }
  return context;
}
