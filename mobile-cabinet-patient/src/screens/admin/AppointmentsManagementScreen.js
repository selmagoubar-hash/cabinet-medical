import React, { useCallback } from 'react';
import ManagementList from '../../components/common/ManagementList';
import { api } from '../../services/api';
import { formatDate } from '../../utils/helpers';

export default function AppointmentsManagementScreen() {
  const loader = useCallback(() => api.appointments.list(), []);
  return <ManagementList title="Rendez-vous" loader={loader} renderMeta={(r) => `${formatDate(r.date_heure, true)} - ${r.statut}`} emptyTitle="Aucun rendez-vous" searchable={false} />;
}
