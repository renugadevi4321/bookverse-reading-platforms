import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Settings, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import NotificationPanel from './NotificationPanel';
import SearchBar from './SearchBar';

export default function Header({ onOpenSidebar }) {
  const { state, logoutDemo } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const user = state.user;

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="hamburger-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <SearchBar />
      </div>

      <div className="header-right">
        <NotificationPanel />

        <div ref={menuRef} style={{ position: 'relative' }}>
          <button
            type="button"
            className="profile-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Reader menu"
          >
            <span
              className="avatar-circle"
              style={{ background: user?.avatarColor || 'var(--primary)' }}
            >
              {user?.avatar || '📚'}
            </span>
            <span className="profile-label-hide" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
              {user?.name || 'Reader'}
            </span>
            <ChevronDown size={15} color="var(--text-secondary)" />
          </button>

          {menuOpen && (
            <div className="dropdown-panel" style={{ width: 220, padding: 6 }}>
              <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border-subtle)', marginBottom: 4 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{user?.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {state.gamification?.xp || 0} XP • Local Demo
                </div>
              </div>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/profile');
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }}>
                  <User size={15} /> Profile
                </span>
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/settings');
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }}>
                  <Settings size={15} /> Settings
                </span>
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  logoutDemo();
                  navigate('/login');
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', color: 'var(--danger)' }}>
                  <LogOut size={15} /> Sign Out (Demo)
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
