import React, { useState, useEffect, useRef } from 'react';
import { chatbotService } from '../../services/api';

function Chatbot({ ordonnanceId, onClose }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [conseils, setConseils] = useState(null);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        loadAdvice();
    }, [ordonnanceId]);

    const loadAdvice = async () => {
        try {
            const response = await chatbotService.getAdvice(ordonnanceId);
            setConseils(response.data);
            
            // Message d'accueil
            const welcomeMessage = {
                id: Date.now(),
                sender: 'bot',
                text: "👋 Bonjour ! Je suis votre assistant santé.\n\nJe peux vous aider avec :\n• ⏰ Les horaires de prise\n• ⚠️ Les effets secondaires\n• 🚫 Les contre-indications\n• 🍎 L'alimentation\n• 🍷 L'alcool\n\nPosez-moi votre question !",
                timestamp: new Date()
            };
            
            setMessages([welcomeMessage]);
            
            // Ajouter les conseils pour chaque médicament
            if (response.data.medicaments) {
                const medMessages = response.data.medicaments.map(med => ({
                    id: Date.now() + Math.random(),
                    sender: 'bot',
                    text: `💊 **${med.nom}**\n📋 Posologie : ${med.posologie}\n\n📌 Conseils : ${med.conseils.join(' ')}`,
                    timestamp: new Date()
                }));
                setMessages(prev => [...prev, ...medMessages]);
            }
        } catch (err) {
            console.error('Erreur:', err);
            setMessages([{
                id: Date.now(),
                sender: 'bot',
                text: "❌ Désolé, je n'ai pas pu charger les conseils. Veuillez réessayer.",
                timestamp: new Date()
            }]);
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
            const response = await chatbotService.askQuestion(ordonnanceId, input);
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
                text: "❌ Désolé, je n'ai pas pu traiter votre question. Consultez votre médecin en cas de doute.",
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

    const questionsRapides = [
        "⏰ Quand prendre mes médicaments ?",
        "⚠️ Quels sont les effets secondaires ?",
        "🚫 Puis-je boire de l'alcool ?",
        "🍎 Que manger pendant le traitement ?",
        "⏱️ J'ai oublié une dose, que faire ?"
    ];

    return (
        <div className="card shadow-lg" style={{ height: '550px', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                <div>
                    <i className="fas fa-robot fa-lg me-2"></i>
                    <strong>Assistant Santé IA</strong>
                    <small className="d-block mt-1">Conseils basés sur votre ordonnance</small>
                </div>
                <button className="btn-close btn-close-white" onClick={onClose}></button>
            </div>

            {/* Messages */}
            <div className="card-body" style={{ flex: 1, overflowY: 'auto', backgroundColor: '#f8f9fa' }}>
                {messages.map((msg, idx) => (
                    <div key={idx} className={`mb-3 d-flex ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                        <div className={`p-3 rounded-3 ${msg.sender === 'user' ? 'bg-primary text-white' : 'bg-white border'}`} style={{ maxWidth: '80%' }}>
                            <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                            <small className={`d-block mt-1 ${msg.sender === 'user' ? 'text-white-50' : 'text-muted'}`}>
                                {new Date(msg.timestamp).toLocaleTimeString()}
                            </small>
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="d-flex justify-content-start">
                        <div className="bg-white border p-3 rounded-3">
                            <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                            <span>L'assistant réfléchit...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Questions rapides */}
            {messages.length < 5 && (
                <div className="px-3 py-2 bg-light border-top">
                    <small className="text-muted d-block mb-2">💡 Questions fréquentes :</small>
                    <div className="d-flex flex-wrap gap-2">
                        {questionsRapides.map((q, i) => (
                            <button key={i} className="btn btn-sm btn-outline-primary" onClick={() => setInput(q)}>
                                {q}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Input */}
            <div className="card-footer bg-white">
                <div className="input-group">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Posez votre question sur votre traitement..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        disabled={loading}
                    />
                    <button className="btn btn-primary" onClick={sendMessage} disabled={loading}>
                        <i className="fas fa-paper-plane"></i>
                    </button>
                </div>
                <small className="text-muted d-block mt-2 text-center">
                    ⚠️ Informations générales. En cas de doute, consultez votre médecin.
                </small>
            </div>
        </div>
    );
}

export default Chatbot;