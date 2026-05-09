import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

function Register() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    address: '',
    password: '',
    password2: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (form.password !== form.password2) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (form.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    
    setLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/auth/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: form.username,
          email: form.email,
          first_name: form.first_name,
          last_name: form.last_name,
          phone: form.phone || '',
          address: form.address || '',
          password: form.password,
          password2: form.password2,
          role: 'patient'  // ← Forcé à patient
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        const errors = Object.values(data).flat();
        throw new Error(errors.join(', '));
      }
      
      localStorage.setItem('access_token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <h1>Inscription Patient</h1>
        <p className="text-muted">Créez votre espace patient</p>
        
        {error && <div className="alert alert-danger">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6 mb-3">
              <input type="text" name="first_name" className="form-control" placeholder="Prénom *" value={form.first_name} onChange={handleChange} required />
            </div>
            <div className="col-md-6 mb-3">
              <input type="text" name="last_name" className="form-control" placeholder="Nom *" value={form.last_name} onChange={handleChange} required />
            </div>
          </div>
          
          <div className="mb-3">
            <input type="text" name="username" className="form-control" placeholder="Nom d'utilisateur *" value={form.username} onChange={handleChange} required />
          </div>
          
          <div className="mb-3">
            <input type="email" name="email" className="form-control" placeholder="Email *" value={form.email} onChange={handleChange} required />
          </div>
          
          <div className="mb-3">
            <input type="tel" name="phone" className="form-control" placeholder="Téléphone" value={form.phone} onChange={handleChange} />
          </div>
          
          <div className="mb-3">
            <textarea name="address" className="form-control" rows="2" placeholder="Adresse (optionnel)" value={form.address} onChange={handleChange} />
          </div>
          
          <div className="row">
            <div className="col-md-6 mb-3">
              <input type="password" name="password" className="form-control" placeholder="Mot de passe (8 caractères min) *" value={form.password} onChange={handleChange} required />
            </div>
            <div className="col-md-6 mb-3">
              <input type="password" name="password2" className="form-control" placeholder="Confirmer le mot de passe *" value={form.password2} onChange={handleChange} required />
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? 'Création...' : 'Créer mon compte patient'}
          </button>
        </form>
        
        <div className="text-center mt-3">
          <Link to="/login">Déjà inscrit ? Connexion</Link>
        </div>
        
        <hr className="my-3" />
        <div className="text-center">
          <small className="text-muted">
            👨‍⚕️ Médecins et secrétaires : veuillez contacter l'administrateur du cabinet.
          </small>
        </div>
      </div>
    </div>
  );
}

export default Register;