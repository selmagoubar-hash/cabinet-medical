import React, { useCallback } from 'react';
import ManagementList from '../../components/common/ManagementList';
import { api } from '../../services/api';
import { formatDate } from '../../utils/helpers';

export default function ConsultationsManagementScreen() {
  const loader = useCallback(() => api.consultations.list(), []);
  return <ManagementList title="Consultations" loader={loader} renderMeta={(c) => `${formatDate(c.date, true)} - ${c.diagnostic || ''}`} emptyTitle="Aucune consultation" searchable={false} />;
}
