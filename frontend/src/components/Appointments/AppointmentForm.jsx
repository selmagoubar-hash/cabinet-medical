import React from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function AppointmentForm() {
  const { register, handleSubmit } = useForm();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Prise de rendez-vous</h1>
        <p className="mt-2 text-text-secondary">Planification avec médecin, date et motif.</p>
      </div>
      <form onSubmit={handleSubmit(() => toast.success('Rendez-vous créé en brouillon'))} className="care-card grid gap-5 p-6 md:grid-cols-2">
        <input className="care-input" placeholder="Patient" {...register('patient')} />
        <select className="care-input" {...register('doctor')}>
          <option>Dr. Sarah Alaoui</option>
          <option>Dr. Amine Tazi</option>
          <option>Dr. Lina Bennani</option>
        </select>
        <input className="care-input" type="date" {...register('date')} />
        <input className="care-input" type="time" {...register('time')} />
        <textarea className="care-input md:col-span-2" rows={4} placeholder="Motif de consultation" {...register('reason')} />
        <button className="care-button-primary md:col-span-2" type="submit">Confirmer le rendez-vous</button>
      </form>
    </div>
  );
}
