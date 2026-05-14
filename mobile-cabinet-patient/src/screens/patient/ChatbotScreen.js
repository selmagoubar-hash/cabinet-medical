import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import ModalPicker from '../../components/ui/ModalPicker';
import { LANGUAGES } from '../../utils/constants';
import { chatbotService } from '../../services/chatbotService';
import { speechService } from '../../services/speechService';

export default function ChatbotScreen() {
  const { colors } = useAppTheme();
  const { language, setLanguage, t } = useLanguage();
  const [text, setText] = useState('');
  const [messages, setMessages] = useState([{ role: 'assistant', content: 'Bonjour, je peux vous aider à comprendre votre traitement.' }]);
  const send = () => {
    if (!text.trim()) return;
    const answer = chatbotService.answer(text, { language, history: messages });
    setMessages([...messages, { role: 'user', content: text }, { role: 'assistant', content: answer.text }]);
    setLanguage(answer.language);
    setText('');
  };
  const voice = async () => {
    const result = await speechService.startListening();
    if (result.message) setMessages([...messages, { role: 'assistant', content: result.message }]);
  };
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.top}><ModalPicker label="Langue" value={language} options={LANGUAGES.map((l) => ({ value: l.code, label: l.label }))} onChange={setLanguage} /></View>
      <ScrollView contentContainerStyle={styles.messages}>
        {messages.map((msg, index) => <View key={index} style={[styles.bubble, { alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', backgroundColor: msg.role === 'user' ? colors.primary : colors.card }]}><Text style={{ color: msg.role === 'user' ? '#fff' : colors.text }}>{msg.content}</Text></View>)}
      </ScrollView>
      <View style={[styles.inputRow, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <Pressable onPress={voice}><Ionicons name="mic-outline" size={24} color={colors.primary} /></Pressable>
        <TextInput value={text} onChangeText={setText} placeholder={t('chatbotPlaceholder')} placeholderTextColor={colors.muted} style={[styles.input, { color: colors.text }]} />
        <Pressable onPress={send}><Ionicons name="send" size={24} color={colors.primary} /></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ top: { padding: 16, paddingTop: 54 }, messages: { padding: 16, gap: 10 }, bubble: { maxWidth: '86%', padding: 12, borderRadius: 8 }, inputRow: { minHeight: 64, borderTopWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 }, input: { flex: 1, minHeight: 44 } });
