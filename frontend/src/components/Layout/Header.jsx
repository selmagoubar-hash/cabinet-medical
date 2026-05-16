import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Activity, Bell, CalendarPlus, Lock, LogOut, Menu, UserRound } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../hooks/useNotifications';

const titles = {
  '/admin': 'Accueil',
  '/dashboard': 'Tableau de bord',
  '/agendas': 'Agendas',
  '/appointments': 'Rendez-vous',
  '/appointments/edit': 'Modifier le rendez-vous',
  '/rdv-en-ligne': 'Rendez-vous en ligne',
  '/patients': 'Patients',
  '/honoraires': 'Honoraires',
  '/abonnements': 'Abonnements',
  '/utilisateurs': 'Utilisateurs',
  '/roles': 'Rôles',
  '/configuration': 'Configuration',
  '/security': 'Sécurité',
};

export default function Header({ isProtected = false }) {
  const { isAuthenticated, user, logout } = useAuth();
  const { enablePush, loading: notificationLoading, permission } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const currentTitle = titles[location.pathname] || titles[`/${location.pathname.split('/')[1]}`] || 'Cabinet médical';
  const homePath = user?.role === 'PATIENT' ? '/patient' : user?.role === 'DOCTOR' ? '/dashboard' : '/admin';

  const handleLogout = () => {
    logout('USER_LOGOUT');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 px-4 backdrop-blur md:px-8">
      <div className="flex h-16 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          {isProtected && (
            <button className="rounded-md p-2 text-text-secondary hover:bg-background md:hidden" aria-label="Ouvrir le menu">
              <Menu className="h-5 w-5" />
            </button>
          )}
          <Link to={isProtected ? homePath : '/'} className="flex shrink-0 items-center gap-2">
            <span className="rounded-md bg-primary p-2 text-white shadow-lg shadow-primary/20">
              <Activity className="h-5 w-5" />
            </span>
            <span className="hidden text-xl font-semibold tracking-tight text-text-primary sm:inline">Doc<span className="text-primary">dially</span></span>
          </Link>
          {isProtected && <h1 className="truncate text-lg font-semibold text-text-primary md:text-xl">{currentTitle}</h1>}
        </div>

        <div className="flex items-center gap-3">
          {isProtected && (
            <>
              <span className="hidden items-center gap-2 rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success lg:inline-flex">
                <Lock className="h-3.5 w-3.5" />
                Connexion sécurisée
              </span>
              <button
                type="button"
                onClick={enablePush}
                disabled={notificationLoading}
                className="relative rounded-md p-2.5 text-text-secondary hover:bg-background disabled:opacity-60"
                aria-label="Activer les notifications"
                title={permission === 'granted' ? 'Notifications activées' : 'Activer les notifications'}
              >
                <Bell className="h-5 w-5" />
                <span className={`absolute right-2 top-2 h-2 w-2 rounded-full ring-2 ring-white ${permission === 'granted' ? 'bg-success' : 'bg-danger'}`} />
              </button>
              <Link to="/appointments/new" className="hidden items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark sm:inline-flex">
                <CalendarPlus className="h-4 w-4" />
                RDV
              </Link>
            </>
          )}

          {isAuthenticated ? (
            <div className="flex items-center gap-3 border-l border-border pl-3">
              <Link to="/profile" className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-text-primary">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs capitalize text-text-secondary">{user?.role?.toLowerCase()}</p>
              </Link>
              <Link to="/profile" className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </Link>
              <button onClick={handleLogout} className="rounded-md p-2.5 text-text-secondary hover:bg-danger/10 hover:text-danger" aria-label="Déconnexion">
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/register" className="hidden rounded-md px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/10 sm:inline-flex">
                S'inscrire
              </Link>
              <Link to="/login" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark">
                <UserRound className="h-4 w-4" />
                Connexion
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
