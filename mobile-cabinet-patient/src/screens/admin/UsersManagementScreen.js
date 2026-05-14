import React, { useCallback } from 'react';
import ManagementList from '../../components/common/ManagementList';
import { api } from '../../services/api';

export default function UsersManagementScreen() {
  const loader = useCallback(() => api.users.list(), []);
  return <ManagementList title="Utilisateurs" loader={loader} renderMeta={(u) => `${u.role} - ${u.email || u.username}`} emptyTitle="Aucun utilisateur" searchable={false} />;
}
