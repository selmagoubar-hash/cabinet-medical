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

const FALLBACK_TREATMENTS = [
  {
    id: 'fallback-1',
    medicament_nom: 'Traitement en attente',
    posologie: 'Selon ordonnance médicale',
    duree: 'À confirmer avec votre médecin',
    rappel: '08:00',
  },
];

export default function CareScreen() {
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadTreatments = useCallback(async () => {
    setError('');
    try {
      const data = await api.treatments.list();
      setTreatments(Array.isArray(data) ? data : []);
    } catch {
      setTreatments(FALLBACK_TREATMENTS);
      setError('Impossible de charger les traitements. Données locales affichées.');
    }
  }, []);

  useEffect(() => {
    loadTreatments().finally(() => setLoading(false));
  }, [loadTreatments]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTreatments();
    setRefreshing(false);
  };

  const reminders = useMemo(() => buildMedicationCalendar(treatments), [treatments]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#2196F3" size="large" />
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
        <Text style={styles.title}>💊 Mes soins</Text>
        <Text style={styles.subtitle}>Traitements en cours et rappels de prise</Text>
      </View>

      {!!error && <Text style={styles.error}>{error}</Text>}

      <Text style={styles.sectionTitle}>Traitements en cours</Text>
      {treatments.length ? (
        treatments.map((treatment) => (
          <TreatmentCard key={treatment.id || treatment.medicament_nom} treatment={treatment} />
        ))
      ) : (
        <View style={styles.card}>
          <Text style={styles.emptyText}>Aucun traitement en cours.</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Calendrier de prise</Text>
      <View style={styles.card}>
        {reminders.length ? (
          reminders.map((item) => (
            <View key={`${item.time}-${item.name}`} style={styles.calendarRow}>
              <View style={styles.timePill}>
                <Text style={styles.timeText}>🕐 {item.time}</Text>
              </View>
              <View style={styles.calendarInfo}>
                <Text style={styles.calendarMedicine}>{item.name}</Text>
                <Text style={styles.calendarDose}>{item.dose}</Text>
              </View>
              <Text style={styles.greenDot}>🟢</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>Aucun rappel configuré.</Text>
        )}
      </View>
    </ScrollView>
  );
}

function TreatmentCard({ treatment }) {
  return (
    <View style={styles.card}>
      <View style={styles.treatmentTop}>
        <Text style={styles.medicineIcon}>💊</Text>
        <View style={styles.treatmentInfo}>
          <Text style={styles.medicineName}>{getMedicineName(treatment)}</Text>
          <Text style={styles.meta}>Posologie : {treatment.posologie || treatment.dose || 'Non renseignée'}</Text>
          <Text style={styles.meta}>Durée : {treatment.duree || treatment.duration || 'Non renseignée'}</Text>
          <Text style={styles.meta}>Rappel : {getReminder(treatment)}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.reminderButton}>
        <Text style={styles.reminderButtonText}>Activer le rappel notification</Text>
      </TouchableOpacity>
    </View>
  );
}

function buildMedicationCalendar(treatments) {
  return treatments.map((treatment) => ({
    time: getReminder(treatment),
    name: getMedicineName(treatment),
    dose: treatment.posologie || treatment.dose || 'Selon ordonnance',
  }));
}

function getMedicineName(treatment) {
  return treatment.medicament_nom || treatment.medicament?.nom || treatment.name || treatment.nom || 'Médicament';
}

function getReminder(treatment) {
  return treatment.rappel || treatment.heure_rappel || treatment.reminder || '08:00';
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5' },
  header: { marginBottom: 18 },
  title: { color: '#111827', fontSize: 26, fontWeight: '900' },
  subtitle: { color: '#607D8B', fontSize: 15, marginTop: 6 },
  sectionTitle: { color: '#111827', fontSize: 20, fontWeight: '900', marginBottom: 12, marginTop: 8 },
  error: { color: '#B45309', backgroundColor: '#FFF7ED', padding: 12, borderRadius: 12, marginBottom: 12 },
  card: { ...shadow, backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12 },
  treatmentTop: { flexDirection: 'row' },
  medicineIcon: { fontSize: 32, marginRight: 14 },
  treatmentInfo: { flex: 1 },
  medicineName: { color: '#111827', fontSize: 17, fontWeight: '900', marginBottom: 6 },
  meta: { color: '#546E7A', fontSize: 14, marginTop: 4 },
  reminderButton: { backgroundColor: '#4CAF50', borderRadius: 8, marginTop: 14, paddingVertical: 10, alignItems: 'center' },
  reminderButtonText: { color: '#fff', fontWeight: '900' },
  calendarRow: { alignItems: 'center', borderBottomColor: '#ECEFF1', borderBottomWidth: 1, flexDirection: 'row', paddingVertical: 12 },
  timePill: { backgroundColor: '#E3F2FD', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, marginRight: 12 },
  timeText: { color: '#1976D2', fontWeight: '900' },
  calendarInfo: { flex: 1 },
  calendarMedicine: { color: '#111827', fontWeight: '900' },
  calendarDose: { color: '#607D8B', fontSize: 13, marginTop: 2 },
  greenDot: { fontSize: 16 },
  emptyText: { color: '#78909C' },
});
