import React, { useEffect, useState } from 'react';
import { Activity, Calendar, FileText, Receipt, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { billingApi, consultationApi } from '../../services/api';
import { useAppointments } from '../../hooks/useAppointments';
import { maskEmail } from '../../utils/security';
import AppointmentCard from '../UI/AppointmentCard';
import MessageCard from '../UI/MessageCard';
import StatCard from '../UI/StatCard';
import LoadingSpinner from '../UI/LoadingSpinner';

const unwrap = (response) => response.data?.results || response.data || [];

export default function PatientDashboard() {
  const { user } = useAuth();
  const { appointments, loading: appointmentsLoading, confirm, cancel } = useAppointments();
  const [consultations, setConsultations] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [consultationsResponse, invoicesResponse] = await Promise.all([
          consultationApi.list(),
          billingApi.invoices(),
        ]);
        setConsultations(unwrap(consultationsResponse));
        setInvoices(unwrap(invoicesResponse));
      } catch (err) {
        setError(err?.response?.data?.detail || 'Impossible de charger le tableau de bord patient.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const prescriptions = consultations.filter((consultation) => consultation.ordonnance).length;
  const messages = [
    { sender: 'Secrétariat', message: 'Vos données médicales sont filtrées selon votre compte patient.', date: 'Aujourd’hui', unread: true },
  ];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold uppercase tracking-wider text-primary">Espace Patient</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">Bonjour {user?.firstName}</h1>
        <p className="mt-2 text-text-secondary">Votre parcours de soin est résumé ici, avec vos données sensibles protégées.</p>
      </header>

      <section className="care-card flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-md bg-primary/10 p-3 text-primary"><ShieldCheck className="h-6 w-6" /></div>
          <div>
            <p className="font-semibold text-text-primary">Email masqué</p>
            <p className="text-sm text-text-secondary">{maskEmail(user?.email)} données protégées</p>
          </div>
        </div>
        <span className="w-fit rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success">RBAC actif</span>
      </section>

      {(loading || appointmentsLoading) && <LoadingSpinner label="Chargement du dossier patient" />}
      {error && <div className="care-card border-danger/30 bg-danger/5 p-4 text-sm font-semibold text-danger">{error}</div>}

      <section className="grid gap-5 md:grid-cols-4">
        <StatCard title="Rendez-vous" value={appointments.length} helper="visibles pour vous" icon={Calendar} bgClass="bg-primary/10" colorClass="text-primary" />
        <StatCard title="Consultations" value={consultations.length} helper="historique médical" icon={Activity} bgClass="bg-secondary/10" colorClass="text-secondary" />
        <StatCard title="Ordonnances" value={prescriptions} helper="documents disponibles" icon={FileText} bgClass="bg-warning/10" colorClass="text-warning" />
        <StatCard title="Factures" value={invoices.length} helper="paiements et reçus" icon={Receipt} bgClass="bg-info/10" colorClass="text-info" />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="care-card p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-text-primary">Prochains rendez-vous</h2>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{appointments.length} visibles</span>
          </div>
          <div className="space-y-3">
            {appointments.slice(0, 4).map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                {...appointment}
                patient={appointment.patient_nom}
                doctor={appointment.medecin_nom}
                status={appointment.status || appointment.statut}
                onConfirm={confirm}
                onCancel={cancel}
              />
            ))}
            {!appointments.length && <p className="text-sm text-text-secondary">Aucun rendez-vous à venir.</p>}
          </div>
        </div>

        <div className="care-card p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-text-primary">Messagerie sécurisée</h2>
            <span className="rounded-full bg-danger px-2.5 py-1 text-xs font-bold text-white">{messages.length}</span>
          </div>
          <div className="space-y-3">
            {messages.map((message) => <MessageCard key={message.sender} {...message} />)}
          </div>
        </div>
      </section>
    </div>
  );
}
