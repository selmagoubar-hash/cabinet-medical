import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useAppTheme } from '../../contexts/ThemeContext';
import { api } from '../../services/api';
import AnimatedCard from '../../components/ui/AnimatedCard';
import PullToRefresh from '../../components/ui/PullToRefresh';

export default function AdminDashboardScreen() {
  const { user } = useAuth();
  const { colors } = useAppTheme();
  const [stats, setStats] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => setStats(await api.stats.dashboard()), []);
  useEffect(() => { load().catch(() => setStats({})); }, [load]);
  const refresh = async () => { setRefreshing(true); await load().finally(() => setRefreshing(false)); };
  const cards = [
    ['Patients', stats.nombre_patients],
    ['RDV aujourd’hui', stats.rendezvous_aujourdhui],
    ['Consultations mois', stats.consultations_mois],
    ['Revenus mois', `${Number(stats.revenus_mois || 0).toFixed(0)} DH`],
  ];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.content} refreshControl={<PullToRefresh refreshing={refreshing} onRefresh={refresh} />}>
      <Text style={[styles.title, { color: colors.text }]}>Dashboard {user?.role}</Text>
      <View style={styles.grid}>{cards.map(([label, value]) => <AnimatedCard key={label} style={styles.card}><Text style={[styles.value, { color: colors.primary }]}>{value || 0}</Text><Text style={{ color: colors.muted }}>{label}</Text></AnimatedCard>)}</View>
      <Text style={[styles.heading, { color: colors.text }]}>Rendez-vous du jour</Text>
      {(stats.liste_rdv_aujourdhui || []).map((rdv) => <AnimatedCard key={rdv.id} style={{ marginBottom: 10 }}><Text style={{ color: colors.text, fontWeight: '900' }}>{rdv.patient}</Text><Text style={{ color: colors.muted }}>{rdv.heure} avec {rdv.medecin}</Text></AnimatedCard>)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({ content: { padding: 20, paddingTop: 56 }, title: { fontSize: 28, fontWeight: '900', marginBottom: 16 }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, card: { width: '47%' }, value: { fontSize: 27, fontWeight: '900' }, heading: { fontSize: 20, fontWeight: '900', marginVertical: 16 } });
