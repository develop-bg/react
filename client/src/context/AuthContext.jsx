import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('aqva_token'));
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Load the current user whenever we have a token
  useEffect(() => {
    let active = true;
    if (!token) { setUser(null); setReady(true); return; }
    api.me().then((r) => { if (active) { setUser(r.user); setReady(true); } })
      .catch(() => { if (active) { localStorage.removeItem('aqva_token'); setToken(null); setUser(null); setReady(true); } });
    return () => { active = false; };
  }, [token]);

  const applyAuth = useCallback((res) => {
    localStorage.setItem('aqva_token', res.token);
    setToken(res.token);
    if (res.user) setUser(res.user);
  }, []);

  const login = useCallback(async (email, password, captchaToken) => {
    applyAuth(await api.login(email, password, captchaToken));
  }, [applyAuth]);

  const register = useCallback(async (payload) => {
    applyAuth(await api.register(payload));
  }, [applyAuth]);

  const logout = useCallback(() => {
    localStorage.removeItem('aqva_token');
    setToken(null); setUser(null);
  }, []);

  const refresh = useCallback(async () => {
    try { const r = await api.me(); setUser(r.user); } catch { /* ignore */ }
  }, []);

  return (
    <AuthContext.Provider value={{
      token, user, ready,
      isAuthed: !!token,
      isAdmin: user?.role === 'admin',
      isCustomer: user?.role === 'customer',
      login, register, logout, refresh, applyAuth
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
