import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useAppTheme } from '../../contexts/ThemeContext';
import AnimatedCard from '../../components/ui/AnimatedCard';
import GradientButton from '../../components/ui/GradientButton';
import { formatDate } from '../../utils/helpers';

export default function OrdonnanceDetailScreen({ route }) {
  const { colors } = useAppTheme();
  const consultation = route.params?.consultation || {};
  const ordonnance = consultation.ordonnance || {};
  const [loading, setLoading] = useState(false);
  const generatePdf = async () => {
    setLoading(true);
    const html = `<h1>Ordonnance</h1><p>Date: ${formatDate(ordonnance.date || consultation.date)}</p><p>Diagnostic: ${consultation.diagnostic || ''}</p><ul>${(ordonnance.lignes || []).map((line) => `<li>${line.medicament_nom}: ${line.posologie} ${line.duree || ''}</li>`).join('')}</ul><p>${ordonnance.recommandations || ''}</p>`;
    const file = await Print.printToFileAsync({ html });
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri);
    setLoading(false);
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Ordonnance</Text>
      <AnimatedCard>
        <Text style={[styles.diagnostic, { color: colors.text }]}>{consultation.diagnostic || 'Diagnostic non renseigné'}</Text>
        <Text style={{ color: colors.muted }}>{formatDate(ordonnance.date || consultation.date)}</Text>
      </AnimatedCard>
      {(ordonnance.lignes || []).map((line) => (
        <AnimatedCard key={line.id} style={{ marginTop: 12 }}>
          <Text style={[styles.med, { color: colors.primary }]}>{line.medicament_nom}</Text>
          <Text style={{ color: colors.text }}>{line.posologie}</Text>
          {!!line.duree && <Text style={{ color: colors.muted }}>{line.duree}</Text>}
        </AnimatedCard>
      ))}
      <View style={{ marginTop: 18 }}><GradientButton title="Générer PDF" loading={loading} onPress={generatePdf} /></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({ content: { padding: 20, paddingTop: 56 }, title: { fontSize: 28, fontWeight: '900', marginBottom: 14 }, diagnostic: { fontSize: 18, fontWeight: '900' }, med: { fontSize: 17, fontWeight: '900', marginBottom: 6 } });
