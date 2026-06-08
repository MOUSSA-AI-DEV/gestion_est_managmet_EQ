
import React, { useState, useContext } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Shield } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGlobalError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      console.error("Login error:", err);
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else if (err.response?.status === 401) {
        setGlobalError('Les identifiants sont incorrects.');
      } else if (!err.response) {
        setGlobalError('Erreur réseau : Le serveur est-il allumé ? (Vérifiez la console et CORS)');
      } else {
        setGlobalError(`Une erreur est survenue (Code: ${err.response.status}).`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', display: 'flex', alignItems: 'center', 
      justifyContent: 'center', padding: '1rem',
      background: 'radial-gradient(circle at center, #1e293b 0%, #0f172a 100%)'
    }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ 
            width: '64px', height: '64px', borderRadius: '50%', 
            backgroundColor: 'var(--primary-color)', display: 'inline-flex',
            alignItems: 'center', justifyContent: 'center', marginBottom: '1rem',
            boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)'
          }}>
            <Shield size={32} color="white" />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Connexion CMS</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Accédez à votre espace de gestion
          </p>
        </div>

        {globalError && (
          <div style={{ 
            backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', 
            padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.875rem' 
          }}>
            {globalError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input 
              type="email" 
              className="form-input" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {errors.email && <span style={{ color: 'var(--danger-color)', fontSize: '0.75rem' }}>{errors.email[0]}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <input 
              type="password" 
              className="form-input" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '1rem', padding: '0.75rem' }}
            disabled={loading}
          >
            {loading ? 'Connexion en cours...' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
