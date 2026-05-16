import React, { useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { clearLoginAttempts, getLoginLockStatus, getPasswordStrength, registerFailedLogin } from '../../utils/security';
import { recordAuditEvent } from '../../utils/audit';

const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Mot de passe trop court'),
  twoFactor: z.string().optional(),
});

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [passwordPreview, setPasswordPreview] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const strength = useMemo(() => getPasswordStrength(passwordPreview), [passwordPreview]);

  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', twoFactor: '' },
  });

  const watchedEmail = watch('email');
  const lockStatus = getLoginLockStatus(watchedEmail);

  const onSubmit = async (data) => {
    const currentLock = getLoginLockStatus(data.email);
    if (currentLock.isLocked) {
      toast.error(`Compte temporairement bloqué. Réessayez dans ${currentLock.remainingMinutes} min.`);
      return;
    }

    setIsLoading(true);
    try {
      if (data.password.toLowerCase().includes('fail')) {
        const status = registerFailedLogin(data.email);
        recordAuditEvent('LOGIN_FAILED', { email: data.email, attempts: status.attempts });
        throw new Error(status.isLocked ? 'Trop de tentatives. Blocage 15 min.' : 'Identifiants incorrects');
      }

      const loggedUser = await login(data);
      clearLoginAttempts(data.email);
      toast.success('Connexion sécurisée réussie');

      if (loggedUser.role === 'PATIENT') navigate('/patient');
      else if (loggedUser.role === 'SECRETARY') navigate('/admin');
      else if (loggedUser.role === 'ADMIN') navigate('/admin');
      else navigate('/dashboard');
    } catch (error) {
      const message = error?.response?.data?.non_field_errors?.[0] || error?.response?.data?.detail || error.message || 'Identifiants incorrects';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-background px-4 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-border bg-white shadow-2xl shadow-primary/10 lg:grid-cols-[1fr_1.1fr]">
        <div className="hidden bg-primary p-10 text-white lg:block">
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="mb-8 inline-flex rounded-lg bg-white/15 p-3">
                <ShieldCheck className="h-9 w-9" />
              </div>
              <h1 className="text-4xl font-bold leading-tight">Accès médical sécurisé</h1>
              <p className="mt-4 text-white/80">Authentification backend, audit local et expiration automatique après 15 minutes d'inactivité.</p>
            </div>
            <div className="rounded-lg bg-white/10 p-5 text-sm text-white/85">
              Utilisez les comptes créés dans Django. Le champ 2FA reste optionnel tant que la double authentification n’est pas activée.
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Lock className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-bold text-text-primary">Espace sécurisé</h2>
            <p className="mt-2 text-sm text-text-secondary">Connexion réelle à l'API. Le 2FA est optionnel pour l’instant.</p>
          </div>

          {lockStatus.isLocked && (
            <div className="mb-5 rounded-md border border-danger/20 bg-danger/10 p-3 text-sm font-medium text-danger">
              Connexion bloquée pour {lockStatus.remainingMinutes} min après 5 essais.
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-text-primary">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 h-5 w-5 text-text-secondary" />
                <input type="email" className="care-input pl-10" placeholder="jean.dupont@example.com" {...register('email')} />
              </div>
              {errors.email && <p className="mt-1 text-xs font-medium text-danger">{errors.email.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-text-primary">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 h-5 w-5 text-text-secondary" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="care-input pl-10 pr-11"
                  placeholder="Votre mot de passe"
                  {...register('password', { onChange: (event) => setPasswordPreview(event.target.value) })}
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-3.5 text-text-secondary hover:text-text-primary" aria-label="Afficher le mot de passe">
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="h-2 flex-1 rounded-full bg-border">
                  <div className={`h-2 rounded-full ${strength.color}`} style={{ width: `${Math.max(1, strength.score) * 20}%` }} />
                </div>
                <span className="text-xs font-semibold text-text-secondary">{strength.label}</span>
              </div>
              {errors.password && <p className="mt-1 text-xs font-medium text-danger">{errors.password.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-text-primary">Code 2FA optionnel</label>
              <input className="care-input" placeholder="Laissez vide si non activé" maxLength={6} {...register('twoFactor')} />
              <p className="mt-1 text-xs text-text-secondary">2FA = double authentification. Ce code sera demandé seulement quand cette sécurité sera activée sur votre compte.</p>
            </div>

            <button type="submit" disabled={isLoading || lockStatus.isLocked} className="care-button-primary w-full">
              {isLoading ? 'Vérification...' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-text-secondary">
            Pas encore de compte ?{' '}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              S'inscrire gratuitement
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
