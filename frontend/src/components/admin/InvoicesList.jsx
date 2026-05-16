import React from 'react';
import { FileText, CheckCircle2 } from 'lucide-react';
import { MOCK_INVOICES } from '../../data/mockData';
import Button from '../UI/Button';

export default function InvoicesList() {
  return (
    <div className="space-y-6">
      <h1 className="doc-page-title">Honoraires 2026</h1>
      <div className="care-card overflow-hidden">
        <div className="divide-y divide-border">
          {MOCK_INVOICES.map((invoice) => {
            const isPaid = invoice.statut === 'payee';
            return (
              <div key={invoice.id} className="grid items-center gap-4 p-5 md:grid-cols-[120px_1fr_120px_130px_150px]">
                <span className="font-bold text-text-primary">FAC-{String(invoice.id).padStart(4, '0')}</span>
                <span className="text-text-secondary">{invoice.patient_nom}</span>
                <span className="numeric font-bold text-text-primary">{invoice.montant_total} DH</span>
                <div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${isPaid ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                    {isPaid ? 'Payée' : 'En attente'}
                  </span>
                </div>
                <div className="flex justify-end">
                  {isPaid ? (
                    <div className="flex items-center gap-2 text-sm font-bold text-success">
                      <CheckCircle2 className="h-4 w-4" /> Encaissé
                    </div>
                  ) : (
                    <Button size="sm">Encaisser</Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
