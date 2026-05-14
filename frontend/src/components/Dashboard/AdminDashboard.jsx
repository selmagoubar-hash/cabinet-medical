import React from 'react';
import { Activity, CalendarDays, CheckCircle2, CreditCard, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import StatCard from '../UI/StatCard';

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <header className="care-card border-primary/20 bg-primary/5 p-5">
        <p className="text-sm font-bold uppercase tracking-wider text-primary">Session sécurisée</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">Interface admin / secrétaire</h1>
        <p className="mt-2 text-text-secondary">
          Dernière connexion: {new Date().toLocaleDateString('fr-FR')} - Déconnexion automatique après 15 minutes.
        </p>
      </header>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Patients" value="6" trend="+6 ce mois" icon={Users} bgClass="bg-primary/10" colorClass="text-primary" />
        <StatCard title="Consultations" value="4" trend="cette semaine" icon={Activity} bgClass="bg-secondary/10" colorClass="text-secondary" />
        <StatCard title="Revenus mois" value="0 DH" helper="factures payées" icon={CreditCard} bgClass="bg-warning/10" colorClass="text-warning" />
        <StatCard title="RDV aujourd'hui" value="0" helper="agenda du jour" icon={CalendarDays} bgClass="bg-info/10" colorClass="text-info" />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="care-card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-text-primary">
            <ShieldCheck className="h-5 w-5 text-success" />
            Conformité 09-08
          </h2>
          <p className="mb-5 text-sm leading-6 text-text-secondary">
            Les dossiers patients sont masqués dans l'interface, les actions sensibles sont journalisées et les exports doivent être validés.
          </p>
          <div className="space-y-3">
            {['Chiffrement AES actif', 'Audit trail local actif', 'Masquage email et téléphone actif'].map((item) => (
              <div key={item} className="flex items-center justify-between rounded-xl bg-success/10 px-4 py-3 text-sm font-semibold text-success">
                <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4" />{item}</span>
                <span>OK</span>
              </div>
            ))}
          </div>
        </div>

        <div className="care-card p-6">
          <h2 className="mb-4 text-xl font-bold text-text-primary">Tâches administratives</h2>
          <div className="space-y-3">
            {['Vérifier factures impayées', 'Rappeler patients avec RDV en attente', 'Préparer les consentements 09-08', 'Archiver dossiers de la semaine'].map((task) => (
              <label key={task} className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3 text-sm font-semibold text-text-primary hover:bg-background">
                <input type="checkbox" className="h-5 w-5 rounded border-border text-primary" />
                {task}
              </label>
            ))}
          </div>
        </div>
      </section>

      <footer className="rounded-2xl bg-white px-5 py-4 text-sm font-semibold text-text-secondary">
        Rôle utilisateur: {user?.firstName || 'Julie'} - secrétaire
      </footer>
    </div>
  );
}
