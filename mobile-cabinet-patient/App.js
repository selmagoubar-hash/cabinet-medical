import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { AppThemeProvider } from './src/contexts/ThemeContext';
import PatientTabNavigator from './src/navigation/PatientTabNavigator';
import LoginScreen from './src/screens/patient/LoginScreen';
import RegisterScreen from './src/screens/patient/RegisterScreen';
import AppointmentFormScreen from './src/screens/patient/AppointmentFormScreen';

const Stack = createStackNavigator();

function PlaceholderScreen({ route }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#f5f5f5' }}>
      <Text style={{ color: '#111827', fontSize: 18, fontWeight: '800', textAlign: 'center' }}>
        {route.name} sera disponible prochainement.
      </Text>
    </View>
  );
}

function RootNavigator() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5' }}>
        <ActivityIndicator color="#2196F3" size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="PatientTabs" component={PatientTabNavigator} />
            <Stack.Screen name="AppointmentForm" component={AppointmentFormScreen} />
            <Stack.Screen name="EditProfile" component={PlaceholderScreen} />
            <Stack.Screen name="ChangePassword" component={PlaceholderScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AppThemeProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </AppThemeProvider>
  );
}
