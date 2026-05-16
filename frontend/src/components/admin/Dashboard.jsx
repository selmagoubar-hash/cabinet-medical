import React from 'react';
import { CreditCard, Users, Activity, CalendarDays, ShieldCheck } from 'lucide-react';
import StatCard from '../UI/StatCard';
import { MOCK_STATS } from '../../data/mockData';

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <header className="care-card border-primary/20 bg-primary/5 p-5">
        <p className="text-sm font-bold uppercase tracking-wider text-primary">Tableau de Bord Admin</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">Vue d'ensemble 2026</h1>
      </header>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard 
          title="Revenus" 
          value={`${MOCK_STATS.revenus_mois} DH`} 
          trend="+12% vs avril" 
          icon={CreditCard} 
          bgClass="bg-warning/10" 
          colorClass="text-warning" 
        />
        <StatCard 
          title="Patients" 
          value={MOCK_STATS.nombre_patients} 
          trend="+3 ce mois" 
          icon={Users} 
          bgClass="bg-primary/10" 
          colorClass="text-primary" 
        />
        <StatCard 
          title="Consultations" 
          value={`${MOCK_STATS.consultations_mois} consultations`} 
          trend="cette semaine" 
          icon={Activity} 
          bgClass="bg-secondary/10" 
          colorClass="text-secondary" 
        />
        <StatCard 
          title="Abonnement" 
          value={MOCK_STATS.plan_actif} 
          helper={`${MOCK_STATS.abonnements_actifs} licence active`} 
          icon={ShieldCheck} 
          bgClass="bg-success/10" 
          colorClass="text-success" 
        />
      </section>

      <div className="care-card p-6">
        <h2 className="mb-4 text-xl font-bold text-text-primary">Statut du système</h2>
        <div className="flex items-center gap-4 rounded-xl bg-background p-4 border border-border">
          <div className="h-3 w-3 animate-pulse rounded-full bg-success"></div>
          <div>
            <p className="text-sm font-bold text-text-primary">Serveurs opérationnels</p>
            <p className="text-xs text-text-secondary">Dernière vérification: 16 mai 2026 à 01:00</p>
          </div>
        </div>
      </div>
    </div>
  );
}
