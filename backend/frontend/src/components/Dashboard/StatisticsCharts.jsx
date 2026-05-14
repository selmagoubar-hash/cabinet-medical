import React, { useEffect, useState } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import Alert from '../Common/Alert';
import Loader from '../Common/Loader';
import { dashboardService } from '../../services/api';

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
);

function StatisticsCharts() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Remplacer getAdvancedStats() par getStats()
    dashboardService.getStats()
      .then((response) => {
        console.log('Stats reçues pour graphiques:', response.data);
        setStats(response.data);
      })
      .catch((err) => {
        console.error('Erreur chargement graphiques:', err);
        setError('Impossible de charger les graphiques.');
      });
  }, []);

  if (error) return <Alert type="danger" message={error} />;
  if (!stats) return <div className="content-panel"><Loader /></div>;

  // Données par défaut si les propriétés n'existent pas
  const consultationsByDay = stats.consultations_by_day || [];
  const revenuesByMonth = stats.revenues_by_month || [];
  const rdvByStatus = stats.rdv_by_status || [];
  const topDiagnostics = stats.top_diagnostics || [];

  const consultationsData = {
    labels: consultationsByDay.map((item) => item.date),
    datasets: [{
      label: 'Consultations',
      data: consultationsByDay.map((item) => item.total),
      backgroundColor: '#4f83cc',
    }],
  };

  const revenuesData = {
    labels: revenuesByMonth.map((item) => item.month),
    datasets: [{
      label: 'Revenus MAD',
      data: revenuesByMonth.map((item) => item.total),
      borderColor: '#2f9e73',
      backgroundColor: 'rgba(47, 158, 115, 0.16)',
      tension: 0.35,
    }],
  };

  const appointmentsData = {
    labels: rdvByStatus.map((item) => item.status),
    datasets: [{
      data: rdvByStatus.map((item) => item.total),
      backgroundColor: ['#4f83cc', '#d66a61', '#d9a441'],
    }],
  };

  return (
    <div className="row g-3 mt-1">
      <div className="col-xl-6">
        <div className="content-panel chart-panel">
          <h2>Consultations par jour</h2>
          {consultationsByDay.length > 0 ? (
            <Bar data={consultationsData} />
          ) : (
            <p className="text-muted text-center">Aucune donnée disponible</p>
          )}
        </div>
      </div>
      <div className="col-xl-6">
        <div className="content-panel chart-panel">
          <h2>Revenus par mois</h2>
          {revenuesByMonth.length > 0 ? (
            <Line data={revenuesData} />
          ) : (
            <p className="text-muted text-center">Aucune donnée disponible</p>
          )}
        </div>
      </div>
      <div className="col-xl-5">
        <div className="content-panel chart-panel">
          <h2>Rendez-vous par statut</h2>
          {rdvByStatus.length > 0 ? (
            <Pie data={appointmentsData} />
          ) : (
            <p className="text-muted text-center">Aucune donnée disponible</p>
          )}
        </div>
      </div>
      <div className="col-xl-7">
        <div className="content-panel">
          <h2>Top diagnostics</h2>
          {topDiagnostics.length > 0 ? (
            topDiagnostics.map((item, index) => (
              <div className="compact-row" key={index}>
                <strong>{item.diagnostic}</strong>
                <span>{item.total}</span>
              </div>
            ))
          ) : (
            <p className="text-muted text-center">Aucun diagnostic enregistré</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default StatisticsCharts;