import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Lock } from 'lucide-react';
import { logAction } from '../../utils/audit';
import { useAuth } from '../../contexts/AuthContext';

export default function TeleconsultationRoom({ patientMode = false }) {
  const { user } = useAuth();
  const [joined, setJoined] = useState(false);
  const [micEnabled, setMicEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);

  const isAdmin = user?.role === 'ADMIN';

  const joinRoom = () => {
    if (isAdmin) {
      toast.error("L'administrateur ne peut pas participer aux visios.");
      return;
    }
    setJoined(true);
    logAction('TELECONSULTATION_JOIN', { mode: patientMode ? 'patient' : 'doctor' });
    toast.success('Salle de téléconsultation ouverte');
  };

  const leaveRoom = () => {
    setJoined(false);
    logAction('TELECONSULTATION_LEAVE');
    toast('Téléconsultation terminée');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="doc-page-title">Téléconsultation</h1>
        <p className="mt-2 text-sm text-text-secondary">
          {isAdmin ? 'Supervision administrative chiffrée (Accès restreint)' : 
           patientMode ? 'Salle patient sécurisée.' : 'Salle médecin avec accès dossier.'}
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_.6fr]">
        <div className="flex aspect-video items-center justify-center rounded-lg bg-text-primary text-white relative">
          {isAdmin && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-sm rounded-lg">
              <Lock className="h-12 w-12 text-warning mb-4" />
              <p className="font-bold text-lg text-white">Accès Réservé</p>
              <p className="text-sm text-slate-300">Participation réservée au médecin et au patient.</p>
            </div>
          )}
          <div className="text-center">
            {videoEnabled && joined ? <Video className="mx-auto mb-4 h-12 w-12 text-primary-light" /> : <VideoOff className="mx-auto mb-4 h-12 w-12 text-slate-400" />}
            <p className="font-bold">{joined ? 'Téléconsultation en cours' : 'Salle vidéo sécurisée'}</p>
            <p className="text-sm text-slate-300">{joined ? 'Connexion chiffrée active' : 'Cliquez sur rejoindre pour démarrer'}</p>
          </div>
        </div>
        <div className="care-card p-6">
          <h2 className="mb-4 text-xl font-bold text-text-primary">Contrôles</h2>
          <div className="flex flex-wrap gap-3">
            {!joined && (
              <button 
                onClick={joinRoom} 
                disabled={isAdmin}
                className={`rounded-md px-4 py-3 text-sm font-semibold text-white ${isAdmin ? 'bg-slate-400 cursor-not-allowed' : 'bg-primary'}`}
                title={isAdmin ? "Réservé au médecin/patient" : ""}
              >
                Rejoindre
              </button>
            )}
            <button onClick={() => setMicEnabled((value) => !value)} className="rounded-md bg-primary/10 p-3 text-primary" aria-label="Micro">
              {micEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
            </button>
            <button onClick={() => setVideoEnabled((value) => !value)} className="rounded-md bg-primary/10 p-3 text-primary" aria-label="Caméra">
              {videoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
            </button>
            <button onClick={leaveRoom} disabled={!joined} className="rounded-md bg-danger/10 p-3 text-danger disabled:opacity-50" aria-label="Raccrocher">
              <PhoneOff className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-4 text-sm text-text-secondary">
            État: {joined ? 'connecté' : 'en attente'} · micro {micEnabled ? 'actif' : 'coupé'} · caméra {videoEnabled ? 'active' : 'coupée'}
          </p>
        </div>
      </div>
    </div>
  );
}
