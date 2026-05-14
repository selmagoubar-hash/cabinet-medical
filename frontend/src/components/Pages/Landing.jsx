import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Calendar, Clock, HeartPulse, ShieldCheck, Star, Stethoscope, Video, Zap } from 'lucide-react';
import DoctorCard from '../UI/DoctorCard';

const doctors = [
  {
    name: 'Dr. Sarah Alaoui',
    specialty: 'Cardiologie et prévention',
    availability: 'Disponible demain à 10:30',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Dr. Amine Tazi',
    specialty: 'Médecine générale',
    availability: 'Créneaux cette semaine',
    photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Dr. Lina Bennani',
    specialty: 'Chirurgie dentaire',
    availability: 'Urgences dentaires ouvertes',
    photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=900&q=80',
  },
];

const services = [
  ['Consultations', 'Médecine générale, suivi chronique et consultations spécialisées.', Stethoscope],
  ['Urgences', 'Orientation rapide et prise en charge prioritaire selon gravité.', Zap],
  ['Téléconsultation', 'Échange vidéo sécurisé avec partage de documents médicaux.', Video],
  ['Prise RDV', 'Agenda connecté, rappels automatiques et créneaux disponibles.', Calendar],
];

const reviews = [
  ['Service fluide et très rassurant. J’ai reçu mes résultats sans déplacement.', 'Meryem B.', 'Patiente'],
  ['La prise de rendez-vous est rapide, le suivi est clair, le cabinet respire la confiance.', 'Youssef A.', 'Patient'],
  ['Messagerie sécurisée impeccable pour préparer la consultation de mon père.', 'Imane R.', 'Aidante'],
];

export default function Landing() {
  return (
    <div className="bg-background">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1638202993928-7267aad84c31?auto=format&fit=crop&w=1800&q=85"
            alt="Cabinet médical moderne"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/92 to-white/35" />
        </div>

        <div className="container relative mx-auto grid min-h-[calc(100vh-4rem)] items-center px-4 py-16 lg:grid-cols-[1.05fr_.95fr]">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
              <ShieldCheck className="h-4 w-4" />
              98% de satisfaction
            </div>
            <h1 className="text-4xl font-bold leading-tight text-text-primary md:text-6xl">
              Cabinet Médical et Dentaire Connecté
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-text-secondary">
              Des soins fiables, un rendez-vous en un clic. CareFlow réunit patients, médecins et secrétariat dans un espace moderne, sécurisé et apaisant.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/login" className="care-button-primary">Espace sécurisé</Link>
              <Link to="/login" className="care-button-secondary">Prendre rendez-vous</Link>
            </div>

            <div className="mt-10 grid max-w-2xl grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white/85 p-4 shadow-sm backdrop-blur">
                <p className="text-3xl font-bold text-text-primary">6k+</p>
                <p className="text-sm text-text-secondary">patients accompagnés</p>
              </div>
              <div className="rounded-2xl bg-white/85 p-4 shadow-sm backdrop-blur">
                <p className="text-3xl font-bold text-text-primary">12</p>
                <p className="text-sm text-text-secondary">années d'expérience</p>
              </div>
              <div className="rounded-2xl bg-white/85 p-4 shadow-sm backdrop-blur">
                <p className="text-3xl font-bold text-text-primary">98%</p>
                <p className="text-sm text-text-secondary">de satisfaction</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="services" className="bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="mb-12 max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wider text-primary">Services</p>
            <h2 className="mt-2 text-3xl font-bold text-text-primary">Un parcours patient simple, humain et sécurisé</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {services.map(([title, desc, Icon]) => (
              <article key={title} className="care-card p-6 transition hover:-translate-y-1 hover:shadow-lg">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-text-primary">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-text-secondary">{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="medecins" className="py-20">
        <div className="container mx-auto px-4">
          <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-secondary">Équipe médicale</p>
              <h2 className="mt-2 text-3xl font-bold text-text-primary">Médecins disponibles</h2>
            </div>
            <Link to="/login" className="care-button-secondary w-fit">Voir les créneaux</Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {doctors.map((doctor) => <DoctorCard key={doctor.name} {...doctor} />)}
          </div>
        </div>
      </section>

      <section id="avis" className="bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-primary">Avis patients</p>
            <h2 className="mt-2 text-3xl font-bold text-text-primary">Ils nous confient leur parcours de soin</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {reviews.map(([quote, name, role]) => (
              <article key={name} className="care-card p-6">
                <div className="mb-4 flex gap-1 text-warning">{Array.from({ length: 5 }).map((_, index) => <Star key={index} className="h-4 w-4 fill-current" />)}</div>
                <p className="text-text-secondary">"{quote}"</p>
                <div className="mt-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                    <HeartPulse className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-text-primary">{name}</p>
                    <p className="text-xs text-text-secondary">{role}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="mentions" className="py-12">
        <div className="container mx-auto px-4">
          <div className="care-card flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold text-text-primary">Sécurité et conformité</h2>
              <p className="mt-1 text-sm text-text-secondary">Données chiffrées, audit trail local, masquage automatique et conformité loi marocaine 09-08.</p>
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-success">
              <Clock className="h-4 w-4" />
              Session protégée 15 min
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
