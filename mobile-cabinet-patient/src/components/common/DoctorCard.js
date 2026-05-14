import React from 'react';
import { StyleSheet, Text } from 'react-native';
import AnimatedCard from '../ui/AnimatedCard';
import { useAppTheme } from '../../contexts/ThemeContext';
import { getDisplayName } from '../../utils/helpers';

export default function DoctorCard({ item, onPress }) {
  const { colors } = useAppTheme();
  return (
    <AnimatedCard onPress={onPress} style={styles.card}>
      <Text style={[styles.name, { color: colors.text }]}>Dr. {getDisplayName(item)}</Text>
      <Text style={{ color: colors.muted }}>{item.email || item.phone || 'Médecin'}</Text>
    </AnimatedCard>
  );
}

const styles = StyleSheet.create({ card: { marginBottom: 12 }, name: { fontSize: 17, fontWeight: '900' } });
