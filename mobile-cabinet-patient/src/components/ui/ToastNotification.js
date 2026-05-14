import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useAppTheme } from '../../contexts/ThemeContext';

export default function ToastNotification({ message, type = 'info', onHide }) {
  const { colors } = useAppTheme();
  const translateY = useRef(new Animated.Value(-80)).current;
  useEffect(() => {
    if (!message) return;
    Animated.sequence([
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
      Animated.delay(2600),
      Animated.timing(translateY, { toValue: -80, duration: 220, useNativeDriver: true }),
    ]).start(() => onHide?.());
  }, [message, onHide, translateY]);
  if (!message) return null;
  const bg = type === 'error' ? colors.danger : type === 'success' ? colors.success : colors.info;
  return <Animated.View style={[styles.toast, { backgroundColor: bg, transform: [{ translateY }] }]}><Text style={styles.text}>{message}</Text></Animated.View>;
}

const styles = StyleSheet.create({ toast: { position: 'absolute', top: 52, left: 20, right: 20, borderRadius: 8, padding: 14, zIndex: 50 }, text: { color: '#fff', fontWeight: '700' } });
