import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../contexts/ThemeContext';

export default function SkeletonLoader({ rows = 4 }) {
  const { colors } = useAppTheme();
  const opacity = useRef(new Animated.Value(0.35)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(opacity, { toValue: 0.85, duration: 650, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0.35, duration: 650, useNativeDriver: true }),
    ])).start();
  }, [opacity]);
  return (
    <View style={styles.wrap}>
      {Array.from({ length: rows }).map((_, index) => (
        <Animated.View key={index} style={[styles.row, { opacity, backgroundColor: colors.border }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { gap: 12, padding: 20 }, row: { height: 74, borderRadius: 8 } });
