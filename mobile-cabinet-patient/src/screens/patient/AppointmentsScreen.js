import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../../services/api';
import { useAppTheme } from '../../contexts/ThemeContext';
import AppointmentCard from '../../components/common/AppointmentCard';
import EmptyState from '../../components/common/EmptyState';
import FloatingActionButton from '../../components/ui/FloatingActionButton';
import PullToRefresh from '../../components/ui/PullToRefresh';
import { isFutureDate } from '../../utils/helpers';

export default function AppointmentsScreen({ navigation }) {
  const { colors } = useAppTheme();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('upcoming');
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => setItems(await api.cached('appointments', api.appointments.list)), []);
  useEffect(() => { load(); }, [load]);
  const filtered = items.filter((item) => filter === 'all' || (filter === 'upcoming' ? isFutureDate(item.date_heure) : !isFutureDate(item.date_heure)));
  const refresh = async () => { setRefreshing(true); await load().finally(() => setRefreshing(false)); };
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.content} refreshControl={<PullToRefresh refreshing={refreshing} onRefresh={refresh} />}>
        <View style={styles.filters}>{['upcoming', 'past', 'all'].map((key) => <Pressable key={key} onPress={() => setFilter(key)} style={[styles.filter, { backgroundColor: filter === key ? colors.primary : colors.card }]}><Text style={{ color: filter === key ? '#fff' : colors.text, fontWeight: '800' }}>{key === 'upcoming' ? 'À venir' : key === 'past' ? 'Passés' : 'Tous'}</Text></Pressable>)}</View>
        {filtered.length ? filtered.map((item) => <AppointmentCard key={item.id} item={item} />) : <EmptyState title="Aucun rendez-vous" icon="calendar-outline" />}
      </ScrollView>
      <FloatingActionButton onPress={() => navigation.navigate('AppointmentForm')} />
    </View>
  );
}

const styles = StyleSheet.create({ content: { padding: 20, paddingTop: 54 }, filters: { flexDirection: 'row', gap: 8, marginBottom: 16 }, filter: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 } });
