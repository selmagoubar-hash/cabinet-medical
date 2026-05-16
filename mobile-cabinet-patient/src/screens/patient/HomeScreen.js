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
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';

const FALLBACK_APPOINTMENTS = [
  {
    id: 'fallback-1',
    date_heure: '2026-05-18T10:30:00',
    medecin_nom: 'Dr. Mohamed Benali',
    motif: 'Consultation générale',
    lieu: 'Cabinet Principal',
    statut: 'planifie',
  },
];

const FALLBACK_STATS = {
  total_consultations: 0,
  derniere_ordonnance: null,
  derniere_analyse: null,
  derniere_radiologie: null,
};

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(FALLBACK_STATS);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const firstName = getFirstName(user);
  const subtitle = getTimeSubtitle();

  const loadDashboard = useCallback(async () => {
    setError('');
    try {
      const [upcoming, dashboardStats] = await Promise.all([
        api.appointments.upcoming(),
        api.stats.dashboard(),
      ]);
      setAppointments(Array.isArray(upcoming) ? upcoming : []);
      setStats(dashboardStats || FALLBACK_STATS);
    } catch {
      setAppointments(FALLBACK_APPOINTMENTS);
      setStats(FALLBACK_STATS);
      setError('Données hors ligne affichées. Vérifiez la connexion au serveur.');
    }
  }, []);

  useEffect(() => {
    loadDashboard().finally(() => setLoading(false));
  }, [loadDashboard]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  const nextAppointment = appointments[0];
  const nextThree = appointments.slice(0, 3);

  const records = useMemo(() => buildMedicalRecords(stats), [stats]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#2196F3" size="large" />
        <Text style={styles.loadingText}>Chargement de votre espace patient...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Bonjour, {firstName} ☀️</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      {!!error && <Text style={styles.error}>{error}</Text>}

      <View style={[styles.card, styles.nextCard]}>
        <View style={styles.sectionHeaderInline}>
          <Text style={styles.cardTitle}>Prochain rendez-vous</Text>
          {nextAppointment && <StatusBadge status={nextAppointment.statut} />}
        </View>

        {nextAppointment ? (
          <>
            <Text style={styles.mainLine}>{formatFullDate(nextAppointment.date_heure)}</Text>
            <Text style={styles.detailLine}>🕐 {formatTime(nextAppointment.date_heure)}</Text>
            <Text style={styles.detailLine}>👨‍⚕️ {getDoctorName(nextAppointment)}</Text>
            <Text style={styles.detailLine}>📍 {getLocation(nextAppointment)}</Text>
          </>
        ) : (
          <Text style={styles.emptyText}>Aucun rendez-vous programmé</Text>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeaderInline}>
          <Text style={styles.sectionTitle}>Mes rendez-vous</Text>
          <TouchableOpacity onPress={() => navigation.navigate('RDV')}>
            <Text style={styles.link}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        {nextThree.length ? (
          nextThree.map((appointment) => (
            <AppointmentCard key={appointment.id || appointment.date_heure} appointment={appointment} />
          ))
        ) : (
          <View style={styles.card}>
            <Text style={styles.emptyText}>Aucun rendez-vous à venir.</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeaderInline}>
          <Text style={styles.sectionTitle}>Mon dossier médical</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Soins')}>
            <Text style={styles.link}>Voir les détails</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.recordsGrid}>
          {records.map((record) => (
            <TouchableOpacity
              key={record.label}
              style={[styles.card, styles.recordCard]}
              onPress={() => navigation.navigate('Soins')}
            >
              <Text style={styles.recordIcon}>{record.icon}</Text>
              <Text style={styles.recordValue}>{record.value}</Text>
              <Text style={styles.recordLabel}>{record.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

function AppointmentCard({ appointment }) {
  return (
    <View style={styles.card}>
      <View style={styles.appointmentTop}>
        <View style={styles.dateBox}>
          <Text style={styles.dateMonth}>{formatMonth(appointment.date_heure)}</Text>
          <Text style={styles.dateDay}>{formatDay(appointment.date_heure)}</Text>
        </View>
        <View style={styles.appointmentInfo}>
          <Text style={styles.appointmentTitle}>{appointment.motif || appointment.title || 'Consultation'}</Text>
          <Text style={styles.detailLine}>👨‍⚕️ {getDoctorName(appointment)}</Text>
          <Text style={styles.detailLine}>🕐 {formatTime(appointment.date_heure)}</Text>
          <Text style={styles.detailLine}>📍 {getLocation(appointment)}</Text>
        </View>
      </View>
      <View style={styles.actionsRow}>
        <StatusBadge status={appointment.statut} />
        <TouchableOpacity style={styles.primaryButton}>
          <Text style={styles.buttonText}>{isPending(appointment.statut) ? 'Confirmer' : 'Annuler'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function StatusBadge({ status }) {
  const color = getStatusColor(status);
  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={styles.badgeText}>{getStatusLabel(status)}</Text>
    </View>
  );
}

function buildMedicalRecords(stats) {
  return [
    { icon: '📋', label: 'Consultations', value: stats?.total_consultations ?? stats?.consultations_count ?? 0 },
    { icon: '💊', label: 'Dernière ordonnance', value: getLastValue(stats?.derniere_ordonnance || stats?.last_prescription) },
    { icon: '🔬', label: 'Dernière analyse', value: getLastValue(stats?.derniere_analyse || stats?.last_analysis) },
    { icon: '🩺', label: 'Dernière radiologie', value: getLastValue(stats?.derniere_radiologie || stats?.last_radiology) },
  ];
}

function getFirstName(user) {
  return user?.first_name || user?.prenom || user?.username || 'patient';
}

function getTimeSubtitle() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bonne matinée dans votre espace patient Docdially';
  if (hour < 18) return 'Bon après-midi dans votre espace patient Docdially';
  return 'Bonsoir, prenez soin de vous avec Docdially';
}

function getDoctorName(item) {
  return item?.medecin_nom || item?.doctor_name || item?.medecin?.nom_complet || item?.medecin || 'Médecin non renseigné';
}

function getLocation(item) {
  return item?.lieu || item?.location || item?.cabinet || 'Cabinet Principal';
}

function getLastValue(value) {
  if (!value) return 'Aucune';
  if (typeof value === 'string') return value;
  return value.nom || value.name || value.titre || value.title || value.date || 'Disponible';
}

function getStatusLabel(status = '') {
  const normalized = String(status).toLowerCase();
  if (['annule', 'annulé', 'cancelled', 'canceled'].includes(normalized)) return 'Annulé';
  if (['termine', 'terminé', 'passe', 'passé', 'done'].includes(normalized)) return 'Passé';
  if (['en_attente', 'pending'].includes(normalized)) return 'En attente';
  if (['confirme', 'confirmé', 'planifie', 'planifié'].includes(normalized)) return 'Confirmé';
  return status || 'À venir';
}

function getStatusColor(status) {
  const label = getStatusLabel(status);
  if (label === 'Annulé') return '#9E9E9E';
  if (label === 'En attente') return '#FF9800';
  if (label === 'Confirmé') return '#4CAF50';
  return '#2196F3';
}

function isPending(status = '') {
  return ['en_attente', 'pending'].includes(String(status).toLowerCase());
}

function formatFullDate(value) {
  if (!value) return 'Date non renseignée';
  return new Date(value).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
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
  content: { padding: 16, paddingTop: 52, paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5', padding: 24 },
  loadingText: { marginTop: 12, color: '#607D8B' },
  header: { marginBottom: 18 },
  greeting: { color: '#1f2937', fontSize: 26, fontWeight: '800' },
  subtitle: { color: '#607D8B', fontSize: 15, marginTop: 6 },
  error: { color: '#B45309', backgroundColor: '#FFF7ED', padding: 12, borderRadius: 12, marginBottom: 12 },
  section: { marginTop: 10 },
  sectionHeaderInline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { color: '#111827', fontSize: 20, fontWeight: '800' },
  link: { color: '#2196F3', fontWeight: '700' },
  card: { ...shadow, backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12 },
  nextCard: { borderLeftColor: '#4CAF50', borderLeftWidth: 4 },
  cardTitle: { color: '#111827', fontSize: 18, fontWeight: '800' },
  mainLine: { color: '#263238', fontSize: 16, fontWeight: '700', marginBottom: 8 },
  detailLine: { color: '#546E7A', fontSize: 14, marginTop: 4 },
  emptyText: { color: '#78909C', fontSize: 14 },
  appointmentTop: { flexDirection: 'row' },
  dateBox: { alignItems: 'center', borderRightColor: '#E0E0E0', borderRightWidth: 1, justifyContent: 'center', marginRight: 14, paddingRight: 14, width: 58 },
  dateMonth: { color: '#2196F3', fontSize: 12, fontWeight: '900' },
  dateDay: { color: '#111827', fontSize: 24, fontWeight: '900' },
  appointmentInfo: { flex: 1 },
  appointmentTitle: { color: '#111827', fontSize: 16, fontWeight: '800', marginBottom: 4 },
  actionsRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  badge: { borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  primaryButton: { backgroundColor: '#2196F3', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 9 },
  buttonText: { color: '#fff', fontWeight: '800' },
  recordsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  recordCard: { alignItems: 'center', width: '48%', minHeight: 122 },
  recordIcon: { fontSize: 28, marginBottom: 8 },
  recordValue: { color: '#111827', fontSize: 18, fontWeight: '900', textAlign: 'center' },
  recordLabel: { color: '#607D8B', fontSize: 12, marginTop: 6, textAlign: 'center' },
});
