import React, { useEffect, useState } from 'react';
import { Clock, Lock, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function SecurityBanner() {
  const { isAuthenticated, user } = useAuth();
  const [isVisible, setIsVisible] = useState(true);
  const [timeLeft, setTimeLeft] = useState(15 * 60);
  const lastLogin = localStorage.getItem('last_login') || new Date().toLocaleString('fr-FR');

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const resetTimer = () => setTimeLeft(15 * 60);
    const timer = setInterval(() => setTimeLeft((value) => Math.max(0, value - 1)), 1000);
    ['mousedown', 'keydown', 'scroll', 'touchstart'].forEach((event) => document.addEventListener(event, resetTimer));

    return () => {
      clearInterval(timer);
      ['mousedown', 'keydown', 'scroll', 'touchstart'].forEach((event) => document.removeEventListener(event, resetTimer));
    };
  }, [isAuthenticated]);

  if (!isAuthenticated || !isVisible) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = `${timeLeft % 60}`.padStart(2, '0');

  return (
    <div className="bg-text-primary px-4 py-2 text-xs text-white md:text-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-semibold text-success">
            <ShieldCheck className="h-4 w-4" />
            Connexion sécurisée
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <Lock className="h-4 w-4" />
            {user?.role}
          </span>
          <span className="hidden text-slate-300 md:inline">Dernière connexion: {lastLogin}</span>
          <span className="hidden text-slate-300 lg:inline">Conformité RGPD et loi 09-08</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-semibold text-warning">
            <Clock className="h-4 w-4" />
            {minutes}:{seconds}
          </span>
          <button onClick={() => setIsVisible(false)} className="rounded-md p-1 text-slate-300 hover:bg-white/10 hover:text-white" aria-label="Masquer la bannière">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
