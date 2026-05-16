import React, { useState, useMemo } from 'react';
import { ShieldCheck, Search, Filter, Clock } from 'lucide-react';
import { getAuditTrail } from '../../utils/audit';

export default function SecurityDashboard() {
  const [filterType, setFilterType] = useState('');
  const [filterDate, setFilterDate] = useState('');
  
  const allEvents = getAuditTrail();

  const filteredEvents = useMemo(() => {
    return allEvents.filter(event => {
      const matchType = !filterType || event.type.toLowerCase().includes(filterType.toLowerCase());
      const matchDate = !filterDate || event.createdAt.startsWith(filterDate);
      return matchType && matchDate;
    });
  }, [allEvents, filterType, filterDate]);

  const uniqueTypes = useMemo(() => {
    return Array.from(new Set(allEvents.map(e => e.type)));
  }, [allEvents]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Sécurité et Audit</h1>
          <p className="mt-2 text-text-secondary">Audit trail local des connexions et actions sensibles.</p>
        </div>
      </header>

      <div className="care-card p-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="mb-1 block text-xs font-bold uppercase text-text-secondary">Type d'action</label>
            <div className="relative">
              <Filter className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
              <select 
                className="care-input pl-10"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="">Tous les types</option>
                {uniqueTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="w-full md:w-48">
            <label className="mb-1 block text-xs font-bold uppercase text-text-secondary">Date</label>
            <input 
              type="date" 
              className="care-input"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="care-card overflow-hidden">
        <div className="border-b border-border bg-background/50 p-4">
          <h2 className="flex items-center gap-2 font-bold text-text-primary">
            <Clock className="h-4 w-4" />
            Journal des événements ({filteredEvents.length})
          </h2>
        </div>
        <div className="divide-y divide-border">
          {filteredEvents.length === 0 ? (
            <div className="py-12 text-center">
              <ShieldCheck className="mx-auto h-12 w-12 text-border" />
              <p className="mt-4 text-text-secondary">Aucun événement ne correspond à vos filtres.</p>
            </div>
          ) : filteredEvents.map((event) => (
            <div key={event.id} className="group p-4 transition hover:bg-background/50">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-bold text-text-primary">{event.type}</p>
                  <p className="mt-1 text-xs font-medium text-text-secondary">
                    Par: <span className="text-primary">{event.user}</span> ({event.userRole})
                  </p>
                  {event.details && (
                    <pre className="mt-2 overflow-x-auto rounded bg-background p-2 text-[10px] text-text-secondary">
                      {JSON.stringify(event.details, null, 2)}
                    </pre>
                  )}
                </div>
                <div className="text-right">
                  <p className="numeric text-sm font-semibold text-text-primary">
                    {new Date(event.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                  <p className="numeric text-xs text-text-secondary">
                    {new Date(event.createdAt).toLocaleTimeString('fr-FR')}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
