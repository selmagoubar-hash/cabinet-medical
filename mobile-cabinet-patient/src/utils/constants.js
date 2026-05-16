import Constants from 'expo-constants';

// ✅ Ajoute cette fonction
const getApiUrl = () => {
  // Récupère l'IP depuis l'URL d'Expo (ex: exp://192.168.30.99:8081)
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    return `http://${ip}:8000/api`;
  }
  // Fallback si pas d'IP trouvée
  return 'http://localhost:8000/api';
};

// ✅ Log pour debug - Affiche l'URL utilisée
console.log("🔧 IP détectée:", Constants.expoConfig?.hostUri);
console.log("🔧 API_BASE_URL =", getApiUrl());

export const API_BASE_URL = 
  Constants.expoConfig?.extra?.apiBaseUrl ||
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  getApiUrl();

export const STORAGE_KEYS = {
  token: 'auth_token',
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