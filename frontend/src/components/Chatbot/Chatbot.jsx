import React, { useEffect, useRef, useState } from 'react';
import { Mic, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { chatbotApi } from '../../services/api';
import Button from '../UI/Button';

export default function Chatbot({ ordonnanceId }) {
  const [messages, setMessages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('medical_chatbot_history') || '[]');
    } catch {
      return [];
    }
  });
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('medical_chatbot_history', JSON.stringify(messages.slice(-30)));
  }, [messages]);

  const ask = async (event) => {
    event?.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;
    setLoading(true);
    setQuestion('');
    setMessages((current) => [...current, { role: 'user', content: trimmed }]);
    try {
      const response = await chatbotApi.ask({ question: trimmed, ordonnance_id: ordonnanceId });
      setMessages((current) => [...current, { role: 'assistant', content: response.data.answer || response.data.reponse }]);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Le chatbot est indisponible.');
    } finally {
      setLoading(false);
    }
  };

  const startVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Reconnaissance vocale non supportée par ce navigateur.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'fr-FR';
    recognition.interimResults = false;
    recognition.onresult = (event) => setQuestion(event.results[0][0].transcript);
    recognition.onerror = () => toast.error('Reconnaissance vocale interrompue.');
    recognition.start();
    recognitionRef.current = recognition;
  };

  return (
    <section className="care-card flex h-[540px] flex-col">
      <header className="border-b border-border p-4">
        <h2 className="text-lg font-semibold text-text-primary">Assistant médical</h2>
        <p className="mt-1 text-sm text-text-secondary">Français, arabe et darija. Conseils indicatifs, pas un diagnostic.</p>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <div key={`${message.role}-${index}`} className={`max-w-[85%] rounded-md px-4 py-3 text-sm ${
            message.role === 'user' ? 'ml-auto bg-primary text-white' : 'bg-background text-text-primary'
          }`}>
            {message.content}
          </div>
        ))}
        {loading && <p className="text-sm text-text-secondary">Réponse en cours...</p>}
      </div>
      <form onSubmit={ask} className="flex gap-2 border-t border-border p-4">
        <input className="care-input" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Décrivez vos symptômes ou posez une question..." />
        <Button variant="secondary" onClick={startVoice} aria-label="Dicter"><Mic className="h-4 w-4" /></Button>
        <Button type="submit" disabled={loading}><Send className="h-4 w-4" /></Button>
      </form>
    </section>
  );
}
