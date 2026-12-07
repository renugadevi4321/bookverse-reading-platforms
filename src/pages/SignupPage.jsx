import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import PublicHeader from '../components/layout/PublicHeader';

export default function SignupPage() {
  const { signUpOrLoginDemo } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name to personalize BookVerse.');
      return;
    }
    signUpOrLoginDemo({ name, email, goToOnboarding: true });
    navigate('/onboarding');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <PublicHeader />
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div className="card" style={{ width: '100%', maxWidth: 460, padding: 28 }}>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div className="brand-mark" style={{ margin: '0 auto 12px', width: 48, height: 48 }}>
              <BookOpen size={24} />
            </div>
            <h1 style={{ fontSize: '1.5rem' }}>Start Your Reading Journey</h1>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
              Frontend Demo Account • Stored locally in your browser
            </p>
          </div>

          <form onSubmit={handleSubmit} className="list-stack" noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="signup-name">
                Display Name *
              </label>
              <input
                id="signup-name"
                className="form-control"
                placeholder="e.g., Jordan Patel"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
              />
              {error && <span className="form-error">{error}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-email">
                Email (Optional)
              </label>
              <input
                id="signup-email"
                type="email"
                className="form-control"
                placeholder="jordan@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 6 }}>
              Continue to Personalization <ArrowRight size={18} />
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 18 }}>
            Already have a local profile?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
