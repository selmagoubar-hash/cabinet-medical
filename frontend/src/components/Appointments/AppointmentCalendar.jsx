import React from 'react';
import { RefreshCw } from 'lucide-react';
import { useAppointments } from '../../hooks/useAppointments';
import AppointmentCard from './AppointmentCard';
import Button from '../UI/Button';
import LoadingSpinner from '../UI/LoadingSpinner';

export default function AppointmentCalendar() {
  const { appointments, loading, error, refresh, confirm, cancel } = useAppointments({}, { autoRefreshMs: 60000 });

  const grouped = appointments.reduce((acc, appointment) => {
    const date = appointment.date_heure ? new Date(appointment.date_heure).toLocaleDateString('fr-FR') : 'Sans date';
    acc[date] = acc[date] || [];
    acc[date].push(appointment);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="doc-page-title">Calendrier des rendez-vous</h1>
          <p className="mt-2 text-sm text-text-secondary">Vue filtrée automatiquement selon le rôle connecté.</p>
        </div>
        <Button variant="secondary" onClick={refresh}><RefreshCw className="h-4 w-4" />Actualiser</Button>
      </div>

      {loading && <LoadingSpinner label="Chargement des rendez-vous sécurisés" />}
      {error && <div className="care-card border-danger/30 bg-danger/5 p-4 text-sm font-semibold text-danger">{error}</div>}

      {!loading && !error && (
        <div className="grid gap-4 xl:grid-cols-3">
          {Object.keys(grouped).length === 0 ? (
            <div className="care-card p-6 text-sm text-text-secondary">Aucun rendez-vous à afficher.</div>
          ) : Object.entries(grouped).map(([date, items]) => (
            <section key={date} className="care-card p-4">
              <h2 className="mb-4 font-semibold text-text-primary">{date}</h2>
              <div className="space-y-3">
                {items.map((appointment) => (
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
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
