import React from 'react';
import { UserCheck, Mail, Shield } from 'lucide-react';
import { MOCK_USERS } from '../../data/mockData';

export default function UsersList() {
  return (
    <div className="space-y-6">
      <h1 className="doc-page-title">Utilisateurs & Accès</h1>
      <div className="care-card overflow-hidden">
        <div className="divide-y divide-border">
          {MOCK_USERS.map((user) => (
            <div key={user.id} className="grid items-center gap-4 p-5 md:grid-cols-[2fr_2fr_1fr_150px]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                  {user.first_name[0]}{user.last_name[0]}
                </div>
                <div>
                  <p className="font-bold text-text-primary">{user.first_name} {user.last_name}</p>
                  <p className="text-xs text-text-secondary">@{user.username}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-text-secondary">
                <Mail className="h-4 w-4" />
                {user.email}
              </div>
              <div>
                <span className={`flex w-fit items-center gap-1 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                  user.role === 'admin' ? 'bg-danger/10 text-danger' : 
                  user.role === 'medecin' ? 'bg-primary/10 text-primary' : 'bg-warning/10 text-warning'
                }`}>
                  <Shield className="h-3 w-3" /> {user.role}
                </span>
              </div>
              <p className="text-right text-xs text-text-secondary">
                Membre depuis {new Date(user.date_joined).toLocaleDateString('fr-FR')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
