import React from 'react';
import { getAuditTrail } from '../../utils/audit';

export default function SecurityDashboard() {
  const events = getAuditTrail();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Sécurité</h1>
        <p className="mt-2 text-text-secondary">Audit trail local des connexions et actions sensibles.</p>
      </div>
      <div className="care-card p-6">
        {events.length === 0 ? (
          <p className="text-text-secondary">Aucun événement enregistré pour le moment.</p>
        ) : events.map((event) => (
          <div key={event.id} className="border-b border-border py-3 last:border-0">
            <p className="font-bold text-text-primary">{event.type}</p>
            <p className="text-sm text-text-secondary">{new Date(event.createdAt).toLocaleString('fr-FR')}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
