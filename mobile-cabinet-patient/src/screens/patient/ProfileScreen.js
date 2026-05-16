import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { storageService } from '../../services/storageService';

export default function ProfileScreen({ navigation }) {
  const { signOut, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const redirectToLogin = useCallback(async () => {
    await signOut();
  }, [signOut]);

  const loadProfile = useCallback(async () => {
    setError('');

    const token = await storageService.getToken();
    console.log('[ProfileScreen] Token profil:', token ? 'present' : 'absent');

    if (!token) {
      console.log('[ProfileScreen] Aucun token, deconnexion et retour login');
      await redirectToLogin();
      return;
    }

    try {
      console.log('[ProfileScreen] GET /api/mobile/patient/profile/');
      const data = await api.patients.mobileProfile();
      console.log('[ProfileScreen] Reponse profil brute:', JSON.stringify(data, null, 2));

      const normalizedProfile = normalizeProfile(data);
      console.log('[ProfileScreen] Profil normalise:', JSON.stringify(normalizedProfile, null, 2));

      setProfile(normalizedProfile);
      setUser((currentUser) => ({ ...currentUser, ...normalizedProfile }));
    } catch (err) {
      console.log('[ProfileScreen] Erreur profil:', err.response?.status, err.response?.data || err.message);

      if (err.response?.status === 401 || err.response?.status === 403) {
        await redirectToLogin();
        return;
      }

      setError('Impossible de charger votre profil. Réessayez dans un instant.');
      setProfile(null);
    }
  }, [redirectToLogin, setUser]);

  useEffect(() => {
    loadProfile().finally(() => setLoading(false));
  }, [loadProfile]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    setRefreshing(false);
  };

  const handleSignOut = async () => {
    await redirectToLogin();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#2196F3" size="large" />
        <Text style={styles.loadingText}>Vérification de votre session...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>Session requise</Text>
        <Text style={styles.emptyText}>Connectez-vous pour afficher votre profil patient.</Text>
        <TouchableOpacity style={styles.primaryButtonWide} onPress={handleSignOut}>
          <Text style={styles.primaryButtonText}>Retour à la connexion</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const fullName = profile.nom_complet || `${profile.first_name} ${profile.last_name}`.trim() || profile.username || 'Patient Docdially';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{fullName.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.email}>{displayValue(profile.email, 'Email non renseigné')}</Text>
      </View>

      {!!error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.card}>
        <ProfileRow label="Nom" value={profile.last_name} fallback="Nom non renseigné" />
        <ProfileRow label="Prénom" value={profile.first_name} fallback="Prénom non renseigné" />
        <ProfileRow label="Email" value={profile.email} fallback="Email non renseigné" />
        <ProfileRow label="Téléphone" value={profile.phone} fallback="Téléphone non renseigné" />
        <ProfileRow label="Adresse" value={profile.address} fallback="Adresse non renseignée" />
        <ProfileRow label="Ville" value={profile.city} fallback="Ville non renseignée" />
        <ProfileRow label="Pays" value={profile.country} fallback="Pays non renseigné" />
        <ProfileRow label="Date d'inscription" value={formatDate(profile.date_joined || profile.created_at)} fallback="Date non renseignée" />
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('EditProfile')}>
        <Text style={styles.primaryButtonText}>Modifier mes informations</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('ChangePassword')}>
        <Text style={styles.secondaryButtonText}>Changer de mot de passe</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
        <Text style={styles.logoutText}>Déconnexion</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Docdially v1.0.0</Text>
    </ScrollView>
  );
}

function ProfileRow({ label, value, fallback }) {
  return (
    <View style={styles.profileRow}>
      <Text style={styles.profileLabel}>{label}</Text>
      <Text style={styles.profileValue}>{displayValue(value, fallback)}</Text>
    </View>
  );
}

function normalizeProfile(data = {}) {
  const user = data.user || {};

  const firstName = pickFirst(data.first_name, data.prenom, data.firstName, user.first_name, user.prenom, data.username);
  const lastName = pickFirst(data.last_name, data.nom, data.lastName, user.last_name, user.nom);

  return {
    ...data,
    username: pickFirst(data.username, user.username),
    first_name: firstName,
    last_name: lastName,
    nom_complet: pickFirst(data.nom_complet, data.full_name, `${firstName} ${lastName}`.trim()),
    email: pickFirst(data.email, user.email),
    phone: pickFirst(data.phone, data.telephone, data.tel, user.phone, user.telephone),
    address: pickFirst(data.address, data.adresse, user.address, user.adresse),
    city: pickFirst(data.city, data.ville, user.city, user.ville),
    country: pickFirst(data.country, data.pays, user.country, user.pays),
    date_joined: pickFirst(data.date_joined, user.date_joined, data.created_at, data.date_inscription),
    created_at: data.created_at,
  };
}

function pickFirst(...values) {
  return values.find((value) => value !== undefined && value !== null && String(value).trim() !== '') || '';
}

function displayValue(value, fallback = 'Non renseigné') {
  if (value === undefined || value === null || String(value).trim() === '') {
    return fallback;
  }
  return String(value);
}

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

const shadow = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 5,
  elevation: 3,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 16, paddingTop: 52, paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5', padding: 24 },
  loadingText: { color: '#607D8B', marginTop: 12 },
  emptyTitle: { color: '#111827', fontSize: 22, fontWeight: '900', marginBottom: 8 },
  emptyText: { color: '#607D8B', fontSize: 15, marginBottom: 18, textAlign: 'center' },
  header: { alignItems: 'center', marginBottom: 18 },
  avatar: { alignItems: 'center', backgroundColor: '#2196F3', borderRadius: 48, height: 96, justifyContent: 'center', marginBottom: 12, width: 96 },
  avatarText: { color: '#fff', fontSize: 38, fontWeight: '900' },
  name: { color: '#111827', fontSize: 24, fontWeight: '900' },
  email: { color: '#607D8B', fontSize: 15, marginTop: 4 },
  error: { color: '#B45309', backgroundColor: '#FFF7ED', padding: 12, borderRadius: 12, marginBottom: 12 },
  card: { ...shadow, backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 16, marginBottom: 16 },
  profileRow: { borderBottomColor: '#ECEFF1', borderBottomWidth: 1, paddingVertical: 14 },
  profileLabel: { color: '#78909C', fontSize: 12, fontWeight: '800', marginBottom: 4 },
  profileValue: { color: '#111827', fontSize: 15, fontWeight: '700' },
  primaryButton: { backgroundColor: '#2196F3', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginBottom: 10 },
  primaryButtonWide: { backgroundColor: '#2196F3', borderRadius: 12, paddingHorizontal: 18, paddingVertical: 14, alignItems: 'center' },
  primaryButtonText: { color: '#fff', fontWeight: '900' },
  secondaryButton: { backgroundColor: '#4CAF50', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginBottom: 10 },
  secondaryButtonText: { color: '#fff', fontWeight: '900' },
  logoutButton: { backgroundColor: '#FF9800', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  logoutText: { color: '#fff', fontWeight: '900' },
  version: { color: '#90A4AE', fontSize: 12, marginTop: 18, textAlign: 'center' },
});
