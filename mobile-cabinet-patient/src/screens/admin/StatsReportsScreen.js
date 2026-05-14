import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useAppTheme } from '../../contexts/ThemeContext';
import { api } from '../../services/api';
import AnimatedCard from '../../components/ui/AnimatedCard';

export default function StatsReportsScreen() {
  const { colors } = useAppTheme();
  const [stats, setStats] = useState({ daily: {}, monthly: {}, doctors: [] });
  useEffect(() => {
    Promise.all([api.stats.daily().catch(() => ({})), api.stats.monthly().catch(() => ({})), api.stats.doctors().catch(() => [])]).then(([daily, monthly, doctors]) => setStats({ daily, monthly, doctors }));
  }, []);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Rapports</Text>
      <AnimatedCard><Text style={[styles.heading, { color: colors.text }]}>Aujourd’hui</Text><Text style={{ color: colors.muted }}>{JSON.stringify(stats.daily, null, 2)}</Text></AnimatedCard>
      <AnimatedCard><Text style={[styles.heading, { color: colors.text }]}>Mensuel</Text><Text style={{ color: colors.muted }}>{JSON.stringify(stats.monthly, null, 2)}</Text></AnimatedCard>
      <AnimatedCard><Text style={[styles.heading, { color: colors.text }]}>Médecins</Text><Text style={{ color: colors.muted }}>{JSON.stringify(stats.doctors, null, 2)}</Text></AnimatedCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({ content: { padding: 20, paddingTop: 56, gap: 12 }, title: { fontSize: 28, fontWeight: '900' }, heading: { fontWeight: '900', marginBottom: 8 } });
