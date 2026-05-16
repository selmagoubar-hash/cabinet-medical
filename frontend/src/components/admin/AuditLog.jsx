import React from 'react';
import { History, Search, Filter } from 'lucide-react';
import { MOCK_AUDIT_LOGS } from '../../data/mockData';

export default function AuditLog() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="doc-page-title">Journal d'Audit 2026</h1>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-text-secondary" />
            <input className="care-input h-9 pl-9 text-xs" placeholder="Rechercher..." />
          </div>
          <button className="care-button-secondary h-9 gap-2 text-xs"><Filter className="h-3 w-3" /> Filtrer</button>
        </div>
      </div>

      <div className="care-card overflow-hidden">
        <div className="bg-background/50 p-4 border-b border-border">
          <h2 className="flex items-center gap-2 text-sm font-bold text-text-primary">
            <History className="h-4 w-4" /> Activités récentes
          </h2>
        </div>
        <div className="divide-y divide-border">
          {MOCK_AUDIT_LOGS.map((log) => (
            <div key={log.id} className="grid items-center gap-4 p-4 text-xs md:grid-cols-[160px_1fr_120px_180px]">
              <span className="numeric font-medium text-text-secondary">
                {new Date(log.createdAt).toLocaleString('fr-FR')}
              </span>
              <div>
                <span className={`rounded px-2 py-0.5 font-bold ${
                  log.type.includes('DELETE') ? 'bg-danger/10 text-danger' : 
                  log.type.includes('UPDATE') ? 'bg-warning/10 text-warning' : 
                  log.type.includes('CREATE') ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'
                }`}>
                  {log.type}
                </span>
                {log.details && (
                  <span className="ml-2 text-text-secondary italic">
                    ({Object.entries(log.details).map(([k, v]) => `${k}:${v}`).join(', ')})
                  </span>
                )}
              </div>
              <span className="font-bold text-text-primary">{log.user}</span>
              <span className="text-right capitalize text-text-secondary">{log.userRole}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
