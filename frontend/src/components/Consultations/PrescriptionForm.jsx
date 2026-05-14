import React from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function PrescriptionForm() {
  const { register, handleSubmit } = useForm();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-text-primary">Ordonnance</h1>
      <form onSubmit={handleSubmit(() => toast.success('Ordonnance préparée'))} className="care-card grid gap-5 p-6">
        <input className="care-input" placeholder="Patient" {...register('patient')} />
        <textarea className="care-input" rows={6} placeholder="Médicaments, posologie et durée" {...register('prescription')} />
        <button className="care-button-primary" type="submit">Générer l'ordonnance</button>
      </form>
    </div>
  );
}
