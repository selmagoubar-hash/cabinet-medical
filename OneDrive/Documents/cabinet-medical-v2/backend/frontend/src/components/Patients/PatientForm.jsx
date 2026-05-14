import React, { useState } from 'react';

const emptyPatient = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  address: '',
  date_of_birth: '',
  social_security_number: '',
};

function PatientForm({ onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(emptyPatient);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.first_name.trim()) newErrors.first_name = 'Le prénom est requis';
    if (!form.last_name.trim()) newErrors.last_name = 'Le nom est requis';
    if (!form.email.trim()) newErrors.email = 'L\'email est requis';
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Email invalide';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      // N'envoyer que les champs valides
      const patientData = {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim().toLowerCase(),
      };
      
      // Ajouter les champs optionnels UNIQUEMENT s'ils ont une valeur
      if (form.phone && form.phone.trim()) {
        patientData.phone = form.phone.trim();
      }
      if (form.address && form.address.trim()) {
        patientData.address = form.address.trim();
      }
      if (form.date_of_birth && form.date_of_birth.trim()) {
        patientData.date_of_birth = form.date_of_birth;
      }
      
      console.log('📤 Envoi patient:', patientData);
      await onSubmit(patientData);
      setForm(emptyPatient);
      setErrors({});
    } catch (err) {
      console.error('❌ Erreur:', err.response?.data);
      if (err.response?.data) {
        setErrors(err.response.data);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="content-panel">
      <h2>➕ Nouveau patient</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Prénom *</label>
            <input
              type="text"
              name="first_name"
              className={`form-control ${errors.first_name ? 'is-invalid' : ''}`}
              value={form.first_name}
              onChange={handleChange}
              required
            />
            {errors.first_name && <div className="invalid-feedback">{errors.first_name}</div>}
          </div>
          
          <div className="col-md-6 mb-3">
            <label className="form-label">Nom *</label>
            <input
              type="text"
              name="last_name"
              className={`form-control ${errors.last_name ? 'is-invalid' : ''}`}
              value={form.last_name}
              onChange={handleChange}
              required
            />
            {errors.last_name && <div className="invalid-feedback">{errors.last_name}</div>}
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Email *</label>
          <input
            type="email"
            name="email"
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            value={form.email}
            onChange={handleChange}
            required
          />
          {errors.email && <div className="invalid-feedback">{errors.email}</div>}
        </div>

        <div className="mb-3">
          <label className="form-label">Téléphone</label>
          <input
            type="tel"
            name="phone"
            className="form-control"
            value={form.phone}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Date de naissance</label>
          <input
            type="date"
            name="date_of_birth"
            className="form-control"
            value={form.date_of_birth}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Adresse</label>
          <textarea
            name="address"
            className="form-control"
            rows="2"
            value={form.address}
            onChange={handleChange}
          />
        </div>

        <div className="d-flex gap-2">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting || loading}>
            {isSubmitting ? 'Enregistrement...' : '💾 Enregistrer'}
          </button>
          {onCancel && (
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Annuler
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default PatientForm;