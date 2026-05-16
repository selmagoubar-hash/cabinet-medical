import React from 'react';
import { Video, ShieldAlert, Monitor, Users } from 'lucide-react';

export default function Teleconsultation() {
  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="doc-page-title">Supervision Visio 2026</h1>
          <p className="mt-1 text-sm text-text-secondary">Accès administrateur : Surveillance et journalisation uniquement.</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-warning/10 px-3 py-1.5 text-xs font-bold text-warning">
          <ShieldAlert className="h-4 w-4" /> Mode Supervision Actif
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="relative aspect-video overflow-hidden rounded-2xl border-4 border-slate-900 bg-slate-950 shadow-2xl">
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/40 backdrop-blur-sm">
            <Monitor className="mb-4 h-16 w-16 text-slate-500" />
            <p className="text-lg font-bold text-white">Flux Vidéo Restreint</p>
            <p className="text-sm text-slate-400">Accès réservé aux praticiens et patients.</p>
          </div>
          <div className="absolute bottom-4 left-4 rounded bg-slate-900/80 px-3 py-1 text-[10px] font-bold text-success">
            EN DIRECT - CANAL SÉCURISÉ
          </div>
        </div>

        <div className="space-y-4">
          <div className="care-card p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-text-primary">
              <Users className="h-4 w-4" /> Participants actifs
            </h2>
            <div className="space-y-3">
              {[
                { name: 'Dr. Sarah Alaoui', role: 'Médecin', status: 'Connecté' },
                { name: 'M. Youssef Amrani', role: 'Patient', status: 'En attente' }
              ].map((p, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border border-border p-3 text-xs">
                  <span className="font-bold text-text-primary">{p.name}</span>
                  <span className="text-text-secondary">{p.role}</span>
                  <span className="font-bold text-success">{p.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="care-card bg-slate-50 p-5">
            <h2 className="mb-3 text-sm font-bold text-text-primary text-center">Contrôles de Supervision</h2>
            <div className="grid grid-cols-2 gap-2">
              <button disabled className="care-button-secondary cursor-not-allowed opacity-50">Journaliser</button>
              <button disabled className="care-button-secondary cursor-not-allowed opacity-50">Signaler</button>
            </div>
            <p className="mt-3 text-[10px] text-center text-text-secondary">
              Les contrôles micro et caméra sont désactivés pour le rôle Administrateur.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
