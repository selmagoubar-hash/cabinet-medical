import axios from 'axios';

const API = axios.create({
    baseURL: 'http://127.0.0.1:8000/api',
    headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

// Fonction pour définir le token
export const setAuthToken = (token) => {
    if (token) {
        API.defaults.headers.common['Authorization'] = `Token ${token}`;
    } else {
        delete API.defaults.headers.common['Authorization'];
    }
};

// Initialiser le token depuis localStorage
const token = localStorage.getItem('access_token');
if (token) {
    setAuthToken(token);
}

// Intercepteur pour ajouter le token à chaque requête
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Token ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Intercepteur pour gérer les erreurs 401
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Services
export const authService = {
    login: (credentials) => API.post('/auth/login/', credentials),
    register: (userData) => API.post('/auth/register/', userData),
    logout: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        setAuthToken(null);
    },
    getProfile: () => API.get('/auth/profile/'),
};

export const dashboardService = {
    getStats: () => API.get('/dashboard/stats/'),
};

export const patientService = {
    getAll: () => API.get('/patients/'),
    getOne: (id) => API.get(`/patients/${id}/`),
    create: (data) => API.post('/patients/', data),
    update: (id, data) => API.put(`/patients/${id}/`, data),
    delete: (id) => API.delete(`/patients/${id}/`),
};

export const appointmentService = {
    getAll: () => API.get('/rendez-vous/'),
    getOne: (id) => API.get(`/rendez-vous/${id}/`),
    create: (data) => API.post('/rendez-vous/', data),
    update: (id, data) => API.put(`/rendez-vous/${id}/`, data),
    delete: (id) => API.delete(`/rendez-vous/${id}/`),
    confirm: (id) => API.post(`/rendez-vous/${id}/confirm/`),
    cancel: (id) => API.post(`/rendez-vous/${id}/cancel/`),
    getAvailableSlots: (params) => API.get('/rendez-vous/available-slots/', { params }),
    // CORRECTION : Ajouter le slash final
    autoSchedule: (data) => API.post('/rendez-vous/auto-schedule/', data),
};

export const userService = {
    getAll: (params = {}) => API.get('/users/', { params }),
    getOne: (id) => API.get(`/users/${id}/`),
};

// frontend/src/services/api.js
export const consultationService = {
    getAll: () => API.get('/consultations/'),
    getOne: (id) => API.get(`/consultations/${id}/`),
    create: (data) => API.post('/consultations/', data),
    update: (id, data) => API.put(`/consultations/${id}/`, data),
    delete: (id) => API.delete(`/consultations/${id}/`),
    getOrdonnance: (id) => API.get(`/ordonnances/${id}/`),
    getOrdonnanceByConsultation: (consultationId) => API.get(`/consultations/${consultationId}/ordonnance/`),
    createPrescription: (data) => API.post('/ordonnances/', data),
    getMedications: () => API.get('/medicaments/'),
};

export const billingService = {
    getAll: () => API.get('/factures/'),
    getOne: (id) => API.get(`/factures/${id}/`),
    create: (data) => API.post('/factures/', data),
    update: (id, data) => API.put(`/factures/${id}/`, data),
    delete: (id) => API.delete(`/factures/${id}/`),
    pay: (id, montant) => API.post(`/factures/${id}/payer/`, { montant_paye: montant }),
};

export const chatbotService = {
    getAdvice: (ordonnanceId) => API.get(`/consultations/ordonnance/${ordonnanceId}/`),
    askQuestion: (ordonnanceId, question) => API.post(`/consultations/ordonnance/${ordonnanceId}/ask/`, { question }),
};

export default API;