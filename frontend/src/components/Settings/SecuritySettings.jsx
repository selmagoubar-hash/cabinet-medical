import React, { useState } from 'react';
import { ShieldCheck, UserPlus, Mail, User, Shield } from 'lucide-react';
import { useUsers } from '../../hooks/useUsers';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import LoadingSpinner from '../UI/LoadingSpinner';

export default function SecuritySettings() {
  const { users, loading, createUser } = useUsers();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    role: 'secretaire',
    password: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await createUser(formData);
    if (success) {
      setIsModalOpen(false);
      setFormData({ username: '', email: '', first_name: '', last_name: '', role: 'secretaire', password: '' });
    }
  };

  if (loading) return <LoadingSpinner label="Chargement des utilisateurs..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="doc-page-title">Utilisateurs</h1>
          <p className="mt-2 text-sm text-text-secondary">Gestion des comptes et des accès au cabinet.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="gap-2">
          <UserPlus className="h-4 w-4" />
          Nouveau membre
        </Button>
      </div>

      <div className="care-card overflow-hidden">
        <div className="border-b border-border p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-text-primary">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Liste des collaborateurs
          </h2>
        </div>
        <div className="divide-y divide-border">
          {users.map((user) => (
            <div key={user.id} className="grid items-center gap-4 p-4 text-sm md:grid-cols-[2fr_2fr_1fr_120px]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                  {user.first_name?.[0]}{user.last_name?.[0]}
                </div>
                <div>
                  <p className="font-bold text-text-primary">{user.first_name} {user.last_name}</p>
                  <p className="text-xs text-text-secondary">@{user.username}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-text-secondary">
                <Mail className="h-4 w-4" />
                {user.email}
              </div>
              <div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                  user.role === 'admin' ? 'bg-danger/10 text-danger' : 
                  user.role === 'medecin' ? 'bg-primary/10 text-primary' : 'bg-warning/10 text-warning'
                }`}>
                  {user.role}
                </span>
              </div>
              <p className="text-right text-xs text-text-secondary">
                Inscrit le {new Date(user.date_joined).toLocaleDateString('fr-FR')}
              </p>
            </div>
          ))}
        </div>
      </div>

      <Modal open={isModalOpen} title="Ajouter un collaborateur" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold text-text-primary">Prénom</label>
              <input 
                className="care-input" 
                required 
                value={formData.first_name}
                onChange={(e) => setFormData({...formData, first_name: e.target.value})}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-text-primary">Nom</label>
              <input 
                className="care-input" 
                required 
                value={formData.last_name}
                onChange={(e) => setFormData({...formData, last_name: e.target.value})}
              />
            </div>
          </div>
          
          <div>
            <label className="mb-1 block text-sm font-semibold text-text-primary">Email professionnel</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
              <input 
                type="email" 
                className="care-input pl-10" 
                required 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-text-primary">Nom d'utilisateur</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
              <input 
                className="care-input pl-10" 
                required 
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold text-text-primary">Rôle</label>
              <div className="relative">
                <Shield className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
                <select 
                  className="care-input pl-10" 
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                >
                  <option value="medecin">Médecin</option>
                  <option value="secretaire">Secrétaire</option>
                  <option value="admin">Administrateur</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-text-primary">Mot de passe provisoire</label>
              <input 
                type="password" 
                className="care-input" 
                required 
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Annuler</Button>
            <Button type="submit">Créer le compte</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
