import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../../contexts/ThemeContext';

export default function GradientButton({ title, onPress, loading, disabled, style, icon }) {
  const { colors } = useAppTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled || loading} style={({ pressed }) => [styles.wrap, { opacity: pressed || disabled ? 0.72 : 1 }, style]}>
      <LinearGradient colors={[colors.primary, colors.secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.button}>
        {loading ? <ActivityIndicator color="#fff" /> : icon}
        <Text style={styles.text}>{title}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 8, overflow: 'hidden' },
  button: { minHeight: 52, borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, paddingHorizontal: 18 },
  text: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
