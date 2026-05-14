import React, { useState, useEffect, useRef } from 'react';
import { consultationService } from '../../services/api';

function Chatbot({ ordonnanceId, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conseils, setConseils] = useState(null);
  const messagesEndRef = useRef(null);

  // Charger les conseils initiaux
  useEffect(() => {
    loadConseils();
    loadConversation();
  }, [ordonnanceId]);

  const loadConseils = async () => {
    try {
      const response = await consultationService.getChatbotAdvice(ordonnanceId);
      setConseils(response.data);
      
      // Message d'accueil
      setMessages([{
        id: 1,
        sender: 'bot',
        text: "Bonjour ! Je suis votre assistant santé. Voici quelques conseils importants concernant votre traitement :",
        timestamp: new Date()
      }]);
      
      // Ajouter les conseils médicaments
      response.data.medicaments?.forEach(med => {
        setMessages(prev => [...prev, {
          id: Date.now() + Math.random(),
          sender: 'bot',
          text: `💊 **${med.nom}** : ${med.posologie}\n\nConseils : ${med.conseils.join(' ')}`,
          timestamp: new Date()
        }]);
      });
      
    } catch (err) {
      console.error('Erreur chargement conseils:', err);
    }
  };

  const loadConversation = async () => {
    try {
      const response = await consultationService.getChatbotConversation(ordonnanceId);
      const historique = response.data.map(msg => ({
        id: Date.now() + Math.random(),
        sender: 'user',
        text: msg.question,
        timestamp: new Date(msg.date)
      }));
      setMessages(prev => [...prev, ...historique]);
    } catch (err) {
      console.error('Erreur chargement historique:', err);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: input,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await consultationService.askChatbot(ordonnanceId, input);
      
      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: response.data.reponse,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
      
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'bot',
        text: "Désolé, je n'ai pas pu traiter votre question. Veuillez réessayer ou consulter votre médecin.",
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="card shadow" style={{ height: '600px', display: 'flex', flexDirection: 'column' }}>
      <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
        <div>
          <i className="fas fa-robot me-2"></i>
          <strong>Assistant Santé</strong>
          <small className="d-block">Conseils personnalisés basés sur votre ordonnance</small>
        </div>
        <button className="btn-close btn-close-white" onClick={onClose}></button>
      </div>
      
      <div className="card-body" style={{ flex: 1, overflowY: 'auto' }}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`mb-3 d-flex ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
            <div className={`p-3 rounded ${msg.sender === 'user' ? 'bg-primary text-white' : 'bg-light'}`} style={{ maxWidth: '80%' }}>
              <div dangerouslySetInnerHTML={{ __html: msg.text.replace(/\n/g, '<br/>') }} />
              <small className={`d-block mt-1 ${msg.sender === 'user' ? 'text-white-50' : 'text-muted'}`}>
                {new Date(msg.timestamp).toLocaleTimeString()}
              </small>
            </div>
          </div>
        ))}
        {loading && (
          <div className="d-flex justify-content-start">
            <div className="bg-light p-3 rounded">
              <div className="spinner-border spinner-border-sm text-primary me-2"></div>
              <span>Le chatbot réfléchit...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="card-footer bg-white">
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Posez votre question (ex: quand prendre mes médicaments?)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
          <button className="btn btn-primary" onClick={sendMessage} disabled={loading}>
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
        <small className="text-muted d-block mt-2">
          💡 Questions fréquentes : effets secondaires, interactions, alimentation, alcool...
        </small>
      </div>
    </div>
  );
}

export default Chatbot;