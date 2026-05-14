import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { maskEmail, maskPhone } from '../../utils/security';

const patients = [
  { id: 1, name: 'Fatima El Idrissi', email: 'fatima.elidrissi@example.ma', phone: '0612345678', status: 'Suivi actif' },
  { id: 2, name: 'Youssef Amrani', email: 'youssef.amrani@example.ma', phone: '0666778899', status: 'Contrôle annuel' },
  { id: 3, name: 'Meryem Berrada', email: 'meryem.berrada@example.ma', phone: '0522441122', status: 'Dossier complet' },
];

export default function PatientList() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Patients</h1>
          <p className="mt-2 text-text-secondary">Liste masquée avec accès sécurisé aux dossiers.</p>
        </div>
        <Link to="/patients/new" className="care-button-primary"><Plus className="h-4 w-4" />Nouveau patient</Link>
      </div>
      <div className="care-card p-4">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-3.5 h-5 w-5 text-text-secondary" />
          <input className="care-input pl-10" placeholder="Rechercher un patient" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-text-secondary">
              <tr className="border-b border-border">
                <th className="py-3 font-semibold">Patient</th>
                <th className="py-3 font-semibold">Email masqué</th>
                <th className="py-3 font-semibold">Téléphone</th>
                <th className="py-3 font-semibold">Statut</th>
                <th className="py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id} className="border-b border-border last:border-0">
                  <td className="py-4 font-bold text-text-primary">{patient.name}</td>
                  <td className="py-4 text-text-secondary">{maskEmail(patient.email)}</td>
                  <td className="py-4 text-text-secondary">{maskPhone(patient.phone)}</td>
                  <td className="py-4"><span className="rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success">{patient.status}</span></td>
                  <td className="py-4"><Link to={`/patients/${patient.id}`} className="font-semibold text-primary">Voir dossier</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
