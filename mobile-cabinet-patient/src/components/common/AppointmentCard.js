import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AnimatedCard from '../ui/AnimatedCard';
import { useAppTheme } from '../../contexts/ThemeContext';
import { formatDate } from '../../utils/helpers';

export default function AppointmentCard({ item, onPress }) {
  const { colors } = useAppTheme();
  return (
    <AnimatedCard onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <Text style={[styles.title, { color: colors.text }]}>{item.motif || 'Consultation'}</Text>
        <Text style={[styles.badge, { color: colors.primary, backgroundColor: `${colors.primary}18` }]}>{item.statut}</Text>
      </View>
      <Text style={{ color: colors.muted }}>{formatDate(item.date_heure, true)}</Text>
      <Text style={{ color: colors.text }}>{item.medecin_nom || item.patient_nom}</Text>
    </AnimatedCard>
  );
}

const styles = StyleSheet.create({ card: { marginBottom: 12 }, row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 }, title: { fontSize: 17, fontWeight: '900', flex: 1 }, badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden', fontWeight: '800' } });
