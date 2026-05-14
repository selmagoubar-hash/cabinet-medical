import React, { useCallback } from 'react';
import ManagementList from '../../components/common/ManagementList';
import { api } from '../../services/api';

export default function DoctorsManagementScreen() {
  const loader = useCallback(() => api.doctors.list(), []);
  return <ManagementList title="Médecins" loader={loader} renderMeta={(d) => d.email || d.phone || 'Médecin'} emptyTitle="Aucun médecin" searchable={false} />;
}
