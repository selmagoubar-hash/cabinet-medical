import React, { useCallback } from 'react';
import ManagementList from '../../components/common/ManagementList';
import { apiClient } from '../../services/api';
import { normalizeList } from '../../utils/helpers';

export default function DisponibilitesScreen() {
  const loader = useCallback(async () => normalizeList((await apiClient.get('/disponibilites/')).data), []);
  return <ManagementList title="Disponibilités" loader={loader} renderMeta={(d) => `${d.medecin_nom || ''} ${d.heure_debut}-${d.heure_fin}`} emptyTitle="Endpoint disponibilités à ajouter" searchable={false} />;
}
