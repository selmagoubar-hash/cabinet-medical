import React from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function PaymentForm() {
  const { register, handleSubmit } = useForm();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold text-text-primary">Paiement facture</h1>
      <form onSubmit={handleSubmit(() => toast.success('Paiement marqué comme reçu'))} className="care-card grid gap-5 p-6">
        <input className="care-input" placeholder="Référence facture" {...register('invoice')} />
        <input className="care-input" placeholder="Montant DH" {...register('amount')} />
        <select className="care-input" {...register('method')}>
          <option>Espèces</option>
          <option>Carte bancaire</option>
          <option>Virement</option>
        </select>
        <button className="care-button-primary" type="submit">Valider le paiement</button>
      </form>
    </div>
  );
}
