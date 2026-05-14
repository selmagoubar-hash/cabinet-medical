import React from 'react';

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-dark',
  secondary: 'border border-border bg-white text-text-primary hover:border-primary hover:text-primary',
  danger: 'bg-danger text-white hover:bg-danger/90',
  outline: 'border border-primary bg-white text-primary hover:bg-primary/10',
};

export default function Button({ children, variant = 'primary', className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
