import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { User, Mail, Lock, Phone, MapPin, ShieldCheck, ArrowRight, UserCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { authApi } from '../../services/api';

const registerSchema = z.object({
  username: z.string().min(3, 'Pseudo trop court'),
  email: z.string().email('Email invalide'),
  first_name: z.string().min(2, 'Prénom requis'),
  last_name: z.string().min(2, 'Nom requis'),
  password: z.string().min(8, 'Le mot de passe doit faire au moins 8 caractères'),
  password2: z.string(),
  phone: z.string().optional(),
  address: z.string().optional(),
  role: z.enum(['patient', 'medecin', 'secretaire']).default('patient'),
}).refine((data) => data.password === data.password2, {
  message: "Les mots de passe ne correspondent pas",
  path: ["password2"],
});

export default function Register() {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'patient' },
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const response = await authApi.register(data);
      toast.success('Compte créé avec succès !');
      
      // Auto-login après inscription
      await login({ email: data.email, password: data.password });
      
      if (data.role === 'patient') navigate('/patient');
      else if (data.role === 'secretaire') navigate('/admin');
      else navigate('/dashboard');
      
    } catch (error) {
      const message = error?.response?.data?.detail || 
                      Object.values(error?.response?.data || {}).flat()[0] || 
                      'Erreur lors de l\'inscription';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-background px-4 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-border bg-white shadow-2xl shadow-primary/10 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="hidden bg-primary p-10 text-white lg:block">
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="mb-8 inline-flex rounded-lg bg-white/15 p-3">
                <ShieldCheck className="h-9 w-9" />
              </div>
              <h1 className="text-4xl font-bold leading-tight">Rejoignez Docdially</h1>
              <p className="mt-4 text-white/80">Créez votre compte en quelques secondes pour accéder à votre espace santé sécurisé.</p>
              
              <ul className="mt-10 space-y-4">
                {[
                  'Prise de rendez-vous en ligne',
                  'Dossier médical partagé',
                  'Téléconsultations sécurisées',
                  'Suivi de vos ordonnances'
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm">
                    <div className="h-1.5 w-1.5 rounded-full bg-secondary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="rounded-lg bg-white/10 p-5 text-sm text-white/85 text-center">
              Déjà inscrit ? <Link to="/login" className="font-bold underline">Connectez-vous ici</Link>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-text-primary">Créer un compte</h2>
            <p className="mt-2 text-sm text-text-secondary">Remplissez les informations ci-dessous.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-text-primary">Prénom</label>
                <div className="relative">
                  <User className="absolute left-3 top-3.5 h-5 w-5 text-text-secondary" />
                  <input className="care-input pl-10" placeholder="Jean" {...register('first_name')} />
                </div>
                {errors.first_name && <p className="mt-1 text-xs font-medium text-danger">{errors.first_name.message}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-text-primary">Nom</label>
                <div className="relative">
                  <User className="absolute left-3 top-3.5 h-5 w-5 text-text-secondary" />
                  <input className="care-input pl-10" placeholder="Dupont" {...register('last_name')} />
                </div>
                {errors.last_name && <p className="mt-1 text-xs font-medium text-danger">{errors.last_name.message}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-text-primary">Pseudo (Utilisateur)</label>
                <div className="relative">
                  <UserCircle className="absolute left-3 top-3.5 h-5 w-5 text-text-secondary" />
                  <input className="care-input pl-10" placeholder="jdupont" {...register('username')} />
                </div>
                {errors.username && <p className="mt-1 text-xs font-medium text-danger">{errors.username.message}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-text-primary">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 h-5 w-5 text-text-secondary" />
                  <input type="email" className="care-input pl-10" placeholder="jean@example.com" {...register('email')} />
                </div>
                {errors.email && <p className="mt-1 text-xs font-medium text-danger">{errors.email.message}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-text-primary">Téléphone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3.5 h-5 w-5 text-text-secondary" />
                  <input className="care-input pl-10" placeholder="06 00 00 00 00" {...register('phone')} />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-text-primary">Rôle</label>
                <select className="care-input" {...register('role')}>
                  <option value="patient">Patient</option>
                  <option value="medecin">Médecin</option>
                  <option value="secretaire">Secrétaire</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-text-primary">Adresse</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-text-secondary" />
                <input className="care-input pl-10" placeholder="Votre adresse" {...register('address')} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-text-primary">Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 h-5 w-5 text-text-secondary" />
                  <input type="password" className="care-input pl-10" placeholder="••••••••" {...register('password')} />
                </div>
                {errors.password && <p className="mt-1 text-xs font-medium text-danger">{errors.password.message}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-text-primary">Confirmation</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 h-5 w-5 text-text-secondary" />
                  <input type="password" className="care-input pl-10" placeholder="••••••••" {...register('password2')} />
                </div>
                {errors.password2 && <p className="mt-1 text-xs font-medium text-danger">{errors.password2.message}</p>}
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="care-button-primary w-full group">
              {isLoading ? 'Création...' : (
                <span className="flex items-center justify-center gap-2">
                  S'inscrire <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              )}
            </button>
            
            <p className="text-center text-xs text-text-secondary">
              En vous inscrivant, vous acceptez nos <Link to="#" className="underline">Conditions d'utilisation</Link> et notre <Link to="#" className="underline">Politique de confidentialité</Link>.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
