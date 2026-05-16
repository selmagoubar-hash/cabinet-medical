import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { api } from '../../services/api';
import { useAppTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import DateTimePicker from '../../components/ui/DateTimePicker';
import GradientButton from '../../components/ui/GradientButton';
import ModalPicker from '../../components/ui/ModalPicker';
import ToastNotification from '../../components/ui/ToastNotification';

export default function AppointmentFormScreen({ navigation }) {
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [values, setValues] = useState({ medecin: '', date_heure: '', motif: '' });
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => { api.doctors.list().then(setDoctors).catch(() => setDoctors([])); }, []);
  const submit = async () => {
    if (!values.medecin || !values.date_heure) return setToast('Médecin et date requis');
    setLoading(true);
    try {
      const profile = await api.patients.mobileProfile().catch(() => null);
      await api.appointments.create({ ...values, patient: profile?.id || user?.patient_profile?.id || user?.patient_id });
      navigation.goBack();
    } catch {
      setToast('Impossible de créer le rendez-vous. Vérifiez votre profil patient.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <ToastNotification message={toast} type="error" onHide={() => setToast('')} />
      <Text style={[styles.title, { color: colors.text }]}>Nouveau rendez-vous</Text>
      <ModalPicker 
        label="Médecin" 
        value={values.medecin} 
        options={doctors.map((d) => ({ 
          value: d.id, 
          label: `Dr. ${d.first_name} ${d.last_name} - ${d.specialty || 'Généraliste'}` 
        }))} 
        onChange={(medecin) => setValues({ ...values, medecin })} 
      />
      <DateTimePicker value={values.date_heure} onChange={(date_heure) => setValues({ ...values, date_heure })} placeholder="2026-05-20T09:30:00" />
      <TextInput placeholder="Motif" placeholderTextColor={colors.muted} multiline style={[styles.area, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]} value={values.motif} onChangeText={(motif) => setValues({ ...values, motif })} />
      <GradientButton title="Enregistrer" loading={loading} onPress={submit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({ content: { padding: 20, paddingTop: 56, gap: 14 }, title: { fontSize: 28, fontWeight: '900' }, area: { minHeight: 110, borderWidth: 1, borderRadius: 8, padding: 14, textAlignVertical: 'top' } });
