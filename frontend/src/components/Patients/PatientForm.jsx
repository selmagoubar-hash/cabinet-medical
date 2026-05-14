import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';

const schema = z.object({
  firstName: z.string().min(2, 'Prénom requis'),
  lastName: z.string().min(2, 'Nom requis'),
  email: z.string().email('Email invalide'),
  phone: z.string().min(8, 'Téléphone requis'),
  address: z.string().min(4, 'Adresse requise'),
});

export default function PatientForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Fiche patient</h1>
        <p className="mt-2 text-text-secondary">Création ou mise à jour d'un dossier patient.</p>
      </div>
      <form onSubmit={handleSubmit(() => toast.success('Patient enregistré en brouillon'))} className="care-card grid gap-5 p-6 md:grid-cols-2">
        {[
          ['firstName', 'Prénom'],
          ['lastName', 'Nom'],
          ['email', 'Email'],
          ['phone', 'Téléphone'],
          ['address', 'Adresse'],
        ].map(([name, label]) => (
          <div key={name} className={name === 'address' ? 'md:col-span-2' : ''}>
            <label className="mb-1.5 block text-sm font-semibold text-text-primary">{label}</label>
            <input className="care-input" {...register(name)} />
            {errors[name] && <p className="mt-1 text-xs font-medium text-danger">{errors[name].message}</p>}
          </div>
        ))}
        <button className="care-button-primary md:col-span-2" type="submit">Enregistrer le patient</button>
      </form>
    </div>
  );
}
