import React from 'react';
import { StyleSheet, Text } from 'react-native';
import AnimatedCard from '../ui/AnimatedCard';
import { useAppTheme } from '../../contexts/ThemeContext';
import { formatDate } from '../../utils/helpers';

export default function ConsultationCard({ item, onPress }) {
  const { colors } = useAppTheme();
  return (
    <AnimatedCard onPress={onPress} style={styles.card}>
      <Text style={[styles.title, { color: colors.text }]}>{item.diagnostic || 'Consultation'}</Text>
      <Text style={{ color: colors.muted }}>{formatDate(item.date, true)}</Text>
      {!!item.notes && <Text numberOfLines={2} style={{ color: colors.text, marginTop: 8 }}>{item.notes}</Text>}
    </AnimatedCard>
  );
}

const styles = StyleSheet.create({ card: { marginBottom: 12 }, title: { fontSize: 17, fontWeight: '900', marginBottom: 4 } });
