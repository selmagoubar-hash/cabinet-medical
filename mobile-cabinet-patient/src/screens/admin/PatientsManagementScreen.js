import React, { useCallback } from 'react';
import ManagementList from '../../components/common/ManagementList';
import { api } from '../../services/api';

export default function PatientsManagementScreen() {
  const loader = useCallback((search) => api.patients.list(search ? { search } : undefined), []);
  return <ManagementList title="Patients" loader={loader} renderMeta={(p) => `${p.phone || p.email || ''} ${p.age ? `- ${p.age} ans` : ''}`} emptyTitle="Aucun patient" />;
}
