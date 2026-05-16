import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Activity, 
  CreditCard, 
  CalendarDays, 
  ShieldCheck, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  Lock,
  Clock,
  User,
  TrendingDown,
  Star,
  ArrowRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import StatCard from '../UI/StatCard';
import { useDashboardStats } from '../../hooks/useDashboardStats';
import LoadingSpinner from '../UI/LoadingSpinner';

export default function AdminDashboard() {
  const { stats, loading } = useDashboardStats();
  const [todos, setTodos] = useState([
    { id: 1, text: 'Vérifier factures impayées', completed: false },
    { id: 2, text: 'Rappeler patients avec RDV en attente', completed: false },
    { id: 3, text: 'Préparer les consentements 09-08', completed: false }
  ]);
  const [newTodo, setNewTodo] = useState('');

  if (loading) return <LoadingSpinner label="Chargement de votre centre de pilotage..." />;

  const addTodo = (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    setTodos([...todos, { id: Date.now(), text: newTodo, completed: false }]);
    setNewTodo('');
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  return (
    <div className="space-y-6">
      {/* Header Sécurisé */}
      <header className="care-card flex flex-col justify-between gap-4 border-primary/20 bg-primary/5 p-5 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2 text-primary">
            <Lock className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Connexion sécurisée</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-text-primary">Pilotage Stratégique - Docdially</h1>
        </div>
        <div className="flex items-center gap-3 text-sm font-semibold text-text-secondary">
          <Clock className="h-4 w-4 text-primary" />
          <span>{new Date().toLocaleString('fr-FR')}</span>
        </div>
      </header>

      {/* Statistiques KPI Principaux */}
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard 
          title="Patients" 
          value={stats.nombre_patients} 
          trend={`+${stats.nouveaux_patients_mois} ce mois`}
          icon={Users} 
          bgClass="bg-primary/10" 
          colorClass="text-primary" 
        />
        <StatCard 
          title="Consultations" 
          value={stats.nombre_consultations} 
          trend="cette semaine" 
          icon={Activity} 
          bgClass="bg-secondary/10" 
          colorClass="text-secondary" 
        />
        <StatCard 
          title="Taux d'annulation" 
          value={`${stats.taux_annulation}%`} 
          trend="stable" 
          icon={TrendingDown} 
          bgClass="bg-danger/10" 
          colorClass="text-danger" 
        />
        <StatCard 
          title="Satisfaction" 
          value={`${stats.satisfaction}/5`} 
          trend="Excellent" 
          icon={Star} 
          bgClass="bg-success/10" 
          colorClass="text-success" 
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Graphique d'activité */}
        <section className="care-card p-6">
          <h2 className="mb-6 text-lg font-bold text-text-primary">Activité Mensuelle (Rendez-vous)</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.stats_par_mois?.rendezvous}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <Tooltip 
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Area type="monotone" dataKey="total" stroke="var(--color-primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Revenus & Avoir */}
        <section className="space-y-6">
          <div className="care-card p-6 bg-slate-900 text-white">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-slate-400">Situation Financière</h2>
            <div className="space-y-6">
              <div>
                <p className="text-xs text-slate-400">Avoir (Total Facturé)</p>
                <p className="text-3xl font-bold">{stats.avoir_total?.toLocaleString()} DH</p>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800">
                <div 
                  className="h-full rounded-full bg-primary" 
                  style={{ width: `${(stats.revenus_totaux / stats.avoir_total * 100) || 0}%` }}
                />
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs text-slate-400">Revenus Encaissés</p>
                  <p className="text-xl font-bold text-success">{stats.revenus_totaux?.toLocaleString()} DH</p>
                </div>
                <Link to="/honoraires" className="text-xs font-bold text-primary hover:text-white flex items-center gap-1 transition">
                  Détails <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>

          <div className="care-card p-6">
            <h2 className="mb-4 text-lg font-bold text-text-primary">Agenda du jour</h2>
            <div className="space-y-3">
              {stats.agenda_aujourdhui?.length > 0 ? stats.agenda_aujourdhui.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-background border border-border">
                  <div>
                    <p className="text-sm font-bold text-text-primary">{item.patient_nom}</p>
                    <p className="text-xs text-text-secondary">{item.heure}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                    item.statut === 'planifie' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                  }`}>
                    {item.statut}
                  </span>
                </div>
              )) : (
                <div className="py-8 text-center">
                  <CalendarDays className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                  <p className="text-sm text-text-secondary italic">Aucun patient planifié aujourd'hui</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Footer Administrateur */}
      <footer className="flex items-center justify-between rounded-2xl bg-white px-6 py-4 shadow-sm border border-border">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
            AS
          </div>
          <div>
            <p className="text-sm font-bold text-text-primary">Admin System</p>
            <p className="text-[10px] uppercase tracking-widest text-text-secondary">Administrateur Principal</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-bold text-text-secondary">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-success" />
            Loi 09-08 / RGPD
          </div>
          <div className="flex items-center gap-2">
            <User className="h-3 w-3" />
            Rôle : ADMIN
          </div>
        </div>
      </footer>
    </div>
  );
}
