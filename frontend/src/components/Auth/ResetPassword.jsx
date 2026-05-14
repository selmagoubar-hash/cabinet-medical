import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { getPasswordStrength } from '../../utils/security';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const { register, handleSubmit } = useForm();

  return (
    <form onSubmit={handleSubmit(() => toast.success('Mot de passe réinitialisé'))} className="care-card mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold text-text-primary">Nouveau mot de passe</h1>
      <input className="care-input" type="password" placeholder="Mot de passe" {...register('password', { onChange: (event) => setPassword(event.target.value) })} />
      <div className="h-2 rounded-full bg-border"><div className={`h-2 rounded-full ${strength.color}`} style={{ width: `${Math.max(1, strength.score) * 20}%` }} /></div>
      <button className="care-button-primary w-full" type="submit">Réinitialiser</button>
    </form>
  );
}
