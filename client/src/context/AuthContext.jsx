import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('bbms_token') || '');

  useEffect(() => {
    if (token) localStorage.setItem('bbms_token', token);
    else localStorage.removeItem('bbms_token');
  }, [token]);

  const value = useMemo(() => ({
    token,
    isAuthenticated: Boolean(token),
    login: (t) => setToken(t),
    logout: () => setToken(''),
  }), [token]);

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
