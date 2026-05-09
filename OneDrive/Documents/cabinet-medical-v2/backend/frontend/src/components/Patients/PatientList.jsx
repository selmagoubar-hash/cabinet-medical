import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Alert from '../Common/Alert';
import Loader from '../Common/Loader';
import PatientForm from './PatientForm';
import { patientService } from '../../services/api';

function PatientList() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const pageSize = 8;

  const canViewPatients = ['medecin', 'secretaire', 'admin'].includes(user?.role);
  const canAddPatient = ['medecin', 'secretaire', 'admin'].includes(user?.role);

  useEffect(() => {
    if (canViewPatients) {
      loadPatients();
    } else {
      setLoading(false);
    }
  }, [canViewPatients]);

  const loadPatients = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await patientService.getAll();
      const patientList = response.data.results || response.data || [];
      setPatients(patientList);
    } catch (err) {
      console.error('Erreur chargement patients:', err);
      setError('Impossible de charger les patients');
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    if (!search) return patients;
    const term = search.toLowerCase();
    return patients.filter((p) => 
      `${p.first_name} ${p.last_name}`.toLowerCase().includes(term) ||
      p.email?.toLowerCase().includes(term) ||
      p.phone?.includes(term)
    );
  }, [patients, search]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  const createPatient = async (data) => {
    try {
      await patientService.create(data);
      setSuccess(`Patient ${data.first_name} ${data.last_name} créé avec succès !`);
      setShowForm(false);
      await loadPatients();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      if (err.response?.data) {
        const messages = Object.values(err.response.data).flat();
        setError(messages.join(', '));
      } else {
        setError('Erreur lors de la création du patient');
      }
    }
  };

  const deletePatient = async (id, name) => {
    if (window.confirm(`Supprimer ${name} ?`)) {
      try {
        await patientService.delete(id);
        setSuccess(`Patient ${name} supprimé`);
        await loadPatients();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError('Erreur lors de la suppression');
      }
    }
  };

  // Accès refusé pour les patients
  if (!canViewPatients) {
    return (
      <div className="page-section">
        <div className="alert alert-warning text-center py-5">
          <i className="fas fa-lock fa-3x mb-3 d-block text-warning"></i>
          <h4>Accès restreint</h4>
          <p>En tant que patient, vous n'avez pas accès à la liste des autres patients.</p>
          <p className="mb-0">Vous pouvez uniquement consulter vos propres informations via votre profil.</p>
        </div>
      </div>
    );
  }

  return (
    <section className="page-section">
      <div className="page-title">
        <div>
          <h1>👥 Patients</h1>
          <p>Gérer les dossiers patients du cabinet</p>
        </div>
        <div className="d-flex gap-2">
          <input 
            className="form-control" 
            style={{ width: '250px' }}
            placeholder="🔍 Rechercher..." 
            value={search} 
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} 
          />
          {canAddPatient && (
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? '✖ Fermer' : '+ Nouveau patient'}
            </button>
          )}
        </div>
      </div>
      
      <Alert type="danger" message={error} />
      <Alert type="success" message={success} />
      
      {showForm && canAddPatient && (
        <div className="row mb-4">
          <div className="col-12">
            <PatientForm onSubmit={createPatient} loading={loading} onCancel={() => setShowForm(false)} />
          </div>
        </div>
      )}
      
      <div className="content-panel">
        {loading ? (
          <div className="text-center py-5"><Loader /></div>
        ) : patients.length === 0 ? (
          <div className="alert alert-info text-center">
            📋 Aucun patient. Cliquez sur "+ Nouveau patient" pour en créer un.
          </div>
        ) : filtered.length === 0 ? (
          <div className="alert alert-warning text-center">
            🔍 Aucun patient trouvé pour "{search}"
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Patient</th>
                    <th>Email</th>
                    <th>Téléphone</th>
                    <th>Adresse</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((patient) => (
                    <tr key={patient.id}>
                      <td>
                        <strong>{patient.first_name} {patient.last_name}</strong>
                        {patient.date_of_birth && (
                          <><br /><small className="text-muted">📅 Né(e) le: {new Date(patient.date_of_birth).toLocaleDateString('fr-FR')}</small></>
                        )}
                      </td>
                      <td>{patient.email || '-'}</td>
                      <td>{patient.phone || '-'}</td>
                      <td>{patient.address || '-'}</td>
                      <td>
                        <button 
                          className="btn btn-sm btn-outline-danger" 
                          onClick={() => deletePatient(patient.id, `${patient.first_name} ${patient.last_name}`)}
                        >
                          🗑 Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="text-muted small mt-3">
              Total: {filtered.length} patient(s)
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default PatientList;