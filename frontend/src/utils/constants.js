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
