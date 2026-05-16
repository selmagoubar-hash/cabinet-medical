import React, { useEffect, useState } from 'react';
import { CreditCard, RefreshCw, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { billingApi } from '../../services/api';
import { INVOICE_STATUS_LABELS } from '../../utils/constants';
import Button from '../UI/Button';
import LoadingSpinner from '../UI/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';

const unwrap = (response) => response.data?.results || response.data || [];

export default function InvoiceList() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);
  const [error, setError] = useState('');

  const isSecretary = user?.role === 'SECRETARY';

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await billingApi.invoices();
      setInvoices(unwrap(response));
    } catch (err) {
      setError(err?.response?.data?.detail || 'Impossible de charger les factures.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const payInvoice = async (invoice) => {
    if (isSecretary) {
      toast.error("Vous n'avez pas la permission d'encaisser des paiements.");
      return;
    }
    setPayingId(invoice.id);
    try {
      await billingApi.pay(invoice.id, { montant_paye: invoice.montant_total });
      toast.success('Paiement enregistré');
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Paiement impossible.');
    } finally {
      setPayingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="doc-page-title">Facturation</h1>
          <p className="mt-2 text-sm text-text-secondary">
            {isSecretary ? 'Consultation des honoraires (Lecture seule)' : 'Gestion des factures et encaissements.'}
          </p>
        </div>
        <Button variant="secondary" onClick={load}><RefreshCw className="h-4 w-4" />Actualiser</Button>
      </div>

      {loading && <LoadingSpinner label="Chargement des factures" />}
      {error && <div className="care-card border-danger/30 bg-danger/5 p-4 text-sm font-semibold text-danger">{error}</div>}

      <div className="care-card overflow-hidden">
        {invoices.map((invoice) => {
          const status = invoice.status || invoice.statut;
          const isPaid = ['paid', 'payee'].includes(status);
          return (
            <div key={invoice.id} className="grid gap-3 border-b border-border p-5 last:border-0 md:grid-cols-[150px_1fr_130px_130px_140px] md:items-center">
              <span className="font-semibold text-text-primary">FAC-{String(invoice.id).padStart(4, '0')}</span>
              <span className="text-text-secondary">{invoice.patient_nom}</span>
              <span className="numeric font-semibold text-text-primary">{invoice.montant_total} DH</span>
              <span className={isPaid ? 'font-semibold text-success' : 'font-semibold text-warning'}>
                {INVOICE_STATUS_LABELS[status] || status}
              </span>
              {!isSecretary ? (
                <Button disabled={isPaid || payingId === invoice.id} onClick={() => payInvoice(invoice)}>
                  <CreditCard className="h-4 w-4" />Payer
                </Button>
              ) : (
                <Button variant="outline" className="opacity-50 cursor-not-allowed">
                  <FileText className="h-4 w-4" />Détails
                </Button>
              )}
            </div>
          );
        })}
        {!loading && invoices.length === 0 && <p className="p-5 text-sm text-text-secondary text-center italic">Aucune facture trouvée.</p>}
      </div>
    </div>
  );
}
