import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BookOpen, Moon, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';

export default function PublicHeader() {
  const { state } = useApp();
  const { mode, toggleTheme } = useTheme();

  return (
    <header className="public-header">
      <div className="public-nav-inner">
        <Link to="/" className="brand-link">
          <div className="brand-mark">
            <BookOpen size={20} />
          </div>
          <div>
            <div className="brand-title">BookVerse</div>
            <div className="brand-subtitle">Read More. Learn More. Become More.</div>
          </div>
        </Link>

        <nav className="public-nav-links" aria-label="Public Navigation">
          <NavLink to="/about">About</NavLink>
          <NavLink to="/features">Features</NavLink>
          <NavLink to="/explore">Explore Books</NavLink>
          <NavLink to="/community">Community</NavLink>
          <a href="/#faq">FAQ</a>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="icon-circle-btn"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
          >
            {mode === 'dark' ? <Sun size={17} color="#F59E0B" /> : <Moon size={17} color="#7C3AED" />}
          </button>

          {state.isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm">
              Open Reader App
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Log In
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
