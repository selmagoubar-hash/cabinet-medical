import { useCallback, useMemo, useState } from 'react';
import { getAuditLog, logAction } from '../utils/audit';

export const useAuditLog = () => {
  const [logs, setLogs] = useState(() => getAuditLog());

  const record = useCallback((action, details = {}) => {
    const event = logAction(action, details);
    setLogs(getAuditLog());
    return event;
  }, []);

  return useMemo(() => ({
    logs,
    record,
    refresh: () => setLogs(getAuditLog()),
  }), [logs, record]);
};
