import React from 'react';
import { FileText, ShieldCheck } from 'lucide-react';
import { maskEmail, maskNationalId, maskPhone } from '../../utils/security';

export default function PatientDetail({ patientMode = false }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">{patientMode ? 'Mon dossier médical' : 'Dossier patient'}</h1>
        <p className="mt-2 text-text-secondary">Informations essentielles avec masquage des données sensibles.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
        <div className="care-card p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-2xl bg-primary/10 p-3 text-primary"><ShieldCheck className="h-6 w-6" /></div>
            <div>
              <h2 className="font-bold text-text-primary">Fatima El Idrissi</h2>
              <p className="text-sm text-text-secondary">Dossier sécurisé</p>
            </div>
          </div>
          <div className="space-y-3 text-sm">
            <p><span className="font-semibold text-text-primary">Email:</span> {maskEmail('fatima.elidrissi@example.ma')}</p>
            <p><span className="font-semibold text-text-primary">Téléphone:</span> {maskPhone('0612345678')}</p>
            <p><span className="font-semibold text-text-primary">NSS:</span> {maskNationalId('MA-2044-9821')}</p>
          </div>
        </div>
        <div className="care-card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-text-primary"><FileText className="h-5 w-5 text-primary" />Historique médical</h2>
          <div className="space-y-3">
            {['Bilan biologique validé', 'Consultation cardiologie', 'Ordonnance renouvelée', 'Consentement 09-08 signé'].map((item) => (
              <div key={item} className="rounded-xl border border-border p-4 text-sm font-medium text-text-secondary">{item}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
