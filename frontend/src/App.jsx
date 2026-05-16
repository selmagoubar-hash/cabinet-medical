import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';

import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import AppLayout from './components/Layout/AppLayout';
import Landing from './components/Pages/Landing';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import PatientDashboard from './components/Dashboard/PatientDashboard';
import DoctorDashboard from './components/Dashboard/DoctorDashboard';
import AdminDashboard from './components/Dashboard/AdminDashboard';
import SecretaryDashboard from './components/Dashboard/SecretaryDashboard';
import PatientList from './components/Patients/PatientList';
import PatientForm from './components/Patients/PatientForm';
import PatientDetail from './components/Patients/PatientDetail';
import AppointmentList from './components/Appointments/AppointmentList';
import AppointmentForm from './components/Appointments/AppointmentForm';
import AppointmentEdit from './components/Appointments/AppointmentEdit';
import AppointmentCalendar from './components/Appointments/AppointmentCalendar';
import ConsultationList from './components/Consultations/ConsultationList';
import ConsultationForm from './components/Consultations/ConsultationForm';
import PrescriptionForm from './components/Consultations/PrescriptionForm';
import InvoiceList from './components/Billing/InvoiceList';
import PaymentForm from './components/Billing/PaymentForm';
import TeleconsultationRoom from './components/Teleconsultation/TeleconsultationRoom';
import SecurityDashboard from './components/Pages/SecurityDashboard';
import Profile from './components/Pages/Profile';
import Chatbot from './components/Chatbot/Chatbot';
import ClinicSettings from './components/Settings/ClinicSettings';
import SecuritySettings from './components/Settings/SecuritySettings';
import RolesManagement from './components/Settings/RolesManagement';
import Subscriptions from './components/Settings/Subscriptions';

const PublicLayout = ({ children }) => (
  <div className="min-h-screen bg-background font-sans">
    <Header />
    <main>{children}</main>
    <Footer />
  </div>
);

const Protected = ({ children, roles }) => (
  <AppLayout allowedRoles={roles}>{children}</AppLayout>
);

const Unauthorized = () => (
  <div className="mx-auto max-w-2xl">
    <div className="care-card p-8 text-center">
      <h1 className="doc-page-title">Accès non autorisé</h1>
      <p className="mt-2 text-sm text-text-secondary">Votre rôle ne permet pas d'ouvrir cette section.</p>
    </div>
  </div>
);

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PublicLayout><Landing /></PublicLayout>} />
      <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
      <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />

      <Route path="/patient" element={<Protected roles={['PATIENT']}><PatientDashboard /></Protected>} />
      <Route path="/patient/appointments" element={<Protected roles={['PATIENT']}><AppointmentList patientMode /></Protected>} />
      <Route path="/patient/teleconsultation" element={<Protected roles={['PATIENT']}><TeleconsultationRoom patientMode /></Protected>} />
      <Route path="/patient/records" element={<Protected roles={['PATIENT']}><PatientDetail patientMode /></Protected>} />

      <Route path="/admin" element={<Protected roles={['ADMIN', 'SECRETARY']}><AdminDashboard /></Protected>} />
      <Route path="/secretary" element={<Protected roles={['SECRETARY', 'ADMIN']}><SecretaryDashboard /></Protected>} />
      <Route path="/dashboard" element={<Protected roles={['DOCTOR', 'ADMIN']}><DoctorDashboard /></Protected>} />
      <Route path="/agendas" element={<Protected roles={['DOCTOR', 'ADMIN', 'SECRETARY']}><AppointmentCalendar /></Protected>} />
      <Route path="/rdv-en-ligne" element={<Protected roles={['ADMIN', 'SECRETARY']}><TeleconsultationRoom /></Protected>} />

      <Route path="/patients" element={<Protected roles={['DOCTOR', 'ADMIN', 'SECRETARY']}><PatientList /></Protected>} />
      <Route path="/patients/new" element={<Protected roles={['DOCTOR', 'ADMIN', 'SECRETARY']}><PatientForm /></Protected>} />
      <Route path="/patients/:id" element={<Protected roles={['DOCTOR', 'ADMIN', 'SECRETARY']}><PatientDetail /></Protected>} />

      <Route path="/appointments" element={<Protected roles={['DOCTOR', 'ADMIN', 'SECRETARY']}><AppointmentList /></Protected>} />
      <Route path="/appointments/new" element={<Protected roles={['DOCTOR', 'ADMIN', 'SECRETARY', 'PATIENT']}><AppointmentForm /></Protected>} />
      <Route path="/appointments/edit" element={<Protected roles={['DOCTOR', 'ADMIN', 'SECRETARY']}><AppointmentEdit /></Protected>} />
      <Route path="/appointments/calendar" element={<Navigate to="/agendas" replace />} />

      <Route path="/consultations" element={<Protected roles={['DOCTOR', 'ADMIN']}><ConsultationList /></Protected>} />
      <Route path="/consultations/new" element={<Protected roles={['DOCTOR', 'ADMIN']}><ConsultationForm /></Protected>} />
      <Route path="/consultations/prescription" element={<Protected roles={['DOCTOR', 'ADMIN']}><PrescriptionForm /></Protected>} />

      <Route path="/billing" element={<Protected roles={['DOCTOR', 'ADMIN', 'SECRETARY']}><InvoiceList /></Protected>} />
      <Route path="/billing/payment" element={<Protected roles={['DOCTOR', 'ADMIN', 'SECRETARY']}><PaymentForm /></Protected>} />
      <Route path="/honoraires" element={<Protected roles={['ADMIN', 'SECRETARY']}><InvoiceList /></Protected>} />

      <Route path="/teleconsultation" element={<Protected roles={['DOCTOR', 'ADMIN', 'PATIENT']}><TeleconsultationRoom /></Protected>} />
      <Route path="/chatbot" element={<Protected roles={['DOCTOR', 'ADMIN', 'PATIENT']}><Chatbot /></Protected>} />
      <Route path="/profile" element={<Protected><Profile /></Protected>} />
      <Route path="/security" element={<Protected roles={['ADMIN', 'SECRETARY']}><SecurityDashboard /></Protected>} />
      <Route path="/configuration" element={<Protected roles={['ADMIN']}><ClinicSettings /></Protected>} />
      <Route path="/utilisateurs" element={<Protected roles={['ADMIN']}><SecuritySettings /></Protected>} />
      <Route path="/roles" element={<Protected roles={['ADMIN']}><RolesManagement /></Protected>} />
      <Route path="/abonnements" element={<Protected roles={['ADMIN']}><Subscriptions /></Protected>} />
      <Route path="/unauthorized" element={<Protected><Unauthorized /></Protected>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
