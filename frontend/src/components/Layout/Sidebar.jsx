import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  CalendarDays,
  ChevronLeft,
  CreditCard,
  Euro,
  Home,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Tag,
  Users,
  Video,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const menuItems = [
  { path: '/admin', label: 'Accueil', icon: Home, roles: ['ADMIN', 'DOCTOR', 'SECRETARY'] },
  { path: '/agendas', label: 'Agendas', icon: CalendarDays, roles: ['ADMIN', 'DOCTOR', 'SECRETARY'] },
  { path: '/rdv-en-ligne', label: 'Rendez-vous en ligne', icon: Video, roles: ['ADMIN', 'SECRETARY'] },
  { path: '/patients', label: 'Patients', icon: Users, roles: ['ADMIN', 'DOCTOR', 'SECRETARY'] },
  { path: '/honoraires', label: 'Honoraires', icon: Euro, roles: ['ADMIN', 'SECRETARY'] },
  { path: '/abonnements', label: 'Abonnements', icon: CreditCard, roles: ['ADMIN'] },
  { path: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard, roles: ['ADMIN', 'DOCTOR'] },
  { path: '/utilisateurs', label: 'Utilisateurs', icon: ShieldCheck, roles: ['ADMIN'] },
  { path: '/roles', label: 'Rôles', icon: Tag, roles: ['ADMIN'] },
  { path: '/configuration', label: 'Configuration', icon: Settings, roles: ['ADMIN'] },
];

const patientItems = [
  { path: '/patient', label: 'Accueil', icon: Home },
  { path: '/patient/appointments', label: 'Mes rendez-vous', icon: CalendarDays },
  { path: '/patient/teleconsultation', label: 'Téléconsultation', icon: Video },
  { path: '/patient/records', label: 'Dossier médical', icon: ShieldCheck },
];

export default function Sidebar({ role }) {
  const [collapsed, setCollapsed] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const navItems = role === 'PATIENT' ? patientItems : menuItems.filter((item) => item.roles.includes(role));

  const handleLogout = () => {
    logout('USER_LOGOUT');
    navigate('/');
  };

  return (
    <aside className={`${collapsed ? 'w-20' : 'w-[260px]'} hidden shrink-0 border-r border-border bg-white transition-all duration-300 md:flex md:flex-col`}>
      <div className="flex items-center justify-between p-5">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="rounded-md bg-primary p-2 text-white"><Activity className="h-5 w-5" /></span>
          {!collapsed && <span className="text-xl font-semibold text-text-primary">Doc<span className="text-primary">dially</span></span>}
        </div>
        <button onClick={() => setCollapsed((value) => !value)} className="rounded-md p-2 text-text-secondary hover:bg-background" aria-label="Réduire le menu">
          <ChevronLeft className={`h-4 w-4 transition ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={['/patient', '/dashboard', '/admin'].includes(path)}
            className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold transition ${
              isActive ? 'bg-primary/10 text-primary' : 'text-text-secondary hover:bg-background hover:text-text-primary'
            }`}
            title={collapsed ? label : undefined}
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <div className="mb-3 flex items-center gap-3 rounded-md bg-background px-3 py-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </span>
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-text-primary">{user?.firstName} {user?.lastName}</span>
              <span className="block text-xs capitalize text-text-secondary">{user?.role?.toLowerCase()}</span>
            </span>
          )}
        </div>
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold text-danger hover:bg-danger/10">
          <LogOut className="h-5 w-5" />
          {!collapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  );
}
