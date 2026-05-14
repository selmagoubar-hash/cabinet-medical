import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useAppTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import AnimatedCard from '../../components/ui/AnimatedCard';
import GradientButton from '../../components/ui/GradientButton';
import ModalPicker from '../../components/ui/ModalPicker';
import { LANGUAGES } from '../../utils/constants';

export default function ProfileScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const { colors, resolvedMode, toggleMode } = useAppTheme();
  const { language, setLanguage } = useLanguage();
  const logout = async () => { await signOut(); navigation.replace('Login'); };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Profil</Text>
      <AnimatedCard>
        <Text style={[styles.name, { color: colors.text }]}>{user?.nom_complet || user?.username}</Text>
        <Text style={{ color: colors.muted }}>{user?.email}</Text>
        <Text style={{ color: colors.muted }}>{user?.role}</Text>
      </AnimatedCard>
      <ModalPicker label="Langue" value={language} options={LANGUAGES.map((item) => ({ value: item.code, label: item.label }))} onChange={setLanguage} />
      <Pressable onPress={toggleMode} style={[styles.theme, { borderColor: colors.border, backgroundColor: colors.card }]}><Text style={{ color: colors.text, fontWeight: '800' }}>Thème: {resolvedMode === 'dark' ? 'sombre' : 'clair'}</Text></Pressable>
      <View style={{ marginTop: 12 }}><GradientButton title="Déconnexion" onPress={logout} /></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({ content: { padding: 20, paddingTop: 56, gap: 14 }, title: { fontSize: 28, fontWeight: '900' }, name: { fontSize: 20, fontWeight: '900' }, theme: { borderWidth: 1, borderRadius: 8, padding: 16 } });
