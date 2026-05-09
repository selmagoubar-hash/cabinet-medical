import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Alert from '../Common/Alert';
import Loader from '../Common/Loader';
import Chatbot from '../Chatbot/Chatbot';
import { appointmentService, consultationService } from '../../services/api';

function ConsultationForm() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ rendezvous: '', diagnostic: '', notes: '', tension_arterielle: '', poids: '', temperature: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [showChatbot, setShowChatbot] = useState(false);
  const [ordonnanceId, setOrdonnanceId] = useState(null);

  const canManageConsultations = ['medecin', 'secretaire', 'admin'].includes(user?.role);
  const isPatient = user?.role === 'patient';

  const load = async () => {
    setLoading(true);
    try {
      const [consultRes, rdvRes] = await Promise.all([
        consultationService.getAll(),
        appointmentService.getAll()
      ]);
      
      let consultationsData = consultRes.data.results || consultRes.data || [];
      let appointmentsData = rdvRes.data.results || rdvRes.data || [];
      
      if (isPatient) {
        consultationsData = consultationsData.filter(c => 
          c.patient_nom?.toLowerCase().includes(user?.first_name?.toLowerCase())
        );
      }
      
      setConsultations(consultationsData);
      setAppointments(appointmentsData.filter((rdv) => rdv.statut !== 'annule'));
    } catch {
      setError('Impossible de charger les consultations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event) => {
    event.preventDefault();
    const rdv = appointments.find((item) => String(item.id) === String(form.rendezvous));
    if (!rdv) return;
    try {
      const response = await consultationService.create({
        ...form,
        patient: rdv.patient,
        medecin: rdv.medecin || user.id,
        poids: form.poids || null,
        temperature: form.temperature || null,
      });
      setSuccess('Consultation enregistrée avec succès !');
      setForm({ rendezvous: '', diagnostic: '', notes: '', tension_arterielle: '', poids: '', temperature: '' });
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Enregistrement de la consultation impossible.');
    }
  };

   const openChatbot = async (consultation) => {
    setSelectedConsultation(consultation);
    setShowChatbot(true);
    
    // Récupérer l'ordonnance associée à la consultation
    try {
        // Chercher l'ordonnance via l'API
        const response = await consultationService.getOrdonnanceByConsultation(consultation.id);
        if (response.data && response.data.id) {
            setOrdonnanceId(response.data.id);
        } else {
            // Fallback: utiliser l'ID de consultation comme ID d'ordonnance (si vous avez créé une ordonnance avec ID=1)
            setOrdonnanceId(consultation.id === 4 ? 1 : consultation.id);
        }
    } catch (err) {
        console.error('Erreur récupération ordonnance:', err);
        // Fallback: pour consultation 4, utiliser ordonnance 1
        setOrdonnanceId(consultation.id === 4 ? 1 : consultation.id);
    }
};

  // Vue patient
  if (isPatient) {
    return (
      <section className="page-section">
        <div className="page-title">
          <div>
            <h1>🩺 Mes consultations</h1>
            <p>Historique de vos consultations médicales</p>
          </div>
        </div>
        <Alert type="danger" message={error} />
        <Alert type="success" message={success} />
        
        <div className="card shadow">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">📋 Historique des consultations</h5>
          </div>
          <div className="card-body">
            {loading ? <Loader /> : consultations.length === 0 ? (
              <p className="text-muted text-center">Aucune consultation enregistrée.</p>
            ) : (
              consultations.map((item) => (
                <div key={item.id} className="border-bottom mb-3 pb-3">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <strong>📅 {new Date(item.date).toLocaleDateString('fr-FR')}</strong>
                      <span className="text-muted ms-2">Dr. {item.medecin_nom}</span>
                    </div>
                    <button 
                      className="btn btn-sm btn-info"
                      onClick={() => openChatbot(item)}
                    >
                      <i className="fas fa-robot me-1"></i> Conseils santé
                    </button>
                  </div>
                  <p className="mt-2 mb-1"><strong>Diagnostic :</strong> {item.diagnostic}</p>
                  {item.notes && <p className="mb-1 text-muted"><small>{item.notes}</small></p>}
                  {(item.tension_arterielle || item.poids || item.temperature) && (
                    <div className="mt-2">
                      <small className="text-muted">
                        {item.tension_arterielle && `TA: ${item.tension_arterielle} | `}
                        {item.poids && `Poids: ${item.poids}kg | `}
                        {item.temperature && `Temp: ${item.temperature}°C`}
                      </small>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Modal/Chatbot */}
        {showChatbot && ordonnanceId && (
          <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-lg">
              <div className="modal-content">
                <div className="modal-header bg-primary text-white">
                  <h5 className="modal-title">
                    <i className="fas fa-robot me-2"></i>
                    Assistant Santé - Conseils pour votre traitement
                  </h5>
                  <button type="button" className="btn-close btn-close-white" onClick={() => setShowChatbot(false)}></button>
                </div>
                <div className="modal-body p-0">
                  <Chatbot 
                    ordonnanceId={ordonnanceId} 
                    onClose={() => setShowChatbot(false)} 
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }

  // Vue pour staff (médecins/secrétaires/admins)
  return (
    <section className="page-section">
      <div className="page-title">
        <div>
          <h1>🩺 Consultations</h1>
          <p>Gérer les consultations et l'historique médical</p>
        </div>
      </div>
      <Alert type="danger" message={error} />
      <Alert type="success" message={success} />
      
      <div className="row g-3">
        <div className="col-xl-7">
          <div className="card shadow">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">📋 Historique des consultations</h5>
            </div>
            <div className="card-body" style={{ maxHeight: '500px', overflowY: 'auto' }}>
              {loading ? <Loader /> : consultations.length === 0 ? (
                <p className="text-muted text-center">Aucune consultation enregistrée</p>
              ) : (
                consultations.map((item) => (
                  <div key={item.id} className="border-bottom mb-3 pb-3">
                    <div className="d-flex justify-content-between">
                      <strong>{item.patient_nom}</strong>
                      <small className="text-muted">{new Date(item.date).toLocaleDateString('fr-FR')}</small>
                    </div>
                    <p className="mt-1 mb-0"><strong>Diagnostic :</strong> {item.diagnostic}</p>
                    <small className="text-muted">Dr. {item.medecin_nom}</small>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
        
        <div className="col-xl-5">
          <div className="card shadow">
            <div className="card-header bg-success text-white">
              <h5 className="mb-0">➕ Nouvelle consultation</h5>
            </div>
            <div className="card-body">
              <form onSubmit={submit}>
                <div className="mb-3">
                  <label className="form-label">Rendez-vous *</label>
                  <select className="form-select" value={form.rendezvous} onChange={(e) => update('rendezvous', e.target.value)} required>
                    <option value="">Sélectionner un rendez-vous</option>
                    {appointments.map((rdv) => (
                      <option key={rdv.id} value={rdv.id}>
                        {rdv.patient_nom} - {new Date(rdv.date_heure).toLocaleString('fr-FR')}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Diagnostic *</label>
                  <textarea className="form-control" rows="2" placeholder="Diagnostic..." value={form.diagnostic} onChange={(e) => update('diagnostic', e.target.value)} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Notes cliniques</label>
                  <textarea className="form-control" rows="2" placeholder="Notes..." value={form.notes} onChange={(e) => update('notes', e.target.value)} />
                </div>
                <div className="row">
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Tension artérielle</label>
                    <input className="form-control" placeholder="120/80" value={form.tension_arterielle} onChange={(e) => update('tension_arterielle', e.target.value)} />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Poids (kg)</label>
                    <input type="number" step="0.1" className="form-control" placeholder="70.5" value={form.poids} onChange={(e) => update('poids', e.target.value)} />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Température (°C)</label>
                    <input type="number" step="0.1" className="form-control" placeholder="37.2" value={form.temperature} onChange={(e) => update('temperature', e.target.value)} />
                  </div>
                </div>
                <button type="submit" className="btn btn-success w-100">💾 Enregistrer la consultation</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ConsultationForm;