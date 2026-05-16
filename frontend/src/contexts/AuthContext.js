import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { authApi, apiPrivate } from '../services/api';
import { recordAuditEvent } from '../utils/audit';

const AuthContext = createContext(null);

const ROLE_MAP = {
  admin: 'ADMIN',
  medecin: 'DOCTOR',
  médecin: 'DOCTOR',
  doctor: 'DOCTOR',
  secretaire: 'SECRETARY',
  secrétaire: 'SECRETARY',
  secretary: 'SECRETARY',
  patient: 'PATIENT',
  ADMIN: 'ADMIN',
  DOCTOR: 'DOCTOR',
  SECRETARY: 'SECRETARY',
  PATIENT: 'PATIENT',
};

export const normalizeUser = (rawUser = {}) => {
  const role = ROLE_MAP[rawUser.role] || ROLE_MAP[String(rawUser.role || '').toLowerCase()] || 'PATIENT';
  const firstName = rawUser.firstName || rawUser.first_name || rawUser.nom_complet?.split(' ')?.[0] || rawUser.username || '';
  const lastName = rawUser.lastName || rawUser.last_name || rawUser.nom_complet?.split(' ')?.slice(1).join(' ') || '';

  return {
    ...rawUser,
    role,
    firstName,
    lastName,
    fullName: rawUser.nom_complet || `${firstName} ${lastName}`.trim(),
  };
};

export const buildMockUser = (email) => normalizeUser({
  id: 'demo',
  username: email,
  email,
  role: email.includes('admin')
    ? 'admin'
    : email.includes('doctor') || email.includes('medecin')
      ? 'medecin'
      : email.includes('sec') || email.includes('julie')
        ? 'secretaire'
        : 'patient',
  first_name: email.split('@')[0],
  last_name: 'Démo',
});

const readStoredUser = () => {
  try {
    const saved = localStorage.getItem('careflow_user');
    return saved ? normalizeUser(JSON.parse(saved)) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem('careflow_token'));
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem('careflow_token')));
  const userRef = useRef(user);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const persistSession = useCallback((userData, authToken) => {
    const normalized = normalizeUser(userData);
    setUser(normalized);
    setToken(authToken);
    localStorage.setItem('careflow_user', JSON.stringify(normalized));
    localStorage.setItem('user', JSON.stringify(normalized));
    localStorage.setItem('careflow_token', authToken);
    localStorage.setItem('last_login', new Date().toLocaleString('fr-FR'));
    recordAuditEvent('LOGIN_SUCCESS', { userId: normalized.id, role: normalized.role });
    return normalized;
  }, []);

  const login = useCallback(async (credentialsOrUser, maybeToken) => {
    if (maybeToken) {
      return persistSession(credentialsOrUser, maybeToken);
    }

    const response = await authApi.login({
      username: credentialsOrUser.username || credentialsOrUser.email,
      email: credentialsOrUser.email,
      password: credentialsOrUser.password,
    });
    return persistSession(response.data.user, response.data.token);
  }, [persistSession]);

  const logout = useCallback((reason = 'USER_LOGOUT') => {
    recordAuditEvent('LOGOUT', { reason, userId: userRef.current?.id });
    setUser(null);
    setToken(null);
    localStorage.removeItem('careflow_user');
    localStorage.removeItem('user');
    localStorage.removeItem('careflow_token');
  }, []);

  useEffect(() => {
    const refreshProfile = async () => {
      const storedToken = localStorage.getItem('careflow_token');
      if (!storedToken) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await apiPrivate.get('/auth/profile/');
        const normalized = normalizeUser(response.data);
        setUser(normalized);
        setToken(storedToken);
        localStorage.setItem('careflow_user', JSON.stringify(normalized));
        localStorage.setItem('user', JSON.stringify(normalized));
      } catch {
        logout('TOKEN_INVALID');
      } finally {
        setAuthLoading(false);
      }
    };

    refreshProfile();
  }, [logout]);

  const value = useMemo(() => ({
    user,
    token,
    authLoading,
    isAuthenticated: Boolean(token && user),
    login,
    logout,
  }), [authLoading, login, logout, token, user]);

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = () => useContext(AuthContext);
