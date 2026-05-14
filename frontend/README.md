# Docdially Frontend

Interface React/Vite pour cabinet médical: espace public, espace patient, administration Docdially, agendas, patients, honoraires et sécurité visible.

## Installation

```bash
npm install
npm run dev
```

Build production:

```bash
npm run build
```

## Routes principales

- `/` landing publique
- `/login` connexion sécurisée avec blocage après 5 échecs simulés
- `/admin` accueil admin/secrétaire
- `/dashboard` tableau de bord médecin/admin
- `/agendas` calendrier des rendez-vous
- `/appointments`, `/appointments/new`, `/appointments/edit`
- `/rdv-en-ligne` téléconsultation
- `/patients`, `/patients/new`, `/patients/:id`
- `/honoraires` factures, tarifs et paiements
- `/abonnements` plan actif
- `/utilisateurs` audit récent et comptes
- `/roles` matrice de rôles
- `/configuration` clinique, sécurité et export du journal d'audit
- `/patient`, `/patient/appointments`, `/patient/teleconsultation`, `/patient/records`

## Rôles de démonstration

Le login déduit le rôle depuis l'email:

- `patient@docdially.ma` ou tout email standard -> patient
- `doctor@docdially.ma` ou `medecin@docdially.ma` -> médecin
- `admin@docdially.ma` -> admin
- `sec@docdially.ma` -> secrétaire

Un mot de passe contenant `fail` simule un échec de connexion.

## Composants clés

- Layout: `AppLayout`, `Header`, `Sidebar`, `Footer`, `SecurityBanner`
- Auth: `Login`, `ForgotPassword`, `PrivateRoute`
- Appointments: `AppointmentList`, `AppointmentForm`, `AppointmentEdit`, `AppointmentCalendar`, `AvailabilitySlots`
- Patients: `PatientList`, `PatientSearch`, `PatientForm`, `PatientDetail`
- Billing: `InvoiceList`, `PaymentForm`
- Settings: `ClinicSettings`, `SecuritySettings`, `RolesManagement`, `Subscriptions`
- UI: `Button`, `Modal`, `ConfirmDialog`, `FormInput`, `FormSelect`, `FormDatePicker`, `ToastNotification`, `LoadingSpinner`, `DoctorCard`

## Sécurité frontend

- Masquage automatique: `maskEmail`, `maskPhone`, `maskSSN`, `maskName`, `maskMedicalData`
- Audit trail local: `logAction`, `recordAuditEvent`, `getAuditLog`
- Timeout d'inactivité: 15 minutes via `useSessionTimeout`
- Protection de routes par rôle via `AppLayout` et `PrivateRoute`
- Bannière de sécurité visible pour les sessions authentifiées

## API

Les wrappers Axios sont dans `src/services/api.js`. Configurez le backend avec:

```bash
VITE_API_URL=http://localhost:8000/api
VITE_ENCRYPTION_KEY=change-me
```

Avant production, remplacez les données mockées par les endpoints Django REST Framework.
