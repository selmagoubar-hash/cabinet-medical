import React from 'react';

export default function FormInput({ label, error, icon: Icon, className = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="mb-2 block text-sm font-semibold text-text-primary">{label}</span>}
      <span className="relative block">
        {Icon && <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />}
        <input className={`care-input ${Icon ? 'pl-10' : ''} ${error ? 'border-danger' : ''}`} {...props} />
      </span>
      {error && <span className="mt-1 block text-xs font-medium text-danger">{error}</span>}
    </label>
  );
}
