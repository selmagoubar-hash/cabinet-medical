import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useSessionTimeout } from '../../hooks/useSessionTimeout';
import Header from './Header';
import Sidebar from './Sidebar';
import SecurityBanner from './SecurityBanner';

export default function AppLayout({ children, allowedRoles }) {
  const { user, isAuthenticated, authLoading } = useAuth();
  useSessionTimeout();

  if (authLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background text-sm font-semibold text-primary">
        Vérification de la session...
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles?.length && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      <SecurityBanner />
      <Header isProtected />
      <div className="flex min-h-[calc(100vh-6.5rem)]">
        <Sidebar role={user?.role} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
