import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, setToken, clearToken, getToken, saveUserData, getUserData } from '../api';

type User = {
  user_id: string;
  email: string;
  name: string;
  role: 'rider' | 'driver' | 'admin';
  [key: string]: any;
} | null;

type AuthContextType = {
  user: User;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, role: string) => Promise<void>;
  googleLogin: (sessionId: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null, loading: true,
  login: async () => {}, register: async () => {},
  googleLogin: async () => {}, logout: async () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token) { setLoading(false); return; }
      const userData = await api('/auth/me');
      setUser(userData);
      await saveUserData(userData);
    } catch {
      await clearToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { checkAuth(); }, [checkAuth]);

  const login = async (email: string, password: string) => {
    const data = await api('/auth/login', {
      method: 'POST', body: JSON.stringify({ email, password }),
    });
    await setToken(data.token);
    await saveUserData(data.user);
    setUser(data.user);
  };

  const register = async (email: string, password: string, name: string, role: string) => {
    const data = await api('/auth/register', {
      method: 'POST', body: JSON.stringify({ email, password, name, role }),
    });
    await setToken(data.token);
    await saveUserData(data.user);
    setUser(data.user);
  };

  const googleLogin = async (sessionId: string) => {
    const data = await api('/auth/google-session', {
      method: 'POST', body: JSON.stringify({ session_id: sessionId }),
    });
    await setToken(data.token);
    await saveUserData(data.user);
    setUser(data.user);
  };

  const logout = async () => {
    try { await api('/auth/logout', { method: 'POST' }); } catch {}
    await clearToken();
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const userData = await api('/auth/me');
      setUser(userData);
      await saveUserData(userData);
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
