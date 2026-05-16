import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';

export default function ChatbotScreen() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Bonjour ! Je suis votre assistant Docdially. Comment puis-je vous aider aujourd'hui ?", isUser: false }
  ]);
  const [input, setInput] = useState('');

  const sendMessage = () => {
    if (!input.trim()) return;
    
    const userMsg = { id: Date.now(), text: input, isUser: true };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Simulation réponse
    setTimeout(() => {
      const botMsg = { 
        id: Date.now() + 1, 
        text: "Je transmets votre question à notre équipe médicale. En attendant, n'hésitez pas à consulter vos derniers soins dans l'onglet 'Soins'.", 
        isUser: false 
      };
      setMessages(prev => [...prev, botMsg]);
    }, 1000);
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.header}>
        <Text style={styles.title}>🤖 Assistant Médical</Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 20 }}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.isUser ? styles.userBubble : styles.botBubble]}>
            <Text style={[styles.msgText, item.isUser ? styles.userText : styles.botText]}>
              {item.text}
            </Text>
          </View>
        )}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Posez votre question..."
          value={input}
          onChangeText={setInput}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Text style={styles.sendEmoji}>🚀</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { padding: 25, paddingTop: 60, backgroundColor: '#FFF' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1E293B' },
  bubble: { padding: 15, borderRadius: 20, marginBottom: 10, maxWidth: '80%' },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#3B82F6' },
  botBubble: { alignSelf: 'flex-start', backgroundColor: '#FFF', borderBottomLeftRadius: 0 },
  msgText: { fontSize: 14 },
  userText: { color: '#FFF' },
  botText: { color: '#1E293B' },
  inputContainer: { flexDirection: 'row', padding: 15, backgroundColor: '#FFF', alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#F1F5F9', borderRadius: 25, paddingHorizontal: 20, height: 45 },
  sendBtn: { marginLeft: 10, backgroundColor: '#3B82F6', width: 45, height: 45, borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
  sendEmoji: { fontSize: 20 }
});
