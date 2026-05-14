import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../contexts/ThemeContext';
import AnimatedCard from '../ui/AnimatedCard';
import EmptyState from './EmptyState';
import PullToRefresh from '../ui/PullToRefresh';
import SearchBar from '../ui/SearchBar';
import { getDisplayName } from '../../utils/helpers';

export default function ManagementList({ title, loader, renderMeta, emptyTitle, searchable = true, actions }) {
  const { colors } = useAppTheme();
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => setItems(await loader(query)), [loader, query]);
  useEffect(() => { load().catch(() => setItems([])); }, [load]);
  const refresh = async () => { setRefreshing(true); await load().finally(() => setRefreshing(false)); };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.content} refreshControl={<PullToRefresh refreshing={refreshing} onRefresh={refresh} />}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {searchable && <SearchBar value={query} onChangeText={setQuery} />}
      {items.length ? items.map((item, index) => (
        <AnimatedCard key={item.id || index} style={styles.card}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.text }]}>{getDisplayName(item)}</Text>
              <Text style={{ color: colors.muted }}>{renderMeta?.(item) || item.email || item.statut || item.role || '-'}</Text>
            </View>
            {actions?.(item) || <Pressable><Ionicons name="chevron-forward" size={22} color={colors.muted} /></Pressable>}
          </View>
        </AnimatedCard>
      )) : <EmptyState title={emptyTitle || 'Aucun résultat'} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({ content: { padding: 20, paddingTop: 56, gap: 12 }, title: { fontSize: 28, fontWeight: '900', marginBottom: 4 }, card: { marginBottom: 2 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, name: { fontSize: 17, fontWeight: '900' } });
