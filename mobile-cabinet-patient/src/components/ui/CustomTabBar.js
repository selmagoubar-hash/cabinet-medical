import React from 'react';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const icons = {
  Home: 'home-outline',
  Appointments: 'calendar-outline',
  Consultations: 'document-text-outline',
  Chatbot: 'chatbubble-ellipses-outline',
  Profile: 'person-outline',
  AdminDashboard: 'speedometer-outline',
  PatientsManagement: 'people-outline',
  BillingManagement: 'card-outline',
};

export const makeScreenOptions = (colors) => ({ route }) => ({
    headerShown: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.muted,
    tabBarStyle: { height: Platform.OS === 'ios' ? 88 : 68, paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 24 : 10, backgroundColor: colors.card, borderTopColor: colors.border },
    tabBarIcon: ({ color, size, focused }) => <Ionicons name={icons[route.name] || 'ellipse-outline'} size={focused ? size + 2 : size} color={color} />,
  });
