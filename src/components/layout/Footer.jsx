import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="public-container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 28,
            marginBottom: 32,
          }}
        >
          <div>
            <Link to="/" className="brand-link" style={{ marginBottom: 10 }}>
              <div className="brand-mark">
                <BookOpen size={19} />
              </div>
              <span className="brand-title">BookVerse</span>
            </Link>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', maxWidth: 260 }}>
              Read More. Learn More. Become More. Turn reading into lasting knowledge and personal growth.
            </p>
          </div>

          <div>
            <h4 style={{ fontSize: '0.9rem', marginBottom: 10 }}>Platform</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              <Link to="/about">About BookVerse</Link>
              <Link to="/features">Features</Link>
              <Link to="/explore">Explore Books</Link>
              <Link to="/community">Community</Link>
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '0.9rem', marginBottom: 10 }}>Reader Tools</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/library">My Library</Link>
              <Link to="/knowledge">Knowledge Vault</Link>
              <Link to="/assistant">AI Assistant Preview</Link>
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '0.9rem', marginBottom: 10 }}>Information</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              <a href="/#faq">FAQ</a>
              <Link to="/about">Contact &amp; Support</Link>
              <Link to="/settings">Privacy &amp; Local Data</Link>
              <Link to="/about">Terms of Demo Use</Link>
            </div>
          </div>
        </div>

        <div
          style={{
            paddingTop: 20,
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span>© {new Date().getFullYear()} BookVerse. Frontend Demo Platform.</span>
          <span>Data stored locally in your browser&apos;s localStorage.</span>
        </div>
      </div>
    </footer>
  );
}
