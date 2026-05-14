import 'react-native-gesture-handler';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { AppThemeProvider, useAppTheme } from './src/contexts/ThemeContext';
import { LanguageProvider } from './src/contexts/LanguageContext';
import { NotificationProvider } from './src/contexts/NotificationContext';
import { makeScreenOptions } from './src/components/ui/CustomTabBar';

import LoginScreen from './src/screens/patient/LoginScreen';
import RegisterScreen from './src/screens/patient/RegisterScreen';
import HomeScreen from './src/screens/patient/HomeScreen';
import AppointmentsScreen from './src/screens/patient/AppointmentsScreen';
import AppointmentFormScreen from './src/screens/patient/AppointmentFormScreen';
import ConsultationsScreen from './src/screens/patient/ConsultationsScreen';
import OrdonnanceDetailScreen from './src/screens/patient/OrdonnanceDetailScreen';
import ChatbotScreen from './src/screens/patient/ChatbotScreen';
import ProfileScreen from './src/screens/patient/ProfileScreen';

import AdminLoginScreen from './src/screens/admin/AdminLoginScreen';
import AdminDashboardScreen from './src/screens/admin/AdminDashboardScreen';
import PatientsManagementScreen from './src/screens/admin/PatientsManagementScreen';
import AppointmentsManagementScreen from './src/screens/admin/AppointmentsManagementScreen';
import ConsultationsManagementScreen from './src/screens/admin/ConsultationsManagementScreen';
import BillingManagementScreen from './src/screens/admin/BillingManagementScreen';
import DoctorsManagementScreen from './src/screens/admin/DoctorsManagementScreen';
import DisponibilitesScreen from './src/screens/admin/DisponibilitesScreen';
import StatsReportsScreen from './src/screens/admin/StatsReportsScreen';
import UsersManagementScreen from './src/screens/admin/UsersManagementScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function PatientTabs() {
  const { colors } = useAppTheme();
  return (
    <Tab.Navigator screenOptions={makeScreenOptions(colors)}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Accueil' }} />
      <Tab.Screen name="Appointments" component={AppointmentsScreen} options={{ title: 'RDV' }} />
      <Tab.Screen name="Consultations" component={ConsultationsScreen} options={{ title: 'Soins' }} />
      <Tab.Screen name="Chatbot" component={ChatbotScreen} options={{ title: 'Assistant' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
    </Tab.Navigator>
  );
}

function AdminMoreStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ConsultationsManagement" component={ConsultationsManagementScreen} />
      <Stack.Screen name="DoctorsManagement" component={DoctorsManagementScreen} />
      <Stack.Screen name="Disponibilites" component={DisponibilitesScreen} />
      <Stack.Screen name="StatsReports" component={StatsReportsScreen} />
      <Stack.Screen name="UsersManagement" component={UsersManagementScreen} />
    </Stack.Navigator>
  );
}

function AdminTabs() {
  const { colors } = useAppTheme();
  return (
    <Tab.Navigator screenOptions={makeScreenOptions(colors)}>
      <Tab.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ title: 'KPI' }} />
      <Tab.Screen name="PatientsManagement" component={PatientsManagementScreen} options={{ title: 'Patients' }} />
      <Tab.Screen name="AppointmentsManagement" component={AppointmentsManagementScreen} options={{ title: 'RDV' }} />
      <Tab.Screen name="BillingManagement" component={BillingManagementScreen} options={{ title: 'Factures' }} />
      <Tab.Screen name="AdminMore" component={AdminMoreStack} options={{ title: 'Plus' }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { user, loading } = useAuth();
  const { colors, resolvedMode } = useAppTheme();
  if (loading) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }
  const base = resolvedMode === 'dark' ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, background: colors.background, card: colors.card, text: colors.text, border: colors.border, primary: colors.primary } };
  const initialRoute = user ? (user.role === 'patient' ? 'PatientTabs' : 'AdminTabs') : 'Login';
  return (
    <NavigationContainer theme={theme}>
      <StatusBar style={resolvedMode === 'dark' ? 'light' : 'dark'} />
      <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
        <Stack.Screen name="PatientTabs" component={PatientTabs} />
        <Stack.Screen name="AdminTabs" component={AdminTabs} />
        <Stack.Screen name="AppointmentForm" component={AppointmentFormScreen} />
        <Stack.Screen name="OrdonnanceDetail" component={OrdonnanceDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <NotificationProvider>
              <RootNavigator />
            </NotificationProvider>
          </AuthProvider>
        </LanguageProvider>
      </AppThemeProvider>
    </SafeAreaProvider>
  );
}
