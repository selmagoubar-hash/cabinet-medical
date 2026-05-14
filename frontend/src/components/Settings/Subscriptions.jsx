import React from 'react';
import { CreditCard, ShieldCheck } from 'lucide-react';
import Button from '../UI/Button';

export default function Subscriptions() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="doc-page-title">Abonnements</h1>
        <p className="mt-2 text-sm text-text-secondary">Suivi du plan, des modules actifs et des accès sécurisés.</p>
      </div>
      <section className="care-card grid gap-5 p-5 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">
            <ShieldCheck className="h-4 w-4" />
            Plan actif
          </span>
          <h2 className="mt-4 text-2xl font-semibold text-text-primary">Docdially Cabinet Pro</h2>
          <p className="mt-2 text-sm text-text-secondary">Agendas, patients, honoraires, audit trail et conformité 09-08.</p>
        </div>
        <Button><CreditCard className="h-4 w-4" />Gérer la facturation</Button>
      </section>
    </div>
  );
}
