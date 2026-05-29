import { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('aqva_token'));

  const login = useCallback(async (password) => {
    const { token } = await api.login(password);
    localStorage.setItem('aqva_token', token);
    setToken(token);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('aqva_token');
    setToken(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, isAuthed: !!token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
