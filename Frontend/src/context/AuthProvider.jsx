// AuthProvider.jsx: Holds logged-in user, role, permissions, and can() helper. Written by Arun.

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getAuthToken, setAuthToken, clearAuthToken } from '../services/api';
import { devLogin, fetchMe } from '../services/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setRole(null);
      setPermissions([]);
      setLoading(false);
      return;
    }

    try {
      const data = await fetchMe();
      setUser(data.user || null);
      setRole(data.role || null);
      setPermissions(Array.isArray(data.permissions) ? data.permissions : []);
    } catch {
      clearAuthToken();
      setUser(null);
      setRole(null);
      setPermissions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = useCallback(async (email) => {
    const data = await devLogin(email);
    if (!data.token) {
      throw new Error('No token returned from server');
    }
    setAuthToken(data.token);
    setLoading(true);
    try {
      const me = await fetchMe();
      setUser(me.user || null);
      setRole(me.role || null);
      setPermissions(Array.isArray(me.permissions) ? me.permissions : []);
      return me;
    } catch (error) {
      clearAuthToken();
      setUser(null);
      setRole(null);
      setPermissions([]);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearAuthToken();
    setUser(null);
    setRole(null);
    setPermissions([]);
  }, []);

  const can = useCallback(
    (permission) => permissions.includes(permission),
    [permissions]
  );

  return (
    <AuthContext.Provider
      value={{ user, role, permissions, loading, login, logout, can }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
