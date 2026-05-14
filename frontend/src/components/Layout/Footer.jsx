import React from 'react';
import { Activity } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-white py-8">
      <div className="container mx-auto flex flex-col gap-6 px-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-primary p-1.5 text-white"><Activity className="h-5 w-5" /></span>
            <span className="text-xl font-bold text-text-primary">Care<span className="text-secondary">Flow</span></span>
          </div>
          <p className="mt-2 text-sm text-text-secondary">Plateforme médicale sécurisée, conforme loi 09-08.</p>
        </div>
        <nav className="flex flex-wrap gap-4 text-sm font-medium text-text-secondary">
          <a href="#services" className="hover:text-primary">Services</a>
          <a href="#medecins" className="hover:text-primary">Médecins</a>
          <a href="#avis" className="hover:text-primary">Avis patients</a>
          <a href="#mentions" className="hover:text-primary">Mentions légales</a>
        </nav>
      </div>
    </footer>
  );
}
