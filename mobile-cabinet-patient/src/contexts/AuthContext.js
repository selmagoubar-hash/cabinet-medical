import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../utils/constants';
import { api } from '../services/api';
import { storageService } from '../services/storageService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restore = async () => {
      const savedUser = await storageService.getJson(STORAGE_KEYS.user);
      const token = await storageService.getToken();
      if (savedUser && token) setUser(savedUser);
      setLoading(false);
    };
    restore();
  }, []);

  const signIn = async (credentials) => {
    const payload = await api.auth.login(credentials);
    await storageService.setToken(payload.token);
    await api.persistUser(payload.user);
    setUser(payload.user);
    return payload.user;
  };

  const register = async (values) => {
    const payload = await api.auth.register(values);
    await storageService.setToken(payload.token);
    await api.persistUser(payload.user);
    setUser(payload.user);
    return payload.user;
  };

  const signOut = async () => {
    await storageService.clearSession();
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, isAuthenticated: Boolean(user), signIn, register, signOut, setUser }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
