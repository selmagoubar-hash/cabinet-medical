import React from 'react';

export default function FormSelect({ label, error, children, className = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="mb-2 block text-sm font-semibold text-text-primary">{label}</span>}
      <select className={`care-input ${error ? 'border-danger' : ''}`} {...props}>
        {children}
      </select>
      {error && <span className="mt-1 block text-xs font-medium text-danger">{error}</span>}
    </label>
  );
}
