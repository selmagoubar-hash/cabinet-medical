export const formatDate = (value, withTime = false) => {
  if (!value) return '-';
  const date = new Date(value);
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    ...(withTime ? { timeStyle: 'short' } : {}),
  }).format(date);
};

export const getDisplayName = (item = {}) =>
  item.nom_complet ||
  item.patient_nom ||
  item.medecin_nom ||
  [item.first_name, item.last_name].filter(Boolean).join(' ') ||
  item.username ||
  item.name ||
  '-';

export const normalizeList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

export const isFutureDate = (value) => value && new Date(value).getTime() >= Date.now();

export const money = (value) => `${Number(value || 0).toFixed(2)} DH`;
