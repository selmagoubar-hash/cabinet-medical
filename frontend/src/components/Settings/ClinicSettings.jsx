import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Save } from 'lucide-react';
import Button from '../UI/Button';
import FormInput from '../UI/FormInput';
import FormSelect from '../UI/FormSelect';
import { getAuditLog, logAction } from '../../utils/audit';

const SETTINGS_KEY = 'clinic_settings';

export default function ClinicSettings() {
  const [settings, setSettings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
    } catch {
      return {};
    }
  });

  const updateSetting = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const saveSettings = () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    logAction('CLINIC_SETTINGS_UPDATE', { keys: Object.keys(settings) });
    toast.success('Paramètres du cabinet enregistrés');
  };

  const exportAudit = () => {
    logAction('EXPORT_DATA', { scope: 'audit_log' });
    const blob = new Blob([JSON.stringify(getAuditLog(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'audit-log.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="doc-page-title">Configuration</h1>
        <p className="mt-2 text-sm text-text-secondary">Paramètres de la clinique, tarifs, disponibilités et sécurité.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="care-card grid gap-4 p-5">
          <h2 className="text-lg font-semibold text-text-primary">Clinique</h2>
          <FormInput label="Nom" value={settings.name || 'Cabinet Médical Docdially'} onChange={(event) => updateSetting('name', event.target.value)} />
          <FormInput label="Adresse" value={settings.address || 'Casablanca, Maroc'} onChange={(event) => updateSetting('address', event.target.value)} />
          <FormInput label="Téléphone" value={settings.phone || '0522441188'} onChange={(event) => updateSetting('phone', event.target.value)} />
          <Button onClick={saveSettings}><Save className="h-4 w-4" />Enregistrer</Button>
        </section>
        <section className="care-card grid gap-4 p-5">
          <h2 className="text-lg font-semibold text-text-primary">Sécurité</h2>
          <FormSelect label="Timeout de session" value={settings.timeout || '15'} onChange={(event) => updateSetting('timeout', event.target.value)}>
            <option value="10">10 minutes</option>
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
          </FormSelect>
          <FormSelect label="Authentification renforcée" value={settings.twoFactor || 'optional'} onChange={(event) => updateSetting('twoFactor', event.target.value)}>
            <option value="optional">2FA optionnel</option>
            <option value="required">Obligatoire pour les administrateurs</option>
            <option value="all">Obligatoire pour tous</option>
          </FormSelect>
          <Button variant="outline" onClick={exportAudit}><Download className="h-4 w-4" />Exporter les logs d'audit</Button>
        </section>
      </div>
    </div>
  );
}
