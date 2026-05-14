import React from 'react';
import { X } from 'lucide-react';
import Button from './Button';

export default function Modal({ open, title, children, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/35 p-4">
      <section className="w-full max-w-xl rounded-lg border border-border bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-poppins text-lg font-semibold text-text-primary">{title}</h2>
          <Button variant="secondary" className="h-9 w-9 p-0" onClick={onClose} aria-label="Fermer">
            <X className="h-4 w-4" />
          </Button>
        </header>
        <div className="p-5">{children}</div>
      </section>
    </div>
  );
}
