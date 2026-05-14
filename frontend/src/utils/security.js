import CryptoJS from 'crypto-js';

const SECRET_KEY = import.meta.env?.VITE_ENCRYPTION_KEY || 'careflow-secret-key-2026';
const LOGIN_STATE_KEY = 'careflow_login_state';
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export const encryptData = (data) => {
  try {
    const stringData = typeof data === 'string' ? data : JSON.stringify(data);
    return CryptoJS.AES.encrypt(stringData, SECRET_KEY).toString();
  } catch (error) {
    console.error('Erreur de chiffrement:', error);
    return '';
  }
};

export const decryptData = (encryptedData) => {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    try {
      return JSON.parse(decrypted);
    } catch {
      return decrypted;
    }
  } catch {
    return null;
  }
};

export const maskEmail = (email = '') => {
  if (!email) return '-';
  const [local = '', domain = ''] = email.split('@');
  if (!local || !domain) return 'données protégées';
  if (local.length <= 2) return email;
  return `${local.slice(0, 2)}***@${domain}`;
};

export const maskPhone = (phone = '') => {
  if (!phone) return '-';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length <= 6) return phone;
  return `${cleaned.slice(0, 2)}** ** ** ${cleaned.slice(-2)}`;
};

export const maskSSN = (ssn = '') => {
  if (!ssn) return '-';
  return `*** ** **** ${String(ssn).slice(-4)}`;
};

export const maskNationalId = maskSSN;

export const maskMedicalData = (text = '') => {
  if (!text) return '';
  return text.replace(/\b(?:diabète|diabete|VIH|cancer|hépatite|hepatite)\b/gi, '***');
};

export const maskName = (name = '') => {
  if (!name) return '-';
  if (name.length <= 3) return name;
  return `${name[0]}${'*'.repeat(name.length - 2)}${name[name.length - 1]}`;
};

export const getPasswordStrength = (password = '') => {
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  if (score <= 2) return { score, label: 'Faible', color: 'bg-danger' };
  if (score <= 4) return { score, label: 'Correct', color: 'bg-warning' };
  return { score, label: 'Fort', color: 'bg-success' };
};

const readLoginState = () => {
  try {
    return JSON.parse(localStorage.getItem(LOGIN_STATE_KEY)) || {};
  } catch {
    return {};
  }
};

export const getLoginLockStatus = (email) => {
  const state = readLoginState();
  const entry = state[email?.toLowerCase()] || { attempts: 0, lockedUntil: 0 };
  const remainingMs = Math.max(0, entry.lockedUntil - Date.now());
  return {
    attempts: entry.attempts,
    isLocked: remainingMs > 0,
    remainingMinutes: Math.ceil(remainingMs / 60000),
  };
};

export const registerFailedLogin = (email) => {
  const normalized = email?.toLowerCase();
  if (!normalized) return getLoginLockStatus(email);
  const state = readLoginState();
  const current = state[normalized] || { attempts: 0, lockedUntil: 0 };
  const attempts = current.attempts + 1;
  state[normalized] = {
    attempts,
    lockedUntil: attempts >= MAX_LOGIN_ATTEMPTS ? Date.now() + LOCK_DURATION_MS : 0,
  };
  localStorage.setItem(LOGIN_STATE_KEY, JSON.stringify(state));
  return getLoginLockStatus(email);
};

export const clearLoginAttempts = (email) => {
  const normalized = email?.toLowerCase();
  if (!normalized) return;
  const state = readLoginState();
  delete state[normalized];
  localStorage.setItem(LOGIN_STATE_KEY, JSON.stringify(state));
};
