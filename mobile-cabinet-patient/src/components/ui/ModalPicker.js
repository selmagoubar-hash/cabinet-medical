import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../contexts/ThemeContext';

export default function ModalPicker({ label, value, options = [], onChange }) {
  const { colors } = useAppTheme();
  const [visible, setVisible] = useState(false);
  const selected = options.find((item) => item.value === value);
  return (
    <>
      <Pressable onPress={() => setVisible(true)} style={[styles.input, { borderColor: colors.border, backgroundColor: colors.card }]}>
        <Text style={{ color: colors.muted }}>{label}</Text>
        <Text style={{ color: colors.text, fontWeight: '700' }}>{selected?.label || 'Sélectionner'}</Text>
      </Pressable>
      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <Pressable style={styles.backdrop} onPress={() => setVisible(false)}>
          <View style={[styles.sheet, { backgroundColor: colors.card }]}>
            {options.map((item) => (
              <Pressable key={item.value} style={styles.option} onPress={() => { onChange(item.value); setVisible(false); }}>
                <Text style={{ color: colors.text, fontWeight: value === item.value ? '900' : '600' }}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({ input: { borderWidth: 1, borderRadius: 8, padding: 14, gap: 4 }, backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' }, sheet: { padding: 14, borderTopLeftRadius: 16, borderTopRightRadius: 16 }, option: { padding: 16 } });
