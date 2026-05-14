import React from 'react';
import { TextInput } from 'react-native';
import { useAppTheme } from '../../contexts/ThemeContext';

export default function DateTimePicker({ value, onChange, placeholder = 'YYYY-MM-DDTHH:mm:ss' }) {
  const { colors } = useAppTheme();
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={colors.muted}
      style={{ minHeight: 50, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 14, color: colors.text, backgroundColor: colors.card }}
    />
  );
}
