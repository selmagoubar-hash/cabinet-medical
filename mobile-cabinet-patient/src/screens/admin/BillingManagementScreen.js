import React, { useCallback } from 'react';
import ManagementList from '../../components/common/ManagementList';
import { api } from '../../services/api';
import { money } from '../../utils/helpers';

export default function BillingManagementScreen() {
  const loader = useCallback(() => api.billing.list(), []);
  return <ManagementList title="Factures" loader={loader} renderMeta={(f) => `${money(f.montant_total)} - ${f.statut}`} emptyTitle="Aucune facture" searchable={false} />;
}
