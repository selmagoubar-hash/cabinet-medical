import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { consultationService } from '../../services/api';
import Chatbot from '../Chatbot/Chatbot';

function OrdonnanceDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [ordonnance, setOrdonnance] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showChatbot, setShowChatbot] = useState(false);

    useEffect(() => {
        loadOrdonnance();
    }, [id]);

    const loadOrdonnance = async () => {
        try {
            const response = await consultationService.getOrdonnance(id);
            setOrdonnance(response.data);
        } catch (err) {
            setError('Impossible de charger l\'ordonnance');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border"></div></div>;
    if (error) return <div className="alert alert-danger">{error}</div>;
    if (!ordonnance) return <div className="alert alert-warning">Ordonnance non trouvée</div>;

    return (
        <div className="container py-4">
            {/* Bouton Chatbot */}
            <div className="d-flex justify-content-end mb-3">
                <button 
                    className={`btn ${showChatbot ? 'btn-secondary' : 'btn-info'} btn-lg`}
                    onClick={() => setShowChatbot(!showChatbot)}
                >
                    <i className={`fas ${showChatbot ? 'fa-times' : 'fa-robot'} me-2`}></i>
                    {showChatbot ? 'Fermer l\'assistant' : '🤖 Conseils santé IA'}
                </button>
            </div>

            {/* Chatbot */}
            {showChatbot && (
                <div className="mb-4">
                    <Chatbot ordonnanceId={ordonnance.id} onClose={() => setShowChatbot(false)} />
                </div>
            )}

            {/* Ordonnance */}
            <div className="card shadow">
                <div className="card-header bg-primary text-white">
                    <h4 className="mb-0"><i className="fas fa-prescription-bottle me-2"></i>Ordonnance médicale</h4>
                    <small>Émise le {new Date(ordonnance.date).toLocaleDateString('fr-FR')}</small>
                </div>
                <div className="card-body">
                    <div className="row mb-4">
                        <div className="col-md-6">
                            <h6>Patient</h6>
                            <p>{ordonnance.consultation?.patient_nom}</p>
                        </div>
                        <div className="col-md-6">
                            <h6>Médecin</h6>
                            <p>Dr. {ordonnance.consultation?.medecin_nom}</p>
                        </div>
                    </div>
                    
                    <h5>Médicaments prescrits</h5>
                    <table className="table table-bordered">
                        <thead className="table-light">
                            <tr><th>Médicament</th><th>Posologie</th><th>Durée</th><th>Quantité</th></tr>
                        </thead>
                        <tbody>
                            {ordonnance.lignes?.map((ligne, idx) => (
                                <tr key={idx}>
                                    <td><strong>{ligne.medicament_nom}</strong></td>
                                    <td>{ligne.posologie}</td>
                                    <td>{ligne.duree || '-'}</td>
                                    <td>{ligne.quantite}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    
                    {ordonnance.recommandations && (
                        <>
                            <hr />
                            <h5>Recommandations</h5>
                            <p>{ordonnance.recommandations}</p>
                        </>
                    )}
                    
                    {ordonnance.duree_traitement && (
                        <>
                            <hr />
                            <h5>Durée du traitement</h5>
                            <p className="text-warning fw-bold">{ordonnance.duree_traitement}</p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default OrdonnanceDetail;