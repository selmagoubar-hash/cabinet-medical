import axios from 'axios';

const BASE_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiPrivate = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

apiPrivate.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('careflow_token');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authApi = {
  login: (payload) => api.post('/auth/login/', payload),
  register: (payload) => api.post('/auth/register/', payload),
  logout: () => apiPrivate.post('/auth/logout/'),
  refresh: () => apiPrivate.post('/auth/refresh/'),
};

export const patientApi = {
  list: () => apiPrivate.get('/patients/'),
  create: (payload) => apiPrivate.post('/patients/', payload),
  update: (id, payload) => apiPrivate.put(`/patients/${id}/`, payload),
  remove: (id) => apiPrivate.delete(`/patients/${id}/`),
};

export const appointmentApi = {
  list: (params) => apiPrivate.get('/rendez-vous/', { params }),
  create: (payload) => apiPrivate.post('/rendez-vous/', payload),
  update: (id, payload) => apiPrivate.put(`/rendez-vous/${id}/`, payload),
  remove: (id) => apiPrivate.delete(`/rendez-vous/${id}/`),
  confirm: (id) => apiPrivate.post(`/rendez-vous/${id}/confirm/`),
  cancel: (id) => apiPrivate.post(`/rendez-vous/${id}/cancel/`),
  availableSlots: (params) => apiPrivate.get('/rendez-vous/available-slots/', { params }),
};

export const consultationApi = {
  list: (params) => apiPrivate.get('/consultations/', { params }),
  create: (payload) => apiPrivate.post('/consultations/', payload),
  prescription: (id) => apiPrivate.get(`/consultations/${id}/ordonnance/`),
};

export const billingApi = {
  invoices: (params) => apiPrivate.get('/factures/', { params }),
  pay: (id, payload = {}) => apiPrivate.post(`/factures/${id}/pay/`, payload),
};

export const dashboardApi = {
  stats: () => apiPrivate.get('/dashboard/stats/'),
  charts: () => apiPrivate.get('/dashboard/charts/'),
};

export const chatbotApi = {
  ask: (payload) => apiPrivate.post('/chatbot/ask/', payload),
  ordonnance: (id) => apiPrivate.get(`/chatbot/ordonnance/${id}/`),
};

apiPrivate.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error?.response?.status === 401) {
      // Gérer le refresh token ou forcer la déconnexion
      localStorage.removeItem('careflow_token');
      localStorage.removeItem('careflow_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
