import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { useAppTheme } from '../../contexts/ThemeContext';
import { lightColors } from '../../utils/colors';
import GradientButton from '../../components/ui/GradientButton';
import ToastNotification from '../../components/ui/ToastNotification';
import { validateLogin } from '../../utils/validation';

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();
  const theme = useAppTheme();
  const colors = theme?.colors || lightColors;
  const [values, setValues] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');

  const submit = async () => {
    if (Object.keys(validateLogin(values)).length) return setToast('Identifiant et mot de passe requis');
    setLoading(true);
    try {
      const user = await signIn(values);
      navigation.replace(user.role === 'patient' ? 'PatientTabs' : 'AdminTabs');
    } catch {
      setToast('Identifiants incorrects ou serveur indisponible');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.primary, colors.secondary]} style={styles.screen}>
      <ToastNotification message={toast} type="error" onHide={() => setToast('')} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.center}>
        <View style={[styles.panel, { backgroundColor: colors.card }]}>
          <Text style={[styles.logo, { color: colors.primary }]}>Cabinet Médical</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>Connectez-vous à votre espace sécurisé.</Text>
          <TextInput placeholder="Identifiant" placeholderTextColor={colors.muted} autoCapitalize="none" style={[styles.input, { color: colors.text, borderColor: colors.border }]} value={values.username} onChangeText={(username) => setValues({ ...values, username })} />
          <TextInput placeholder="Mot de passe" placeholderTextColor={colors.muted} secureTextEntry style={[styles.input, { color: colors.text, borderColor: colors.border }]} value={values.password} onChangeText={(password) => setValues({ ...values, password })} />
          <GradientButton title="Se connecter" loading={loading} onPress={submit} />
          <Text onPress={() => navigation.navigate('Register')} style={[styles.link, { color: colors.primary }]}>Créer un compte patient</Text>
          <Text onPress={() => navigation.navigate('AdminLogin')} style={[styles.link, { color: colors.secondary }]}>Espace administration</Text>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1 }, center: { flex: 1, justifyContent: 'center', padding: 20 }, panel: { borderRadius: 16, padding: 22, gap: 14 }, logo: { fontSize: 30, fontWeight: '900', textAlign: 'center' }, subtitle: { textAlign: 'center', marginBottom: 8 }, input: { height: 52, borderWidth: 1, borderRadius: 8, paddingHorizontal: 14 }, link: { textAlign: 'center', fontWeight: '800' } });
