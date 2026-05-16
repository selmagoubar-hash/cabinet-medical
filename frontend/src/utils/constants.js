export const USER_ROLES = {
  ADMIN: 'ADMIN',
  DOCTOR: 'DOCTOR',
  SECRETARY: 'SECRETARY',
  PATIENT: 'PATIENT',
};

export const API_USER_ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'medecin',
  SECRETARY: 'secretaire',
  PATIENT: 'patient',
};

export const APPOINTMENT_STATUS = {
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
  PENDING: 'pending',
};

export const APPOINTMENT_STATUS_LABELS = {
  confirmed: 'Confirmé',
  cancelled: 'Annulé',
  completed: 'Terminé',
  pending: 'En attente',
  planifie: 'Confirmé',
  annule: 'Annulé',
  termine: 'Terminé',
};

export const INVOICE_STATUS = {
  PAID: 'paid',
  PENDING: 'pending',
};

export const INVOICE_STATUS_LABELS = {
  paid: 'Payée',
  payee: 'Payée',
  pending: 'En attente',
  en_attente: 'En attente',
};

// --- CONFIGURATION API MOBILE & WEB ---
// Sur Windows, tapez 'ipconfig' dans le terminal pour trouver votre adresse IPv4
const PC_IP = '192.168.1.100'; // À REMPLACER par votre IP locale (ex: 192.168.x.x)

const getBaseUrl = () => {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    // Si on est sur localhost ou 127.0.0.1, on utilise le backend local sur 8000
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://localhost:8000/api';
    }
    // Si on accède via une IP (réseau local), on utilise cette IP pour le backend
    if (/^[0-9.]+$/.test(host)) {
      return `http://${host}:8000/api`;
    }
  }
  
  // Par défaut (ou Mobile via Expo), on utilise l'IP configurée
  return `http://${PC_IP}:8000/api`;
};

export const BASE_URL = getBaseUrl();
