import axios from 'axios';
import { API_BASE_URL, STORAGE_KEYS } from '../utils/constants';
import { normalizeList } from '../utils/helpers';
import { storageService } from './storageService';

console.log('API initialisee avec baseURL:', API_BASE_URL);

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

let onUnauthorizedCallback = null;

export const setOnUnauthorized = (cb) => {
  onUnauthorizedCallback = cb;
};

const PUBLIC_ENDPOINTS = ['/auth/login/', '/auth/register/'];

const isPublicEndpoint = (url = '') => {
  return PUBLIC_ENDPOINTS.some((endpoint) => url.includes(endpoint));
};

apiClient.interceptors.request.use(async (config) => {
  const token = await storageService.getToken();

  if (!token && !isPublicEndpoint(config.url)) {
    if (onUnauthorizedCallback) {
      await onUnauthorizedCallback();
    }

    return Promise.reject({
      message: 'Non authentifie',
      response: { status: 401 },
    });
  }

  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    console.log(`${response.status} ${response.config.url}`);
    return response;
  },
  async (error) => {
    const status = error.response?.status;

    if ((status === 401 || status === 403) && onUnauthorizedCallback) {
      await onUnauthorizedCallback();
    }

    return Promise.reject(error);
  }
);

const getList = async (url, params) => normalizeList((await apiClient.get(url, { params })).data);
const post = async (url, data) => (await apiClient.post(url, data)).data;
const patch = async (url, data) => (await apiClient.patch(url, data)).data;
const remove = async (url) => (await apiClient.delete(url)).data;

export const api = {
  auth: {
    login: (credentials) => post('/auth/login/', credentials),
    register: (payload) => post('/auth/register/', payload),
    profile: () => apiClient.get('/auth/profile/').then((res) => res.data),
    updateProfile: (payload) => patch('/auth/profile/', payload),
  },
  patients: {
    list: (params) => getList('/patients/', params),
    create: (data) => post('/patients/', data),
    update: (id, data) => patch(`/patients/${id}/`, data),
    delete: (id) => remove(`/patients/${id}/`),
    mobileProfile: () => apiClient.get('/mobile/patient/profile/').then((res) => res.data),
  },
  doctors: {
    list: () => getList('/medecins/'),
  },
  users: {
    list: (params) => getList('/users/', params),
  },
  appointments: {
    list: (params) => getList('/rendez-vous/', params),
    create: (data) => post('/rendez-vous/', data),
    update: (id, data) => patch(`/rendez-vous/${id}/`, data),
    delete: (id) => remove(`/rendez-vous/${id}/`),
    cancel: (id) => post(`/rendez-vous/${id}/cancel/`),
    availableSlots: (params) => apiClient.get('/rendez-vous/available-slots/', { params }).then((res) => res.data),
    upcoming: () => getList('/mobile/patient/appointments/upcoming/'),
    past: () => getList('/mobile/patient/appointments/past/'),
  },
  consultations: {
    list: (params) => getList('/consultations/', params),
    create: (data) => post('/consultations/', data),
    update: (id, data) => patch(`/consultations/${id}/`, data),
    latest: () => getList('/mobile/patient/consultations/latest/'),
    mobileList: () => getList('/mobile/patient/consultations/'),
    prescriptionAdvice: (id) => apiClient.get(`/consultations/ordonnance/${id}/`).then((res) => res.data),
    askPrescription: (id, question, language) => post(`/consultations/ordonnance/${id}/ask/`, { question, language }),
  },
  medications: {
    list: (params) => getList('/medicaments/', params),
  },
  treatments: {
    list: (params) => getList('/patient/traitements/', params),
  },
  prescriptions: {
    list: () => getList('/mobile/patient/ordonnances/'),
  },
  billing: {
    list: (params) => getList('/factures/', params),
    create: (data) => post('/factures/', data),
    update: (id, data) => patch(`/factures/${id}/`, data),
    pay: (id, data) => post(`/factures/${id}/payer/`, data),
  },
  stats: {
    dashboard: () => apiClient.get('/dashboard/stats/').then((res) => res.data),
    daily: () => apiClient.get('/mobile/admin/stats/daily/').then((res) => res.data),
    monthly: () => apiClient.get('/mobile/admin/stats/monthly/').then((res) => res.data),
    doctors: () => apiClient.get('/mobile/admin/stats/doctors/').then((res) => res.data),
  },
  async cached(key, loader) {
    try {
      const data = await loader();
      await storageService.cache(key, data);
      return data;
    } catch (error) {
      const cached = await storageService.getCache(key, null);
      if (cached) return cached;
      throw error;
    }
  },
  persistUser: (user) => storageService.setJson(STORAGE_KEYS.user, user),
};
