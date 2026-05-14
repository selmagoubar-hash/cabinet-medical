import React from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const { register, handleSubmit } = useForm();
  return (
    <form onSubmit={handleSubmit(() => toast.success('Lien de réinitialisation envoyé'))} className="care-card mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold text-text-primary">Mot de passe oublié</h1>
      <input className="care-input" type="email" placeholder="Email professionnel" {...register('email')} />
      <button className="care-button-primary w-full" type="submit">Envoyer le lien sécurisé</button>
    </form>
  );
}
