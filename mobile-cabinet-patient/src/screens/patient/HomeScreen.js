import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useAppTheme } from '../../contexts/ThemeContext';
import { api } from '../../services/api';
import AnimatedCard from '../../components/ui/AnimatedCard';
import AnimatedHeader from '../../components/ui/AnimatedHeader';
import PullToRefresh from '../../components/ui/PullToRefresh';
import SkeletonLoader from '../../components/ui/SkeletonLoader';
import AppointmentCard from '../../components/common/AppointmentCard';
import ConsultationCard from '../../components/common/ConsultationCard';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { colors } = useAppTheme();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState({ upcoming: [], latest: [], stats: {} });
  const load = useCallback(async () => {
    const [upcoming, latest, stats] = await Promise.all([
      api.cached('upcoming', api.appointments.upcoming),
      api.cached('latest-consultations', api.consultations.latest),
      api.stats.dashboard().catch(() => ({})),
    ]);
    setData({ upcoming, latest, stats });
  }, []);
  useEffect(() => { load().finally(() => setLoading(false)); }, [load]);
  const refresh = async () => { setRefreshing(true); await load().finally(() => setRefreshing(false)); };
  if (loading) return <SkeletonLoader rows={5} />;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} refreshControl={<PullToRefresh refreshing={refreshing} onRefresh={refresh} />}>
      <AnimatedHeader title={`Bonjour ${user?.first_name || user?.username || ''}`} subtitle="Votre santé, vos rendez-vous, vos documents." />
      <View style={styles.grid}>
        {[
          ['Rendez-vous', data.upcoming.length],
          ['Consultations', data.latest.length],
          ['Patients', data.stats.nombre_patients || 0],
          ['Aujourd’hui', data.stats.rendezvous_aujourdhui || 0],
        ].map(([label, value], index) => (
          <AnimatedCard key={label} delay={index * 60} style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{value}</Text>
            <Text style={{ color: colors.muted }}>{label}</Text>
          </AnimatedCard>
        ))}
      </View>
      <View style={styles.section}>
        <Text style={[styles.heading, { color: colors.text }]}>Prochains rendez-vous</Text>
        {data.upcoming.slice(0, 3).map((item) => <AppointmentCard key={item.id} item={item} onPress={() => navigation.navigate('Appointments')} />)}
      </View>
      <View style={styles.section}>
        <Text style={[styles.heading, { color: colors.text }]}>Dernières consultations</Text>
        {data.latest.slice(0, 3).map((item) => <ConsultationCard key={item.id} item={item} onPress={() => navigation.navigate('Consultations')} />)}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({ grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 20 }, stat: { width: '47%' }, statValue: { fontSize: 28, fontWeight: '900' }, section: { padding: 20, paddingTop: 16 }, heading: { fontSize: 20, fontWeight: '900', marginBottom: 12 } });
