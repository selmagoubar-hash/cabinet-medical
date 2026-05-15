import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useAppTheme } from '../../contexts/ThemeContext';
import GradientButton from '../../components/ui/GradientButton';
import ToastNotification from '../../components/ui/ToastNotification';
import { validateRegister } from '../../utils/validation';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const { colors } = useAppTheme();
  const [values, setValues] = useState({ 
    username: '', 
    email: '', 
    first_name: '', 
    last_name: '', 
    phone: '', 
    address: '', 
    password: '', 
    password2: '', 
    role: 'patient' 
  });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  
  const input = (key, placeholder, secure = false) => (
    <TextInput 
      placeholder={placeholder} 
      placeholderTextColor={colors.muted} 
      secureTextEntry={secure} 
      autoCapitalize="none" 
      style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]} 
      value={values[key]} 
      onChangeText={(text) => setValues({ ...values, [key]: text })} 
    />
  );
  
  const submit = async () => {
    const errors = validateRegister(values);
    if (Object.keys(errors).length) return setToast(Object.values(errors)[0]);
    
    console.log("📤 Données envoyées:", JSON.stringify(values, null, 2));
    
    setLoading(true);
    try {
      const result = await register(values);
      console.log("✅ Succès:", result);
      navigation.replace('PatientTabs');
    } catch (error) {
      console.log("=== ERREUR D'INSCRIPTION COMPLÈTE ===");
      console.log("Error object:", error);
      console.log("Response data:", error.response?.data);
      console.log("Status:", error.response?.status);
      
      let errorMessage = "Inscription impossible. Vérifiez les informations.";
      
      if (error.response?.data) {
        const data = error.response.data;
        
        if (typeof data === 'object') {
          const firstKey = Object.keys(data)[0];
          if (firstKey && data[firstKey]) {
            if (Array.isArray(data[firstKey])) {
              errorMessage = `${firstKey}: ${data[firstKey][0]}`;
            } else if (typeof data[firstKey] === 'string') {
              errorMessage = `${firstKey}: ${data[firstKey]}`;
            } else {
              errorMessage = data[firstKey];
            }
          } else if (data.detail) {
            errorMessage = data.detail;
          } else if (data.message) {
            errorMessage = data.message;
          } else {
            errorMessage = JSON.stringify(data);
          }
        } else if (typeof data === 'string') {
          errorMessage = data;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      console.log("Message affiché à l'utilisateur:", errorMessage);
      setToast(errorMessage);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <ToastNotification message={toast} type="error" onHide={() => setToast('')} />
      <Text style={[styles.title, { color: colors.text }]}>Créer un compte</Text>
      <View style={styles.form}>
        {input('username', 'Identifiant')}
        {input('email', 'Email')}
        {input('first_name', 'Prénom')}
        {input('last_name', 'Nom')}
        {input('phone', 'Téléphone')}
        {input('address', 'Adresse')}
        {input('password', 'Mot de passe', true)}
        {input('password2', 'Confirmer le mot de passe', true)}
        <GradientButton title="Créer mon compte" loading={loading} onPress={submit} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingTop: 58
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    marginBottom: 20
  },
  form: {
    gap: 12
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14
  }
});