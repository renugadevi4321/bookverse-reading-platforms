import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, LogIn } from 'lucide-react';
import { useApp } from '../context/AppContext';
import PublicHeader from '../components/layout/PublicHeader';

export default function LoginPage() {
  const { state, signUpOrLoginDemo } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState(state.user?.name || 'Maya Lin');
  const [email, setEmail] = useState('reader@bookverse.demo');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your reader display name.');
      return;
    }
    signUpOrLoginDemo({ name, email, goToOnboarding: false });
    navigate('/dashboard');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <PublicHeader />
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div className="card" style={{ width: '100%', maxWidth: 440, padding: 28 }}>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div className="brand-mark" style={{ margin: '0 auto 12px', width: 48, height: 48 }}>
              <BookOpen size={24} />
            </div>
            <h1 style={{ fontSize: '1.5rem' }}>Welcome Back to BookVerse</h1>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
              Local Demo Session • Data stays safely in your browser
            </p>
          </div>

          <form onSubmit={handleSubmit} className="list-stack" noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-name">
                Reader Name *
              </label>
              <input
                id="login-name"
                className="form-control"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
              />
              {error && <span className="form-error">{error}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email (Demo Optional)
              </label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 6 }}>
              <LogIn size={18} /> Enter Reader Dashboard
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 18 }}>
            New to BookVerse?{' '}
            <Link to="/signup" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Create a Reading Profile
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
