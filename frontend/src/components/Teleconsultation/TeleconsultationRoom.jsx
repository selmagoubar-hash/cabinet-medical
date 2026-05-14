import React from 'react';
import { Mic, PhoneOff, Video } from 'lucide-react';

export default function TeleconsultationRoom({ patientMode = false }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Téléconsultation</h1>
        <p className="mt-2 text-text-secondary">{patientMode ? 'Salle patient sécurisée.' : 'Salle médecin avec accès dossier.'}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_.6fr]">
        <div className="flex aspect-video items-center justify-center rounded-2xl bg-text-primary text-white">
          <div className="text-center">
            <Video className="mx-auto mb-4 h-12 w-12 text-primary-light" />
            <p className="font-bold">Salle vidéo sécurisée</p>
            <p className="text-sm text-slate-300">Connexion chiffrée en attente</p>
          </div>
        </div>
        <div className="care-card p-6">
          <h2 className="mb-4 text-xl font-bold text-text-primary">Contrôles</h2>
          <div className="flex gap-3">
            <button className="rounded-xl bg-primary/10 p-3 text-primary"><Mic className="h-5 w-5" /></button>
            <button className="rounded-xl bg-primary/10 p-3 text-primary"><Video className="h-5 w-5" /></button>
            <button className="rounded-xl bg-danger/10 p-3 text-danger"><PhoneOff className="h-5 w-5" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
