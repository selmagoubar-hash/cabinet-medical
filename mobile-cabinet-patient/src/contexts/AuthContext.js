import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../utils/constants';
import { api, setOnUnauthorized } from '../services/api';
import { storageService } from '../services/storageService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const signOut = useCallback(async () => {
    await storageService.clearSession();
    setUser(null);
  }, []);

  const verifySession = useCallback(async () => {
    const token = await storageService.getToken();
    const savedUser = await storageService.getJson(STORAGE_KEYS.user);

    if (!token) {
      await storageService.clearSession();
      setUser(null);
      return false;
    }

    if (savedUser) {
      setUser(savedUser);
    }

    return true;
  }, []);

  useEffect(() => {
    setOnUnauthorized(signOut);

    const restore = async () => {
      await verifySession();
      setLoading(false);
    };

    restore();
  }, [signOut, verifySession]);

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

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      signIn,
      register,
      signOut,
      setUser,
      verifySession,
    }),
    [user, loading, signOut, verifySession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
