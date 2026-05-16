import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const FAQS = [
  {
    question: 'Quand dois-je prendre mon traitement ?',
    answer: 'Respectez les horaires indiqués dans votre ordonnance. En cas d’oubli ou de doute, contactez votre médecin avant de modifier la prise.',
  },
  {
    question: 'Quels sont les effets secondaires ?',
    answer: 'Les effets secondaires varient selon le médicament. Consultez votre ordonnance et demandez conseil au cabinet si un symptôme inhabituel apparaît.',
  },
  {
    question: 'Quand revoir mon médecin ?',
    answer: 'Reprenez rendez-vous selon la date de contrôle indiquée ou plus tôt si vos symptômes s’aggravent.',
  },
];

export default function AssistantScreen() {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      from: 'bot',
      text: 'Bonjour, je suis l’assistant médical Docdially. Je peux répondre aux questions fréquentes et vous orienter.',
    },
  ]);
  const [input, setInput] = useState('');

  const answers = useMemo(() => {
    return FAQS.reduce((acc, item) => ({ ...acc, [item.question]: item.answer }), {});
  }, []);

  const askQuestion = (question) => {
    const answer = answers[question] || 'Merci pour votre question. Pour une réponse personnalisée, contactez votre médecin ou le cabinet.';
    setMessages((current) => [
      ...current,
      { id: `${Date.now()}-user`, from: 'user', text: question },
      { id: `${Date.now()}-bot`, from: 'bot', text: answer },
    ]);
  };

  const sendMessage = () => {
    const question = input.trim();
    if (!question) return;
    setInput('');
    askQuestion(question);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <View style={styles.header}>
        <Text style={styles.title}>💬 Assistant médical</Text>
        <Text style={styles.subtitle}>Réponses rapides et conseils généraux</Text>
      </View>

      <ScrollView style={styles.chat} contentContainerStyle={styles.chatContent}>
        <View style={styles.faqBox}>
          <Text style={styles.faqTitle}>Questions fréquentes</Text>
          {FAQS.map((item) => (
            <TouchableOpacity key={item.question} style={styles.faqButton} onPress={() => askQuestion(item.question)}>
              <Text style={styles.faqText}>{item.question}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {messages.map((message) => (
          <View
            key={message.id}
            style={[styles.messageBubble, message.from === 'user' ? styles.userBubble : styles.botBubble]}
          >
            <Text style={[styles.messageText, message.from === 'user' ? styles.userText : styles.botText]}>
              {message.text}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Écrivez votre question..."
          placeholderTextColor="#90A4AE"
          value={input}
          onChangeText={setInput}
        />
        <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
          <Text style={styles.sendText}>➤</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.floatingChatButton}>
        <Text style={styles.floatingChatIcon}>💬</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const shadow = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 5,
  elevation: 3,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#fff', paddingHorizontal: 16, paddingTop: 52, paddingBottom: 16 },
  title: { color: '#111827', fontSize: 26, fontWeight: '900' },
  subtitle: { color: '#607D8B', fontSize: 15, marginTop: 6 },
  chat: { flex: 1 },
  chatContent: { padding: 16, paddingBottom: 24 },
  faqBox: { ...shadow, backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 16 },
  faqTitle: { color: '#111827', fontSize: 17, fontWeight: '900', marginBottom: 12 },
  faqButton: { backgroundColor: '#E3F2FD', borderRadius: 10, padding: 12, marginBottom: 8 },
  faqText: { color: '#1976D2', fontWeight: '800' },
  messageBubble: { borderRadius: 16, marginBottom: 10, maxWidth: '84%', padding: 13 },
  botBubble: { alignSelf: 'flex-start', backgroundColor: '#fff' },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#2196F3' },
  messageText: { fontSize: 14, lineHeight: 20 },
  botText: { color: '#263238' },
  userText: { color: '#fff' },
  inputBar: { alignItems: 'center', backgroundColor: '#fff', flexDirection: 'row', padding: 12 },
  input: { flex: 1, backgroundColor: '#F1F5F9', borderRadius: 999, color: '#111827', height: 46, paddingHorizontal: 16 },
  sendButton: { alignItems: 'center', backgroundColor: '#4CAF50', borderRadius: 23, height: 46, justifyContent: 'center', marginLeft: 10, width: 46 },
  sendText: { color: '#fff', fontSize: 20, fontWeight: '900' },
  floatingChatButton: { ...shadow, alignItems: 'center', backgroundColor: '#2196F3', borderRadius: 28, bottom: 78, height: 56, justifyContent: 'center', position: 'absolute', right: 18, width: 56 },
  floatingChatIcon: { fontSize: 24 },
});
