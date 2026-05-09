import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Permissions par rôle
  const canAccessPatients = ['medecin', 'secretaire', 'admin'].includes(user?.role);
  const canAccessAppointments = ['medecin', 'secretaire', 'admin', 'patient'].includes(user?.role);
  const canAccessConsultations = ['medecin', 'secretaire', 'admin', 'patient'].includes(user?.role);
  const canAccessBilling = ['medecin', 'secretaire', 'admin', 'patient'].includes(user?.role);
  const canAccessAdmin = ['admin'].includes(user?.role);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
      <div className="container-fluid px-4">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="fas fa-tooth me-2"></i>Cabinet Médical
        </Link>
        
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
          <span className="navbar-toggler-icon" />
        </button>
        
        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <NavLink className="nav-link" to="/">
                <i className="fas fa-home me-1"></i> Accueil
              </NavLink>
            </li>
            
            {canAccessPatients && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/patients">
                  <i className="fas fa-users me-1"></i> Patients
                </NavLink>
              </li>
            )}
            
            {canAccessAppointments && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/rendez-vous">
                  <i className="fas fa-calendar-alt me-1"></i> Rendez-vous
                </NavLink>
              </li>
            )}
            
            {canAccessConsultations && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/consultations">
                  <i className="fas fa-stethoscope me-1"></i> Consultations
                </NavLink>
              </li>
            )}
            
            {canAccessBilling && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/factures">
                  <i className="fas fa-file-invoice-dollar me-1"></i> Factures
                </NavLink>
              </li>
            )}
            
            {canAccessAdmin && (
              <li className="nav-item">
                <a className="nav-link" href="http://127.0.0.1:8000/admin/" target="_blank" rel="noopener noreferrer">
                  <i className="fas fa-user-shield me-1"></i> Admin
                </a>
              </li>
            )}
          </ul>
          
          <div className="d-flex align-items-center gap-3">
            <div className="text-white-50">
              <i className="fas fa-user-circle me-1"></i>
              <span className="small">{user?.first_name || user?.username}</span>
              <span className="badge bg-light text-dark ms-2 small">{user?.role}</span>
            </div>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
              <i className="fas fa-sign-out-alt me-1"></i> Déconnexion
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;