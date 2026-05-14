import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { maskEmail, maskPhone } from '../../utils/security';

export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-text-primary">Mon profil</h1>
      <div className="care-card p-6">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        <div className="space-y-3 text-sm">
          <p><span className="font-semibold text-text-primary">Nom:</span> {user?.firstName} {user?.lastName}</p>
          <p><span className="font-semibold text-text-primary">Rôle:</span> {user?.role}</p>
          <p><span className="font-semibold text-text-primary">Email:</span> {maskEmail(user?.email)}</p>
          <p><span className="font-semibold text-text-primary">Téléphone:</span> {maskPhone(user?.phone)}</p>
        </div>
      </div>
    </div>
  );
}
