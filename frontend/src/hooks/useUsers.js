import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { apiPrivate } from '../services/api';

export const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiPrivate.get('/users/');
      setUsers(response.data.results || response.data);
    } catch (err) {
      toast.error('Impossible de charger les utilisateurs');
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = async (payload) => {
    try {
      await apiPrivate.post('/users/', payload);
      toast.success('Utilisateur créé avec succès');
      fetchUsers();
      return true;
    } catch (err) {
      const message = err?.response?.data?.detail || 'Erreur lors de la création';
      toast.error(message);
      return false;
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return { users, loading, createUser, refresh: fetchUsers };
};
