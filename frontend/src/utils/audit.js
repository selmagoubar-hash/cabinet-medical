const AUDIT_KEY = 'medical_audit_log';

const getCurrentUser = () => {
  try {
    const storedUser = localStorage.getItem('careflow_user') || localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
};

export const logAction = (action, details = {}) => {
  const user = getCurrentUser();
  const event = {
    id: crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`,
    timestamp: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    user: user?.username || user?.email || user?.id || 'unknown',
    userRole: user?.role || 'unknown',
    action,
    type: action,
    details,
    ip: 'client-side',
    userAgent: navigator.userAgent,
  };

  const trail = getAuditLog();
  localStorage.setItem(AUDIT_KEY, JSON.stringify([event, ...trail].slice(0, 100)));
  return event;
};

export const getAuditLog = () => {
  try {
    return JSON.parse(localStorage.getItem(AUDIT_KEY)) || [];
  } catch {
    return [];
  }
};

export const clearAuditTrail = () => {
  localStorage.removeItem(AUDIT_KEY);
};

export const recordAuditEvent = logAction;
export const getAuditTrail = getAuditLog;
