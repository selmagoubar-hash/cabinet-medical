import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { api } from '../../services/api';
import { useAppTheme } from '../../contexts/ThemeContext';
import ConsultationCard from '../../components/common/ConsultationCard';
import EmptyState from '../../components/common/EmptyState';
import PullToRefresh from '../../components/ui/PullToRefresh';

export default function ConsultationsScreen({ navigation }) {
  const { colors } = useAppTheme();
  const [items, setItems] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => setItems(await api.cached('consultations', api.consultations.list)), []);
  useEffect(() => { load(); }, [load]);
  const refresh = async () => { setRefreshing(true); await load().finally(() => setRefreshing(false)); };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 20, paddingTop: 54 }} refreshControl={<PullToRefresh refreshing={refreshing} onRefresh={refresh} />}>
      {items.length ? items.map((item) => <ConsultationCard key={item.id} item={item} onPress={() => navigation.navigate('OrdonnanceDetail', { consultation: item })} />) : <EmptyState title="Aucune consultation" icon="document-text-outline" />}
    </ScrollView>
  );
}
