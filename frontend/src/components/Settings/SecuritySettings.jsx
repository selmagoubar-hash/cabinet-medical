import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { getAuditLog } from '../../utils/audit';

export default function SecuritySettings() {
  const logs = getAuditLog().slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="doc-page-title">Utilisateurs</h1>
        <p className="mt-2 text-sm text-text-secondary">Suivi des accès sensibles et configuration des comptes.</p>
      </div>
      <div className="care-card overflow-hidden">
        <div className="border-b border-border p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-text-primary">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Journal d'audit récent
          </h2>
        </div>
        <div className="divide-y divide-border">
          {logs.length === 0 ? (
            <p className="p-5 text-sm text-text-secondary">Aucune action enregistrée.</p>
          ) : logs.map((log) => (
            <div key={log.id} className="grid gap-2 p-4 text-sm md:grid-cols-[180px_1fr_160px]">
              <span className="numeric text-text-secondary">{new Date(log.timestamp || log.createdAt).toLocaleString('fr-FR')}</span>
              <span className="font-semibold text-text-primary">{log.action || log.type}</span>
              <span className="text-text-secondary">{log.userRole}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
