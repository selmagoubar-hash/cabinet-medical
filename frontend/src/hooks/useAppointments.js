import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { appointmentApi } from '../services/api';

const unwrap = (response) => response.data?.results || response.data || [];

export const useAppointments = (params = {}, { autoRefreshMs = 0 } = {}) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await appointmentApi.list(params);
      setAppointments(unwrap(response));
    } catch (err) {
      const message = err?.response?.data?.detail || 'Impossible de charger les rendez-vous.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  useEffect(() => {
    if (!autoRefreshMs) return undefined;
    const interval = setInterval(fetchAppointments, autoRefreshMs);
    return () => clearInterval(interval);
  }, [autoRefreshMs, fetchAppointments]);

  const confirm = useCallback(async (id) => {
    try {
      await appointmentApi.confirm(id);
      toast.success('Rendez-vous confirmé');
      await fetchAppointments();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Confirmation impossible.');
    }
  }, [fetchAppointments]);

  const cancel = useCallback(async (id) => {
    try {
      await appointmentApi.cancel(id);
      toast.success('Rendez-vous annulé');
      await fetchAppointments();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Annulation impossible.');
    }
  }, [fetchAppointments]);

  return { appointments, loading, error, refresh: fetchAppointments, confirm, cancel };
};
