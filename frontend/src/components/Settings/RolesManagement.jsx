import React from 'react';

const roles = [
  { name: 'ADMIN', permissions: 'Accès complet, configuration, audit, facturation' },
  { name: 'DOCTOR', permissions: 'Patients, consultations, agendas, tableau de bord' },
  { name: 'SECRETARY', permissions: 'Patients, rendez-vous, honoraires, sécurité opérationnelle' },
  { name: 'PATIENT', permissions: 'Rendez-vous, téléconsultation, dossier personnel' },
];

export default function RolesManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="doc-page-title">Rôles</h1>
        <p className="mt-2 text-sm text-text-secondary">Permissions appliquées aux routes et à la navigation.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {roles.map((role) => (
          <article key={role.name} className="care-card p-5">
            <h2 className="text-lg font-semibold text-primary">{role.name}</h2>
            <p className="mt-2 text-sm text-text-secondary">{role.permissions}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
