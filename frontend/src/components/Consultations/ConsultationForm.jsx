import React from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function ConsultationForm() {
  const { register, handleSubmit } = useForm();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-3xl font-bold text-text-primary">Compte rendu de consultation</h1>
      <form onSubmit={handleSubmit(() => toast.success('Consultation enregistrée'))} className="care-card grid gap-5 p-6">
        <input className="care-input" placeholder="Patient" {...register('patient')} />
        <textarea className="care-input" rows={4} placeholder="Motif" {...register('reason')} />
        <textarea className="care-input" rows={5} placeholder="Diagnostic" {...register('diagnosis')} />
        <textarea className="care-input" rows={4} placeholder="Plan de traitement" {...register('plan')} />
        <button type="submit" className="care-button-primary">Enregistrer</button>
      </form>
    </div>
  );
}
