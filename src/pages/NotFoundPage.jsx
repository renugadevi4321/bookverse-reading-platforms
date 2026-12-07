import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
      <div className="card" style={{ maxWidth: 440, padding: 34 }}>
        <div className="empty-state-icon" style={{ margin: '0 auto 14px' }}>
          <BookOpen size={26} />
        </div>
        <h1 style={{ fontSize: '2.2rem' }}>404</h1>
        <h2 style={{ fontSize: '1.15rem', marginTop: 6 }}>Chapter Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 8, marginBottom: 20 }}>
          The page you are looking for does not exist in BookVerse.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/dashboard" className="btn btn-primary">
            Go to Dashboard
          </Link>
          <Link to="/" className="btn btn-secondary">
            <Home size={16} /> Landing Page
          </Link>
        </div>
      </div>
    </div>
  );
}
