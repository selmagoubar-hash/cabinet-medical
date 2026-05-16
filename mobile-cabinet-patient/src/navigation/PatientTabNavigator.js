import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/patient/HomeScreen';
import AppointmentsScreen from '../screens/patient/AppointmentsScreen';
import CareScreen from '../screens/patient/CareScreen';
import AssistantScreen from '../screens/patient/AssistantScreen';
import ProfileScreen from '../screens/patient/ProfileScreen';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Accueil: '🏠',
  RDV: '📅',
  Soins: '💊',
  Assistant: '💬',
  Profil: '👤',
};

export default function PatientTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#90A4AE',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#E0E0E0',
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '800',
        },
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: focused ? 23 : 21 }}>{TAB_ICONS[route.name]}</Text>
        ),
      })}
    >
      <Tab.Screen name="Accueil" component={HomeScreen} />
      <Tab.Screen name="RDV" component={AppointmentsScreen} />
      <Tab.Screen name="Soins" component={CareScreen} />
      <Tab.Screen name="Assistant" component={AssistantScreen} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
