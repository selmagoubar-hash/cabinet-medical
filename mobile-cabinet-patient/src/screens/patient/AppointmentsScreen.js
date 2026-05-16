import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { api } from '../../services/api';

const FILTERS = [
  { key: 'upcoming', label: 'À venir' },
  { key: 'past', label: 'Passés' },
  { key: 'cancelled', label: 'Annulés' },
];

const FALLBACK_APPOINTMENTS = [
  {
    id: 'fallback-upcoming',
    date_heure: '2026-05-18T10:30:00',
    medecin_nom: 'Dr. Mohamed Benali',
    motif: 'Consultation générale',
    lieu: 'Cabinet Principal',
    statut: 'planifie',
  },
];

export default function AppointmentsScreen({ navigation }) {
  const [filter, setFilter] = useState('upcoming');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadAppointments = useCallback(async () => {
    setError('');
    try {
      const [upcoming, past] = await Promise.all([
        api.appointments.upcoming().catch(() => []),
        api.appointments.past().catch(() => []),
      ]);
      const all = [...upcoming, ...past];
      setAppointments(all);
    } catch {
      setAppointments(FALLBACK_APPOINTMENTS);
      setError('Impossible de charger les rendez-vous. Données locales affichées.');
    }
  }, []);

  useEffect(() => {
    loadAppointments().finally(() => setLoading(false));
  }, [loadAppointments]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAppointments();
    setRefreshing(false);
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const status = String(appointment.statut || '').toLowerCase();
      const date = appointment.date_heure ? new Date(appointment.date_heure) : null;
      const isPast = date ? date.getTime() < Date.now() : false;
      const isCancelled = ['annule', 'annulé', 'cancelled', 'canceled'].includes(status);

      if (filter === 'cancelled') return isCancelled;
      if (filter === 'past') return isPast && !isCancelled;
      return !isPast && !isCancelled;
    });
  }, [appointments, filter]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#2196F3" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📅 Mes rendez-vous</Text>
        <TouchableOpacity style={styles.newButton} onPress={() => navigation.navigate('AppointmentForm')}>
          <Text style={styles.newButtonText}>Prendre un rendez-vous</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        {FILTERS.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[styles.filterButton, filter === item.key && styles.filterButtonActive]}
            onPress={() => setFilter(item.key)}
          >
            <Text style={[styles.filterText, filter === item.key && styles.filterTextActive]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {!!error && <Text style={styles.error}>{error}</Text>}

      <ScrollView
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {filteredAppointments.length ? (
          filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id || appointment.date_heure}
              appointment={appointment}
              onCancel={() => cancelAppointment(appointment.id, loadAppointments)}
              onConfirm={() => confirmAppointment(appointment.id, loadAppointments)}
            />
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Aucun rendez-vous dans ce filtre.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function AppointmentCard({ appointment, onCancel, onConfirm }) {
  const pending = isPending(appointment.statut);
  const cancelled = isCancelled(appointment.statut);

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.dateBox}>
          <Text style={styles.dateMonth}>{formatMonth(appointment.date_heure)}</Text>
          <Text style={styles.dateDay}>{formatDay(appointment.date_heure)}</Text>
        </View>
        <View style={styles.details}>
          <Text style={styles.appointmentTitle}>{appointment.motif || appointment.title || 'Consultation'}</Text>
          <Text style={styles.meta}>👨‍⚕️ {getDoctorName(appointment)}</Text>
          <Text style={styles.meta}>🕐 {formatTime(appointment.date_heure)}</Text>
          <Text style={styles.meta}>📍 {appointment.lieu || appointment.location || 'Cabinet Principal'}</Text>
        </View>
        <StatusBadge status={appointment.statut} />
      </View>

      {!cancelled && (
        <View style={styles.actions}>
          {pending && (
            <TouchableOpacity style={styles.confirmButton} onPress={onConfirm}>
              <Text style={styles.actionText}>Confirmer</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.actionText}>Annuler</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function StatusBadge({ status }) {
  return (
    <View style={[styles.badge, { backgroundColor: getStatusColor(status) }]}>
      <Text style={styles.badgeText}>{getStatusLabel(status)}</Text>
    </View>
  );
}

async function cancelAppointment(id, reload) {
  if (!id || String(id).startsWith('fallback')) return;
  try {
    await api.appointments.cancel(id);
    await reload();
  } catch {
    await reload();
  }
}

async function confirmAppointment(id, reload) {
  if (!id || String(id).startsWith('fallback')) return;
  try {
    await api.appointments.update(id, { statut: 'confirme' });
    await reload();
  } catch {
    await reload();
  }
}

function getDoctorName(item) {
  return item?.medecin_nom || item?.doctor_name || item?.medecin?.nom_complet || item?.medecin || 'Médecin non renseigné';
}

function getStatusLabel(status = '') {
  const value = String(status).toLowerCase();
  if (isCancelled(value)) return 'Annulé';
  if (['termine', 'terminé', 'passe', 'passé', 'done'].includes(value)) return 'Passé';
  if (isPending(value)) return 'En attente';
  if (['confirme', 'confirmé', 'planifie', 'planifié'].includes(value)) return 'Confirmé';
  return status || 'À venir';
}

function getStatusColor(status) {
  const label = getStatusLabel(status);
  if (label === 'Annulé' || label === 'Passé') return '#9E9E9E';
  if (label === 'En attente') return '#FF9800';
  return '#4CAF50';
}

function isPending(status = '') {
  return ['en_attente', 'pending'].includes(String(status).toLowerCase());
}

function isCancelled(status = '') {
  return ['annule', 'annulé', 'cancelled', 'canceled'].includes(String(status).toLowerCase());
}

function formatMonth(value) {
  if (!value) return '---';
  return new Date(value).toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '').toUpperCase();
}

function formatDay(value) {
  if (!value) return '--';
  return new Date(value).getDate();
}

function formatTime(value) {
  if (!value) return '--:--';
  return new Date(value).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

const shadow = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 5,
  elevation: 3,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#fff', paddingHorizontal: 16, paddingTop: 52, paddingBottom: 16 },
  title: { color: '#111827', fontSize: 24, fontWeight: '900', marginBottom: 14 },
  newButton: { backgroundColor: '#2196F3', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  newButtonText: { color: '#fff', fontWeight: '900' },
  filters: { flexDirection: 'row', gap: 8, padding: 16 },
  filterButton: { flex: 1, backgroundColor: '#fff', borderRadius: 999, paddingVertical: 10, alignItems: 'center' },
  filterButtonActive: { backgroundColor: '#4CAF50' },
  filterText: { color: '#607D8B', fontWeight: '800' },
  filterTextActive: { color: '#fff' },
  error: { color: '#B45309', backgroundColor: '#FFF7ED', marginHorizontal: 16, padding: 12, borderRadius: 12 },
  list: { padding: 16, paddingTop: 0, paddingBottom: 32 },
  card: { ...shadow, backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start' },
  dateBox: { width: 58, alignItems: 'center', borderRightWidth: 1, borderRightColor: '#E0E0E0', marginRight: 14, paddingRight: 14 },
  dateMonth: { color: '#2196F3', fontSize: 12, fontWeight: '900' },
  dateDay: { color: '#111827', fontSize: 24, fontWeight: '900' },
  details: { flex: 1 },
  appointmentTitle: { color: '#111827', fontSize: 16, fontWeight: '900', marginBottom: 5 },
  meta: { color: '#546E7A', fontSize: 13, marginTop: 4 },
  badge: { borderRadius: 14, paddingHorizontal: 9, paddingVertical: 5 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '900' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 14 },
  confirmButton: { backgroundColor: '#4CAF50', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 9 },
  cancelButton: { backgroundColor: '#FF9800', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 9 },
  actionText: { color: '#fff', fontWeight: '900' },
  emptyCard: { ...shadow, backgroundColor: '#fff', borderRadius: 12, padding: 20, alignItems: 'center' },
  emptyText: { color: '#78909C' },
});
