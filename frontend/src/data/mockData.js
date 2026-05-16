export const MOCK_STATS = {
  revenus_mois: 9100,
  revenus_totaux: 25400,
  nombre_patients: 12,
  consultations_mois: 4,
  rdv_aujourdhui: 2,
  plan_actif: 'Cabinet Pro',
  abonnements_actifs: 1,
};

export const MOCK_USERS = [
  { id: 1, username: 'admin_sys', first_name: 'Admin', last_name: 'System', role: 'admin', email: 'admin@docdially.com', date_joined: '2026-01-01' },
  { id: 2, username: 'sarah_al', first_name: 'Sarah', last_name: 'Alaoui', role: 'medecin', email: 'sarah.alaoui@docdially.com', date_joined: '2026-02-15' },
  { id: 3, username: 'julie_pt', first_name: 'Julie', last_name: 'Petit', role: 'secretaire', email: 'julie.petit@docdially.com', date_joined: '2026-03-10' },
];

export const MOCK_INVOICES = [
  { id: 1, patient_nom: 'Fatima El Idrissi', montant_total: 300, statut: 'payee', date_emission: '2026-05-10' },
  { id: 2, patient_nom: 'Youssef Amrani', montant_total: 450, statut: 'en_attente', date_emission: '2026-05-12' },
  { id: 3, patient_nom: 'Meryem Berrada', montant_total: 600, statut: 'payee', date_emission: '2026-05-14' },
];

export const MOCK_AUDIT_LOGS = [
  { id: 'a1', type: 'LOGIN_SUCCESS', user: 'admin_sys', userRole: 'admin', createdAt: '2026-05-15T08:30:00Z' },
  { id: 'a2', type: 'UPDATE_PATIENT', user: 'julie_pt', userRole: 'secretaire', createdAt: '2026-05-15T09:15:00Z', details: { patientId: 5, field: 'phone' } },
  { id: 'a3', type: 'DELETE_APPOINTMENT', user: 'sarah_al', userRole: 'medecin', createdAt: '2026-05-15T10:00:00Z', details: { appointmentId: 102 } },
  { id: 'a4', type: 'CREATE_INVOICE', user: 'julie_pt', userRole: 'secretaire', createdAt: '2026-05-15T11:45:00Z' },
  { id: 'a5', type: 'LOGOUT', user: 'admin_sys', userRole: 'admin', createdAt: '2026-05-15T12:00:00Z' },
];
