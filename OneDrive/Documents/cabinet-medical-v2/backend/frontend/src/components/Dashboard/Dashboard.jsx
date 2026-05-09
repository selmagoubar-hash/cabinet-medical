import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Alert from '../Common/Alert';
import Loader from '../Common/Loader';
import StatisticsCharts from './StatisticsCharts';
import { dashboardService } from '../../services/api';

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const isPatient = user?.role === 'patient';
  const isStaff = ['medecin', 'admin', 'secretaire'].includes(user?.role);

  useEffect(() => {
    if (isStaff) {
      const loadStats = async () => {
        setLoading(true);
        try {
          const response = await dashboardService.getStats();
          setStats(response.data);
        } catch (err) {
          console.error('Erreur chargement stats:', err);
          setError('Impossible de charger les statistiques.');
        } finally {
          setLoading(false);
        }
      };
      loadStats();
    } else {
      setLoading(false);
    }
  }, [isStaff]);

  // Dashboard PATIENT : informations personnelles uniquement
  if (isPatient) {
    return (
      <div className="page-section">
        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="card shadow text-center">
              <div className="card-body p-5">
                <i className="fas fa-user-circle fa-5x text-primary mb-4"></i>
                <h3 className="mb-3">Bienvenue, {user?.first_name || user?.username} !</h3>
                <p className="text-muted mb-4">Espace patient - Cabinet Médical</p>
                <hr />
                <div className="text-start mt-4">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <strong><i className="fas fa-envelope me-2"></i>Email :</strong>
                      <p className="mb-0 text-muted">{user?.email || 'Non renseigné'}</p>
                    </div>
                    <div className="col-md-6 mb-3">
                      <strong><i className="fas fa-phone me-2"></i>Téléphone :</strong>
                      <p className="mb-0 text-muted">{user?.phone || 'Non renseigné'}</p>
                    </div>
                    <div className="col-12 mb-3">
                      <strong><i className="fas fa-map-marker-alt me-2"></i>Adresse :</strong>
                      <p className="mb-0 text-muted">{user?.address || 'Non renseignée'}</p>
                    </div>
                  </div>
                </div>
                <hr />
                <p className="small text-muted mt-3">
                  <i className="fas fa-info-circle me-1"></i>
                  Pour toute question médicale ou prise de rendez-vous, veuillez contacter votre médecin traitant ou le secrétariat.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard pour STAFF (médecins, admin, secrétaires)
  if (loading) {
    return <div className="page-center"><Loader /></div>;
  }

  if (error) {
    return (
      <div className="page-section">
        <Alert type="danger" message={error} />
        <div className="text-center mt-4">
          <button className="btn btn-primary" onClick={() => window.location.reload()}>Réessayer</button>
        </div>
      </div>
    );
  }

  const cards = [
    { title: '👥 Patients', value: stats?.nombre_patients || 0, color: 'primary' },
    { title: '🩺 Consultations', value: stats?.nombre_consultations || 0, color: 'success' },
    { title: '💰 Chiffre d\'affaires', value: `${(stats?.revenus_totaux || 0).toLocaleString()} FCFA`, color: 'warning' },
    { title: '📅 RDV aujourd\'hui', value: stats?.rendezvous_aujourdhui || 0, color: 'info' },
  ];

  return (
    <div className="page-section">
      <div className="page-title mb-4">
        <h1>🏥 Tableau de bord du cabinet</h1>
        <p className="text-muted">Bienvenue Dr. {user?.last_name || user?.username} !</p>
      </div>

      <div className="row g-3 mb-4">
        {cards.map((card, idx) => (
          <div className="col-12 col-sm-6 col-xl-3" key={idx}>
            <div className={`card text-white bg-${card.color} shadow h-100`}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-white-50 mb-1">{card.title}</h6>
                    <h2 className="mb-0">{card.value}</h2>
                  </div>
                  <i className="fas fa-chart-line fa-3x opacity-50"></i>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card shadow">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">📅 Rendez-vous du jour</h5>
            </div>
            <div className="card-body">
              {stats?.liste_rdv_aujourdhui?.length === 0 ? (
                <p className="text-muted text-center mb-0">Aucun rendez-vous pour aujourd'hui</p>
              ) : (
                <div className="list-group">
                  {stats?.liste_rdv_aujourdhui?.slice(0, 5).map((rdv) => (
                    <div key={rdv.id} className="list-group-item">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <strong>{rdv.patient}</strong>
                          <br />
                          <small className="text-muted">🕐 {rdv.heure}</small>
                        </div>
                        <span className="badge bg-secondary">{rdv.medecin}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-6 mb-4">
          <div className="card shadow">
            <div className="card-header bg-success text-white">
              <h5 className="mb-0">🩺 Dernières consultations</h5>
            </div>
            <div className="card-body">
              {stats?.dernieres_consultations?.length === 0 ? (
                <p className="text-muted text-center mb-0">Aucune consultation enregistrée</p>
              ) : (
                <div className="list-group">
                  {stats?.dernieres_consultations?.slice(0, 5).map((consult) => (
                    <div key={consult.id} className="list-group-item">
                      <div className="d-flex justify-content-between">
                        <strong>{consult.patient}</strong>
                        <small className="text-muted">{consult.date}</small>
                      </div>
                      <small className="text-muted d-block mt-1">{consult.diagnostic}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <StatisticsCharts />
    </div>
  );
}

export default Dashboard;