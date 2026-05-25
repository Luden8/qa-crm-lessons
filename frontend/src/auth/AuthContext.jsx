import { createContext, useEffect, useState, useCallback } from 'react';
import { apiClient, TOKEN_KEY, setUnauthorizedHandler } from '../api/client';
import { authApi } from '../api/auth';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => logout());
  }, [logout]);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setStatus('unauthenticated');
      return;
    }
    authApi.me()
      .then((d) => { setUser(d.user); setStatus('authenticated'); })
      .catch(() => { logout(); });
  }, [logout]);

  const login = async (loginValue, password) => {
    const data = await authApi.login(loginValue, password);
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    setStatus('authenticated');
    return data.user;
  };

  const register = async (form) => {
    const data = await authApi.register(form);
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    setStatus('authenticated');
    return data.user;
  };

  const refreshMe = async () => {
    const d = await authApi.me();
    setUser(d.user);
    return d.user;
  };

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout, refreshMe }}>
      {children}
    </AuthContext.Provider>
  );
}
