import React from 'react';
import { RefreshControl } from 'react-native';
import { useAppTheme } from '../../contexts/ThemeContext';

export default function PullToRefresh({ refreshing, onRefresh }) {
  const { colors } = useAppTheme();
  return <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary, colors.secondary]} />;
}
