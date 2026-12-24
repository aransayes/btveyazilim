import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  apiLogActivity,
  apiLogin,
  apiLogout,
  apiPingActivity,
  apiRegisterStudent,
  type ApiResult,
  type AuthUser,
} from '../lib/supabaseApi';

interface AuthContextValue {
  user: AuthUser | null;
  sessionToken: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStudent: boolean;
  schemaMissing: boolean;
  login: (username: string, password: string) => Promise<ApiResult<{ token: string; user: AuthUser }>>;
  registerStudent: (username: string, password: string) => Promise<ApiResult>;
  logout: () => Promise<void>;
  logPageView: (path: string, label: string) => void;
  logClick: (path: string, label: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const HEARTBEAT_SECONDS = 30;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Oturum belirteci yalnızca bellekte tutulur (localStorage / sessionStorage kullanılmaz)
  const [user, setUser] = useState<AuthUser | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [schemaMissing, setSchemaMissing] = useState<boolean>(false);

  const tokenRef = useRef<string | null>(null);
  const userRef = useRef<AuthUser | null>(null);
  tokenRef.current = sessionToken;
  userRef.current = user;

  // Öğrencinin sitede aktif kaldığı süreyi her 30 saniyede bir veritabanına kaydeder
  useEffect(() => {
    if (!sessionToken || !user || user.role !== 'student') return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && tokenRef.current) {
        void apiPingActivity(tokenRef.current, HEARTBEAT_SECONDS);
      }
    }, HEARTBEAT_SECONDS * 1000);

    return () => window.clearInterval(timer);
  }, [sessionToken, user]);

  const login = useCallback(async (username: string, password: string) => {
    const res = await apiLogin(username, password);
    if (res.schemaMissing) setSchemaMissing(true);
    if (res.ok && res.data) {
      setSchemaMissing(false);
      setSessionToken(res.data.token);
      setUser(res.data.user);
    }
    return res;
  }, []);

  const registerStudent = useCallback(async (username: string, password: string) => {
    const res = await apiRegisterStudent(username, password);
    if (res.schemaMissing) setSchemaMissing(true);
    if (res.ok) setSchemaMissing(false);
    return res;
  }, []);

  const logout = useCallback(async () => {
    const currentToken = tokenRef.current;
    setUser(null);
    setSessionToken(null);
    if (currentToken) {
      await apiLogout(currentToken);
    }
  }, []);

  const logPageView = useCallback((path: string, label: string) => {
    if (!tokenRef.current || !userRef.current || userRef.current.role !== 'student') return;
    void apiLogActivity(tokenRef.current, 'page_view', path, label);
  }, []);

  const logClick = useCallback((path: string, label: string) => {
    if (!tokenRef.current || !userRef.current || userRef.current.role !== 'student') return;
    void apiLogActivity(tokenRef.current, 'click', path, label);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      sessionToken,
      isAuthenticated: Boolean(user && sessionToken),
      isAdmin: user?.role === 'admin',
      isStudent: user?.role === 'student',
      schemaMissing,
      login,
      registerStudent,
      logout,
      logPageView,
      logClick,
    }),
    [user, sessionToken, schemaMissing, login, registerStudent, logout, logPageView, logClick]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
