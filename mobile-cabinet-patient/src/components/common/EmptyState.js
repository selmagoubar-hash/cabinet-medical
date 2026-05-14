import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../contexts/ThemeContext';

export default function EmptyState({ title = 'Aucune donnée', subtitle = 'Les informations apparaîtront ici.', icon = 'file-tray-outline' }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.wrap}>
      <Ionicons name={icon} size={42} color={colors.muted} />
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: colors.muted }]}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { alignItems: 'center', justifyContent: 'center', padding: 32, gap: 8 }, title: { fontWeight: '900', fontSize: 17 }, subtitle: { textAlign: 'center' } });
