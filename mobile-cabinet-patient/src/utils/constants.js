import Constants from 'expo-constants';

export const API_BASE_URL =
  Constants.expoConfig?.extra?.apiBaseUrl ||
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  'http://127.0.0.1:8000/api';

export const STORAGE_KEYS = {
  token: 'cabinet.token',
  user: 'cabinet.user',
  theme: 'cabinet.theme',
  language: 'cabinet.language',
  cachePrefix: 'cabinet.cache.',
  notificationToken: 'cabinet.notificationToken',
};

export const LANGUAGES = [
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'English' },
  { code: 'ar', label: 'العربية' },
  { code: 'darija', label: 'Darija' },
];

export const ROLES = [
  { value: 'admin', label: 'Administrateur' },
  { value: 'medecin', label: 'Médecin' },
  { value: 'secretaire', label: 'Secrétaire' },
  { value: 'patient', label: 'Patient' },
];
