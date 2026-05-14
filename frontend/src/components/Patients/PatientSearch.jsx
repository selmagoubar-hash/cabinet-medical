import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { maskEmail, maskPhone } from '../../utils/security';

const defaultPatients = [
  { id: 1, name: 'Fatima El Idrissi', email: 'fatima.elidrissi@example.ma', phone: '0612345678' },
  { id: 2, name: 'Youssef Amrani', email: 'youssef.amrani@example.ma', phone: '0666778899' },
  { id: 3, name: 'Meryem Berrada', email: 'meryem.berrada@example.ma', phone: '0522441122' },
];

export default function PatientSearch({ patients = defaultPatients, onSelect }) {
  const [query, setQuery] = useState('');

  const suggestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return patients.slice(0, 3);
    return patients.filter((patient) => patient.name.toLowerCase().includes(normalized)).slice(0, 5);
  }, [patients, query]);

  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-text-primary">Rechercher un patient</label>
      <div className="relative">
        <Search className="absolute left-3 top-3.5 h-4 w-4 text-text-secondary" />
        <input
          className="care-input pl-10"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Nom du patient"
        />
      </div>
      <div className="mt-3 overflow-hidden rounded-md border border-border bg-white">
        {suggestions.map((patient) => (
          <button
            key={patient.id}
            type="button"
            onClick={() => onSelect?.(patient)}
            className="flex w-full items-center justify-between gap-3 border-b border-border px-4 py-3 text-left text-sm last:border-0 hover:bg-primary/5"
          >
            <span>
              <span className="block font-semibold text-text-primary">{patient.name}</span>
              <span className="text-xs text-text-secondary">{maskEmail(patient.email)}</span>
            </span>
            <span className="numeric text-xs text-text-secondary">{maskPhone(patient.phone)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
