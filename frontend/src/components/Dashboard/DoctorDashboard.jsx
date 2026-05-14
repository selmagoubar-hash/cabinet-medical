import React from 'react';
import { Activity, CalendarDays, CreditCard, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import ActivityChart from '../Charts/ActivityChart';
import RevenueChart from '../Charts/RevenueChart';
import StatusPieChart from '../Charts/StatusPieChart';
import AppointmentCard from '../UI/AppointmentCard';
import StatCard from '../UI/StatCard';

export default function DoctorDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold uppercase tracking-wider text-primary">Pilotage du cabinet</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">Bienvenue {user?.firstName} {user?.lastName}</h1>
        <p className="mt-2 text-text-secondary">Vue consolidée de l'activité médicale, des revenus et des rendez-vous.</p>
      </header>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Patients" value="6" trend="+6 ce mois" icon={Users} bgClass="bg-primary/10" colorClass="text-primary" />
        <StatCard title="Consultations" value="4" trend="cette semaine" icon={Activity} bgClass="bg-secondary/10" colorClass="text-secondary" />
        <StatCard title="Revenus mois" value="0 DH" helper="factures payées" icon={CreditCard} bgClass="bg-warning/10" colorClass="text-warning" />
        <StatCard title="RDV aujourd'hui" value="0" helper="agenda du jour" icon={CalendarDays} bgClass="bg-info/10" colorClass="text-info" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_.9fr]">
        <div className="care-card p-6">
          <h2 className="mb-5 text-xl font-bold text-text-primary">Activité mensuelle</h2>
          <ActivityChart />
        </div>
        <div className="care-card p-6">
          <h2 className="mb-5 text-xl font-bold text-text-primary">Répartition des rendez-vous</h2>
          <StatusPieChart />
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[.9fr_1.1fr]">
        <div className="care-card p-6">
          <h2 className="mb-5 text-xl font-bold text-text-primary">Indicateurs clés</h2>
          <div className="space-y-4">
            {[
              ['Taux d’annulation', '4.2%'],
              ['Nouveaux patients', '+12%'],
              ['Satisfaction', '4.9/5'],
              ['Temps moyen consultation', '28 min'],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between border-b border-border pb-3 last:border-0">
                <span className="text-sm text-text-secondary">{label}</span>
                <span className="font-bold text-text-primary">{value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="care-card p-6">
          <h2 className="mb-5 text-xl font-bold text-text-primary">Rendez-vous du jour</h2>
          <AppointmentCard patient="Aucun patient planifié" doctor="Agenda du jour" date="14 mai 2026" time="--:--" status="En attente" />
        </div>
      </section>

      <section className="care-card p-6">
        <h2 className="mb-5 text-xl font-bold text-text-primary">Revenus mensuels</h2>
        <RevenueChart />
      </section>
    </div>
  );
}
