import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAppTheme } from '../../contexts/ThemeContext';

export default function LoadingSpinner() {
  const { colors } = useAppTheme();
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator size="large" color={colors.primary} /></View>;
}
