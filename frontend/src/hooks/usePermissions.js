import { useAuth } from '../contexts/AuthContext';

export const permissions = {
  ADMIN: ['view_dashboard', 'manage_users', 'view_audit', 'supervise_telecon', 'view_billing'],
  DOCTOR: ['view_dashboard', 'view_patients', 'start_consultation', 'view_appointments'],
  SECRETARY: ['view_dashboard', 'view_patients', 'edit_appointments', 'view_billing_readonly'],
};

export const usePermissions = () => {
  const { user } = useAuth();
  
  const hasPermission = (permission) => {
    if (!user || !user.role) return false;
    const rolePermissions = permissions[user.role.toUpperCase()] || [];
    return rolePermissions.includes(permission);
  };

  const isAdmin = user?.role === 'ADMIN';
  const isDoctor = user?.role === 'DOCTOR';
  const isSecretary = user?.role === 'SECRETARY';

  return { hasPermission, isAdmin, isDoctor, isSecretary, role: user?.role };
};
