import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Alert from '../Common/Alert';
import Loader from '../Common/Loader';
import AutoSchedule from './AutoSchedule';
import { appointmentService, patientService, userService } from '../../services/api';

function AppointmentCalendar() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  
  const [form, setForm] = useState({
    patient: '',
    medecin: '',
    date_heure: '',
    motif: '',
    statut: 'planifie'
  });

  const canManageAllAppointments = ['medecin', 'secretaire', 'admin'].includes(user?.role);
  const isPatient = user?.role === 'patient';
  const [patientId, setPatientId] = useState(null);

  // Récupérer l'ID du patient connecté
  useEffect(() => {
    const getPatientId = async () => {
      if (isPatient) {
        try {
          // Essayer de trouver le patient par email
          const patientRes = await patientService.getAll();
          const patientsList = patientRes.data.results || patientRes.data || [];
          const currentPatient = patientsList.find(p => 
            p.email?.toLowerCase() === user?.email?.toLowerCase()
          );
          
          if (currentPatient) {
            setPatientId(currentPatient.id);
          } else {
            // Si patient non trouvé, essayer de créer un patient pour cet utilisateur
            console.log('Patient non trouvé, création...');
            const newPatient = await patientService.create({
              first_name: user?.first_name || user?.username,
              last_name: user?.last_name || '',
              email: user?.email,
              phone: user?.phone || '',
              address: user?.address || ''
            });
            setPatientId(newPatient.data.id);
          }
        } catch (err) {
          console.error('Erreur récupération patient ID:', err);
        }
      }
    };
    getPatientId();
  }, [isPatient, user]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [rdvRes, patientRes, doctorRes] = await Promise.all([
        appointmentService.getAll(),
        patientService.getAll(),
        userService.getAll({ role: 'medecin' })
      ]);
      
      let appointmentsData = rdvRes.data.results || rdvRes.data || [];
      
      // Si patient, filtrer uniquement ses rendez-vous
      if (isPatient && patientId) {
        appointmentsData = appointmentsData.filter(apt => apt.patient === patientId);
      }
      
      setAppointments(appointmentsData);
      setPatients(patientRes.data.results || patientRes.data || []);
      setDoctors(doctorRes.data.results || doctorRes.data || []);
    } catch (err) {
      setError('Impossible de charger les données');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [patientId]);

  const resetForm = () => {
    setForm({ patient: '', medecin: '', date_heure: '', motif: '', statut: 'planifie' });
    setEditingAppointment(null);
    setShowForm(false);
  };

  const handleEdit = (appointment) => {
    setEditingAppointment(appointment);
    setForm({
      patient: appointment.patient,
      medecin: appointment.medecin,
      date_heure: appointment.date_heure?.slice(0, 16) || '',
      motif: appointment.motif || '',
      statut: appointment.statut
    });
    setShowForm(true);
  };

  const handleSubmitForStaff = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      if (editingAppointment) {
        await appointmentService.update(editingAppointment.id, form);
        setSuccess('Rendez-vous modifié avec succès !');
      } else {
        await appointmentService.create(form);
        setSuccess('Rendez-vous créé avec succès !');
      }
      resetForm();
      await loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Erreur:', err.response?.data);
      setError(err.response?.data?.detail || 'Opération impossible');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitForPatient = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    if (!patientId) {
        setError('Patient non trouvé. Veuillez contacter le secrétariat.');
        setLoading(false);
        return;
    }
    
    // Vérifier que la date est valide
    if (!form.date_heure || form.date_heure === '') {
        setError('Veuillez sélectionner une date et heure valide.');
        setLoading(false);
        return;
    }
    
    // Convertir la date au bon format ISO
    let selectedDate = new Date(form.date_heure);
    
    // Vérifier si la date est valide
    if (isNaN(selectedDate.getTime())) {
        setError('Format de date invalide. Utilisez le sélecteur de date.');
        setLoading(false);
        return;
    }
    
    // Vérifier que la date est dans le futur (tolérance de 1 minute)
    const now = new Date();
    if (selectedDate <= now) {
        setError('Veuillez sélectionner une date dans le futur.');
        setLoading(false);
        return;
    }
    
    // Formater la date au format ISO attendu par l'API
    const formattedDate = selectedDate.toISOString().slice(0, 19) + 'Z';
    
    console.log('Date originale:', form.date_heure);
    console.log('Date formatée:', formattedDate);
    
    // Construction des données
    const appointmentData = {
        patient: patientId,
        medecin: parseInt(form.medecin),
        date_heure: formattedDate,
        motif: form.motif || '',
        statut: 'planifie'
    };
    
    console.log('Envoi des données:', appointmentData);
    
    try {
        const response = await appointmentService.create(appointmentData);
        console.log('Réponse:', response.data);
        setSuccess(`✅ Rendez-vous demandé pour le ${selectedDate.toLocaleString('fr-FR')}`);
        resetForm();
        await loadData();
        setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
        console.error('Erreur détaillée:', err.response?.data);
        const errorMsg = err.response?.data?.detail || 
                        err.response?.data?.date_heure?.[0] ||
                        'Opération impossible. Vérifiez que la date est valide.';
        setError(errorMsg);
    } finally {
        setLoading(false);
    }
};

  const handleDelete = async (id, patientName) => {
    if (window.confirm(`Supprimer le rendez-vous de ${patientName} ?`)) {
      try {
        await appointmentService.delete(id);
        setSuccess('Rendez-vous supprimé !');
        await loadData();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError('Erreur lors de la suppression');
      }
    }
  };

  const handleConfirm = async (id) => {
    try {
      await appointmentService.confirm(id);
      setSuccess('Rendez-vous confirmé !');
      await loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de la confirmation');
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('Annuler ce rendez-vous ?')) {
      try {
        await appointmentService.cancel(id);
        setSuccess('Rendez-vous annulé !');
        await loadData();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError('Erreur lors de l\'annulation');
      }
    }
  };

  const getStatusBadge = (status) => {
    const badges = { 'planifie': 'bg-primary', 'termine': 'bg-success', 'annule': 'bg-danger' };
    return `badge ${badges[status] || 'bg-secondary'}`;
  };

  const getStatusText = (status) => {
    const texts = { 'planifie': 'Planifié', 'termine': 'Terminé', 'annule': 'Annulé' };
    return texts[status] || status;
  };

  // ==================== VUE PATIENT ====================
  if (isPatient) {
    return (
      <section className="page-section">
        <div className="page-title">
          <div>
            <h1>📅 Mes rendez-vous</h1>
            <p>Consultez et gérez vos rendez-vous</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✖ Fermer' : '+ Demander un rendez-vous'}
          </button>
        </div>

        <Alert type="danger" message={error} />
        <Alert type="success" message={success} />

        {/* Formulaire de demande de rendez-vous pour patient */}
        {showForm && (
          <div className="card shadow mb-4">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">📝 Demander un rendez-vous</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmitForPatient}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Médecin *</label>
                    <select 
                      className="form-select" 
                      value={form.medecin} 
                      onChange={(e) => setForm({ ...form, medecin: e.target.value })} 
                      required
                    >
                      <option value="">-- Sélectionner un médecin --</option>
                      {doctors.map(d => (
                        <option key={d.id} value={d.id}>Dr. {d.nom_complet || d.username}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Date et heure souhaitée *</label>
                    <input 
                      type="datetime-local" 
                      className="form-control" 
                      value={form.date_heure} 
                      onChange={(e) => setForm({ ...form, date_heure: e.target.value })} 
                      required 
                    />
                    <small className="text-muted">Choisissez une date et heure dans le futur</small>
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Motif de la consultation</label>
                  <textarea 
                    className="form-control" 
                    rows="2" 
                    placeholder="Décrivez brièvement le motif de votre consultation..." 
                    value={form.motif} 
                    onChange={(e) => setForm({ ...form, motif: e.target.value })} 
                  />
                </div>
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Envoi en cours...' : '📅 Envoyer la demande'}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={resetForm}>
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Liste des rendez-vous du patient */}
        <div className="card shadow">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">📋 Mes rendez-vous</h5>
          </div>
          <div className="card-body">
            {loading ? (
              <Loader />
            ) : appointments.length === 0 ? (
              <div className="alert alert-info text-center">
                <i className="fas fa-calendar-alt fa-2x mb-2 d-block"></i>
                <p className="mb-0">Vous n'avez aucun rendez-vous programmé.</p>
                <p className="small text-muted mt-1">Cliquez sur "+ Demander un rendez-vous" pour en créer un.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-light">
                    <tr>
                      <th>Date et heure</th>
                      <th>Médecin</th>
                      <th>Motif</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((item) => (
                      <tr key={item.id}>
                        <td><strong>{new Date(item.date_heure).toLocaleString('fr-FR')}</strong></td>
                        <td>{item.medecin_nom || item.medecin}</td>
                        <td>{item.motif || '-'}</td>
                        <td>
                          <span className={getStatusBadge(item.statut)}>
                            {getStatusText(item.statut)}
                          </span>
                        </td>
                        <td>
                          {item.statut === 'planifie' && (
                            <button 
                              className="btn btn-sm btn-outline-danger" 
                              onClick={() => handleCancel(item.id)} 
                              title="Annuler"
                            >
                              ❌ Annuler
                            </button>
                          )}
                          {item.statut === 'annule' && (
                            <small className="text-muted">Annulé</small>
                          )}
                          {item.statut === 'termine' && (
                            <small className="text-success">✓ Réalisé</small>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        
        <div className="alert alert-info mt-3">
          <i className="fas fa-info-circle me-2"></i>
          <small>Pour toute urgence ou modification de rendez-vous, contactez le secrétariat.</small>
        </div>
      </section>
    );
  }

  // ==================== VUE STAFF (Médecins/Secrétaires/Admins) ====================
  return (
    <section className="page-section">
      <div className="page-title">
        <div>
          <h1>📅 Rendez-vous</h1>
          <p>Gérer tous les rendez-vous du cabinet</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✖ Fermer' : '+ Nouveau rendez-vous'}
        </button>
      </div>

      <Alert type="danger" message={error} />
      <Alert type="success" message={success} />

      {showForm && (
        <div className="card shadow mb-4">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">➕ Créer un rendez-vous</h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmitForStaff}>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label">Patient *</label>
                  <select 
                    className="form-select" 
                    value={form.patient} 
                    onChange={(e) => setForm({ ...form, patient: e.target.value })} 
                    required
                  >
                    <option value="">-- Sélectionner --</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.nom_complet || `${p.first_name} ${p.last_name}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Médecin *</label>
                  <select 
                    className="form-select" 
                    value={form.medecin} 
                    onChange={(e) => setForm({ ...form, medecin: e.target.value })} 
                    required
                  >
                    <option value="">-- Sélectionner --</option>
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>Dr. {d.nom_complet || d.username}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Date et heure *</label>
                  <input 
    type="datetime-local" 
    className="form-control" 
    value={form.date_heure} 
    onChange={(e) => {
        const value = e.target.value;
        setForm({ ...form, date_heure: value });
        // Effacer l'erreur quand l'utilisateur modifie la date
        if (error) setError('');
    }} 
    required 
    min={new Date().toISOString().slice(0, 16)}
/>
                </div>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Statut</label>
                  <select 
                    className="form-select" 
                    value={form.statut} 
                    onChange={(e) => setForm({ ...form, statut: e.target.value })}
                  >
                    <option value="planifie">Planifié</option>
                    <option value="termine">Terminé</option>
                    <option value="annule">Annulé</option>
                  </select>
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Motif</label>
                  <textarea 
                    className="form-control" 
                    rows="2" 
                    placeholder="Motif de la consultation..." 
                    value={form.motif} 
                    onChange={(e) => setForm({ ...form, motif: e.target.value })} 
                  />
                </div>
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Envoi...' : '💾 Enregistrer'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="row">
        <div className="col-lg-8">
          <div className="card shadow">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">📋 Tous les rendez-vous</h5>
            </div>
            <div className="card-body">
              {loading ? (
                <Loader />
              ) : appointments.length === 0 ? (
                <p className="text-muted text-center">Aucun rendez-vous</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Patient</th>
                        <th>Médecin</th>
                        <th>Date & heure</th>
                        <th>Motif</th>
                        <th>Statut</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((item) => (
                        <tr key={item.id}>
                          <td><strong>{item.patient_nom || item.patient}</strong></td>
                          <td>{item.medecin_nom || item.medecin}</td>
                          <td>{new Date(item.date_heure).toLocaleString('fr-FR')}</td>
                          <td>{item.motif || '-'}</td>
                          <td>
                            <span className={getStatusBadge(item.statut)}>
                              {getStatusText(item.statut)}
                            </span>
                          </td>
                          <td>
                            <div className="btn-group btn-group-sm">
                              <button 
                                className="btn btn-outline-warning" 
                                onClick={() => handleEdit(item)} 
                                title="Modifier"
                              >
                                ✏️
                              </button>
                              <button 
                                className="btn btn-outline-success" 
                                onClick={() => handleConfirm(item.id)} 
                                disabled={item.statut !== 'planifie'} 
                                title="Confirmer"
                              >
                                ✓
                              </button>
                              <button 
                                className="btn btn-outline-danger" 
                                onClick={() => handleCancel(item.id)} 
                                disabled={item.statut === 'annule'} 
                                title="Annuler"
                              >
                                ✗
                              </button>
                              <button 
                                className="btn btn-outline-secondary" 
                                onClick={() => handleDelete(item.id, item.patient_nom)} 
                                title="Supprimer"
                              >
                                🗑
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <AutoSchedule onScheduled={loadData} />
        </div>
      </div>
    </section>
  );
}

export default AppointmentCalendar;