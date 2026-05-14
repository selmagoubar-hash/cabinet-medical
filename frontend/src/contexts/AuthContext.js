import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { recordAuditEvent } from '../utils/audit';

const AuthContext = createContext(null);

const ROLE_PROFILES = {
  PATIENT: { firstName: 'Fatima', lastName: 'El Idrissi', phone: '0612345678' },
  DOCTOR: { firstName: 'Dr. Sarah', lastName: 'Alaoui', phone: '0522441188' },
  ADMIN: { firstName: 'Nadia', lastName: 'Benali', phone: '0522441199' },
  SECRETARY: { firstName: 'Julie', lastName: 'secrétaire', phone: '0522441177' },
};

export const buildMockUser = (email) => {
  let role = 'PATIENT';
  if (email.includes('admin')) role = 'ADMIN';
  if (email.includes('doctor') || email.includes('medecin')) role = 'DOCTOR';
  if (email.includes('sec') || email.includes('julie')) role = 'SECRETARY';

  return {
    id: role.toLowerCase(),
    email,
    role,
    ...ROLE_PROFILES[role],
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('careflow_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('careflow_token'));

  const login = useCallback((userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('careflow_user', JSON.stringify(userData));
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('careflow_token', jwtToken);
    localStorage.setItem('last_login', new Date().toLocaleString('fr-FR'));
    recordAuditEvent('LOGIN_SUCCESS', { userId: userData.id, role: userData.role });
  }, []);

  const logout = useCallback((reason = 'USER_LOGOUT') => {
    recordAuditEvent('LOGOUT', { reason, userId: user?.id });
    setUser(null);
    setToken(null);
    localStorage.removeItem('careflow_user');
    localStorage.removeItem('user');
    localStorage.removeItem('careflow_token');
  }, [user?.id]);

  const value = useMemo(() => ({
    user,
    token,
    isAuthenticated: Boolean(token),
    login,
    logout,
  }), [login, logout, token, user]);

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = () => useContext(AuthContext);
