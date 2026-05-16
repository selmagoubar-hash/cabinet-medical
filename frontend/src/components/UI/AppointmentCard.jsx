import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, XCircle, UserRound, RotateCcw, Trash2 } from 'lucide-react';
import { APPOINTMENT_STATUS_LABELS } from '../../utils/constants';
import Button from './Button';
import ConfirmDialog from './ConfirmDialog';
import { useAuth } from '../../contexts/AuthContext';

const statusClassMap = {
  confirmed: 'bg-success/10 text-success',
  planifie: 'bg-success/10 text-success',
  cancelled: 'bg-danger/10 text-danger',
  annule: 'bg-danger/10 text-danger',
  completed: 'bg-primary/10 text-primary',
  termine: 'bg-primary/10 text-primary',
  pending: 'bg-warning/10 text-warning',
};

export default function AppointmentCard({
  id,
  patient,
  patient_nom,
  doctor,
  medecin_nom,
  date,
  date_heure,
  time,
  status = 'pending',
  statut,
  onConfirm,
  onCancel,
  onDelete,
}) {
  const { user } = useAuth();
  const [dialog, setDialog] = useState(null);
  const normalizedStatus = statut || status || 'pending';
  const label = APPOINTMENT_STATUS_LABELS[normalizedStatus] || normalizedStatus;
  const appointmentDate = date || (date_heure ? new Date(date_heure).toLocaleDateString('fr-FR') : '-');
  const appointmentTime = time || (date_heure ? new Date(date_heure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '-');

  const confirmAction = async () => {
    const action = dialog;
    setDialog(null);
    if (action === 'confirm') await onConfirm?.(id);
    if (action === 'cancel') await onCancel?.(id);
    if (action === 'delete') await onDelete?.(id);
  };

  const isSecretaryOrAdmin = user?.role === 'SECRETARY' || user?.role === 'ADMIN';

  return (
    <article className="rounded-md border border-border bg-white p-4 transition hover:border-primary/40">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-md bg-primary/10 p-3 text-primary">
            <UserRound className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-text-primary">{patient || patient_nom}</h3>
            <p className="text-sm text-text-secondary">{doctor || medecin_nom}</p>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-text-secondary">
              <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{appointmentDate}</span>
              <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{appointmentTime}</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusClassMap[normalizedStatus] || statusClassMap.pending}`}>{label}</span>
          
          {/* Actions pour RDV en attente */}
          {normalizedStatus === 'pending' && (
            <>
              <Button variant="outline" className="px-3 py-1.5" onClick={() => setDialog('confirm')}>
                <CheckCircle2 className="h-4 w-4" />Confirmer
              </Button>
              <Button variant="danger" className="px-3 py-1.5" onClick={() => setDialog('cancel')}>
                <XCircle className="h-4 w-4" />Annuler
              </Button>
            </>
          )}

          {/* Actions pour RDV Confirmé/Planifié */}
          {(normalizedStatus === 'planifie' || normalizedStatus === 'confirmed') && (
            <>
              <Button variant="outline" className="px-3 py-1.5 text-info border-info/30 hover:bg-info/5">
                <RotateCcw className="h-4 w-4" />Reporter
              </Button>
              <Button variant="danger" className="px-3 py-1.5" onClick={() => setDialog('cancel')}>
                <XCircle className="h-4 w-4" />Annuler
              </Button>
            </>
          )}

          {/* Actions pour RDV Annulé */}
          {(normalizedStatus === 'annule' || normalizedStatus === 'cancelled') && (
            <Button variant="outline" className="px-3 py-1.5 text-danger border-danger/30" onClick={() => setDialog('delete')}>
              <Trash2 className="h-4 w-4" />Supprimer
            </Button>
          )}

          {/* RDV Terminé : Lecture seule */}
          {(normalizedStatus === 'termine' || normalizedStatus === 'completed') && (
            <span className="text-xs italic text-text-secondary">Dossier clos</span>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={Boolean(dialog)}
        title={
          dialog === 'confirm' ? 'Confirmer le rendez-vous' : 
          dialog === 'cancel' ? 'Annuler le rendez-vous' : 'Supprimer le rendez-vous'
        }
        message="Cette action sera envoyée au serveur et journalisée."
        onCancel={() => setDialog(null)}
        onConfirm={confirmAction}
      />
    </article>
  );
}
