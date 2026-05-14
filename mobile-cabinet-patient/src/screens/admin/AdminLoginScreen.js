import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { useAppTheme } from '../../contexts/ThemeContext';
import GradientButton from '../../components/ui/GradientButton';
import ModalPicker from '../../components/ui/ModalPicker';
import ToastNotification from '../../components/ui/ToastNotification';
import { ROLES } from '../../utils/constants';

export default function AdminLoginScreen({ navigation }) {
  const { signIn } = useAuth();
  const { colors } = useAppTheme();
  const [role, setRole] = useState('medecin');
  const [values, setValues] = useState({ username: '', password: '' });
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    setLoading(true);
    try {
      const user = await signIn(values);
      if (user.role !== role && user.role !== 'admin') throw new Error('role');
      navigation.replace('AdminTabs');
    } catch {
      setToast('Connexion admin refusée pour ce rôle');
    } finally {
      setLoading(false);
    }
  };
  return (
    <LinearGradient colors={[colors.primaryDark, colors.primary]} style={styles.screen}>
      <ToastNotification message={toast} type="error" onHide={() => setToast('')} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.center}>
        <View style={[styles.panel, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>Administration</Text>
          <ModalPicker label="Rôle" value={role} options={ROLES.filter((r) => r.value !== 'patient')} onChange={setRole} />
          <TextInput placeholder="Identifiant" placeholderTextColor={colors.muted} style={[styles.input, { borderColor: colors.border, color: colors.text }]} value={values.username} onChangeText={(username) => setValues({ ...values, username })} />
          <TextInput placeholder="Mot de passe" placeholderTextColor={colors.muted} secureTextEntry style={[styles.input, { borderColor: colors.border, color: colors.text }]} value={values.password} onChangeText={(password) => setValues({ ...values, password })} />
          <GradientButton title="Entrer" loading={loading} onPress={submit} />
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1 }, center: { flex: 1, justifyContent: 'center', padding: 20 }, panel: { borderRadius: 16, padding: 22, gap: 14 }, title: { fontSize: 28, fontWeight: '900', textAlign: 'center' }, input: { height: 52, borderWidth: 1, borderRadius: 8, paddingHorizontal: 14 } });
