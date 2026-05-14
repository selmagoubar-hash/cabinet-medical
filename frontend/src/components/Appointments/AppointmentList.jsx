import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus } from 'lucide-react';
import AppointmentCard from '../UI/AppointmentCard';
import { useAppointments } from '../../hooks/useAppointments';
import LoadingSpinner from '../UI/LoadingSpinner';

const appointments = [
  { patient: 'Fatima El Idrissi', doctor: 'Dr. Sarah Alaoui', date: '15 mai 2026', time: '14:30', status: 'Confirmé' },
  { patient: 'Youssef Amrani', doctor: 'Dr. Amine Tazi', date: '15 mai 2026', time: '16:00', status: 'En attente' },
  { patient: 'Meryem Berrada', doctor: 'Dr. Lina Bennani', date: '16 mai 2026', time: '11:15', status: 'Confirmé' },
];

export default function AppointmentList({ patientMode = false }) {
  const { appointments: remoteAppointments, loading, error, confirm, cancel } = useAppointments();
  const displayAppointments = remoteAppointments.length ? remoteAppointments : appointments;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">{patientMode ? 'Mes rendez-vous' : 'Rendez-vous'}</h1>
          <p className="mt-2 text-text-secondary">Agenda sécurisé et suivi des statuts.</p>
        </div>
        <Link to="/appointments/new" className="care-button-primary"><CalendarPlus className="h-4 w-4" />Créer un RDV</Link>
      </div>
      {loading && <LoadingSpinner label="Chargement des rendez-vous" />}
      {error && <div className="care-card border-danger/30 bg-danger/5 p-4 text-sm font-semibold text-danger">{error}</div>}
      <div className="care-card space-y-3 p-6">
        {displayAppointments.map((appointment) => (
          <AppointmentCard
            key={appointment.id || `${appointment.patient}-${appointment.time}`}
            {...appointment}
            patient={appointment.patient_nom || appointment.patient}
            doctor={appointment.medecin_nom || appointment.doctor}
            status={appointment.status || appointment.statut || appointment.status}
            onConfirm={confirm}
            onCancel={cancel}
          />
        ))}
      </div>
    </div>
  );
}
