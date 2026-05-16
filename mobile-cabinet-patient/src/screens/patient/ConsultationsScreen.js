import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { api } from '../../services/api';

export default function ConsultationsScreen() {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.consultations.list()
      .then(setConsultations)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator color="#3B82F6" /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>💊 Mes soins & Consultations</Text>
      </View>
      
      <FlatList
        data={consultations}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 20 }}
        ListEmptyComponent={<Text style={styles.empty}>Aucun historique de soins trouvé.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.date}>🗓️ {new Date(item.date).toLocaleDateString()}</Text>
            <Text style={styles.doctor}>👨‍⚕️ {item.medecin_nom}</Text>
            <View style={styles.divider} />
            <Text style={styles.label}>Diagnostic :</Text>
            <Text style={styles.diagnostic}>{item.diagnostic || 'Non spécifié'}</Text>
            
            {item.observations && (
              <>
                <Text style={styles.label}>Observations :</Text>
                <Text style={styles.notes}>{item.observations}</Text>
              </>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 25, paddingTop: 60, backgroundColor: '#FFF' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1E293B' },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 20, marginBottom: 15, elevation: 2 },
  date: { fontSize: 12, fontWeight: 'bold', color: '#3B82F6', marginBottom: 5 },
  doctor: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', marginBottom: 10 },
  divider: { hieght: 1, backgroundColor: '#F1F5F9', marginVertical: 10 },
  label: { fontSize: 10, fontWeight: 'bold', color: '#94A3B8', textTransform: 'uppercase', marginTop: 10 },
  diagnostic: { fontSize: 14, color: '#1E293B', fontWeight: '600' },
  notes: { fontSize: 13, color: '#64748B', marginTop: 2 },
  empty: { textAlign: 'center', marginTop: 50, color: '#94A3B8' }
});
