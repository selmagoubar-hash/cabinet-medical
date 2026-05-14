import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { STORAGE_KEYS } from '../utils/constants';

const secureAvailable = async () => {
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
};

export const storageService = {
  async setToken(token) {
    if (await secureAvailable()) return SecureStore.setItemAsync(STORAGE_KEYS.token, token);
    return AsyncStorage.setItem(STORAGE_KEYS.token, token);
  },
  async getToken() {
    if (await secureAvailable()) return SecureStore.getItemAsync(STORAGE_KEYS.token);
    return AsyncStorage.getItem(STORAGE_KEYS.token);
  },
  async clearToken() {
    if (await secureAvailable()) return SecureStore.deleteItemAsync(STORAGE_KEYS.token);
    return AsyncStorage.removeItem(STORAGE_KEYS.token);
  },
  async setJson(key, value) {
    return AsyncStorage.setItem(key, JSON.stringify(value));
  },
  async getJson(key, fallback = null) {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  },
  async cache(key, value) {
    return this.setJson(`${STORAGE_KEYS.cachePrefix}${key}`, { value, cachedAt: new Date().toISOString() });
  },
  async getCache(key, fallback = []) {
    const cached = await this.getJson(`${STORAGE_KEYS.cachePrefix}${key}`);
    return cached?.value ?? fallback;
  },
  async clearSession() {
    await this.clearToken();
    await AsyncStorage.multiRemove([STORAGE_KEYS.user]);
  },
};
