import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, FileText } from 'lucide-react';
import { consultationApi } from '../../services/api';
import Button from '../UI/Button';
import LoadingSpinner from '../UI/LoadingSpinner';

const unwrap = (response) => response.data?.results || response.data || [];

export default function ConsultationList() {
  const [consultations, setConsultations] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await consultationApi.list({ page });
        setConsultations(unwrap(response));
      } catch (err) {
        setError(err?.response?.data?.detail || 'Impossible de charger les consultations.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [page]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="doc-page-title">Consultations</h1>
          <p className="mt-2 text-sm text-text-secondary">Liste filtrée par rôle avec accès aux ordonnances.</p>
        </div>
        <Link to="/consultations/new" className="care-button-primary"><FilePlus2 className="h-4 w-4" />Nouvelle consultation</Link>
      </div>

      {loading && <LoadingSpinner label="Chargement des consultations" />}
      {error && <div className="care-card border-danger/30 bg-danger/5 p-4 text-sm font-semibold text-danger">{error}</div>}

      <div className="care-card overflow-hidden">
        {consultations.map((consultation) => (
          <div key={consultation.id} className="grid gap-3 border-b border-border p-5 last:border-0 md:grid-cols-[1fr_1fr_160px_160px]">
            <span className="font-semibold text-text-primary">{consultation.patient_nom}</span>
            <span className="text-text-secondary">{consultation.medecin_nom}</span>
            <span className="text-text-secondary">{new Date(consultation.date).toLocaleDateString('fr-FR')}</span>
            {consultation.ordonnance ? (
              <Link to={`/consultations/${consultation.id}/ordonnance`} className="inline-flex items-center gap-2 font-semibold text-primary">
                <FileText className="h-4 w-4" />Ordonnance
              </Link>
            ) : (
              <span className="text-sm text-text-secondary">Sans ordonnance</span>
            )}
          </div>
        ))}
        {!loading && consultations.length === 0 && <p className="p-5 text-sm text-text-secondary">Aucune consultation.</p>}
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Précédent</Button>
        <Button variant="secondary" onClick={() => setPage((value) => value + 1)}>Suivant</Button>
      </div>
    </div>
  );
}
