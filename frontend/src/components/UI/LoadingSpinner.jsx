import React from 'react';

export default function LoadingSpinner({ label = 'Chargement sécurisé' }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-xl bg-primary/5 p-4 text-sm font-medium text-primary">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
      {label}
    </div>
  );
}
