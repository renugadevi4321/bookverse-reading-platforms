import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  Compass,
  Feather,
  Flame,
  Home,
  LayoutDashboard,
  Lightbulb,
  MessageSquare,
  Settings,
  Star,
  Target,
  Timer,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getReaderLevelInfo } from '../../utils/progressUtils';
import ThemeToggle from '../common/ThemeToggle';

export default function Sidebar({ isOpen, onClose }) {
  const { state } = useApp();
  const levelInfo = getReaderLevelInfo(state.gamification?.xp || 0);
  const libCount = (state.library || []).length;

  const sections = [
    {
      label: 'Read & Discover',
      items: [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/explore', label: 'Discover Books', icon: Compass },
        { to: '/library', label: 'My Library', icon: BookMarked, badge: libCount || null },
        { to: '/reading-tracker', label: 'Reading Tracker', icon: Timer },
      ],
    },
    {
      label: 'Habits & Knowledge',
      items: [
        { to: '/goals', label: 'Reading Goals', icon: Target },
        { to: '/challenges', label: 'Challenges', icon: Flame },
        { to: '/journal', label: 'Reading Journal', icon: Feather },
        { to: '/knowledge', label: 'Knowledge Vault', icon: Lightbulb },
      ],
    },
    {
      label: 'Community & Insights',
      items: [
        { to: '/reviews', label: 'Book Reviews', icon: Star },
        { to: '/community', label: 'Community', icon: MessageSquare },
        { to: '/achievements', label: 'Achievements', icon: Trophy },
        { to: '/analytics', label: 'Analytics', icon: BarChart3 },
        { to: '/assistant', label: 'AI Assistant', icon: Bot },
      ],
    },
    {
      label: 'Account',
      items: [
        { to: '/profile', label: 'Profile', icon: User },
        { to: '/settings', label: 'Settings', icon: Settings },
      ],
    },
  ];

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Reader Sidebar">
        <div className="sidebar-brand">
          <Link to="/" className="brand-link" onClick={onClose}>
            <div className="brand-mark">
              <BookOpen size={20} />
            </div>
            <div>
              <div className="brand-title">BookVerse</div>
              <div className="brand-subtitle">Read More. Become More.</div>
            </div>
          </Link>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {sections.map((sec) => (
            <div key={sec.label}>
              <div className="sidebar-section">{sec.label}</div>
              {sec.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                    {item.badge ? <span className="nav-pill">{item.badge}</span> : null}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link
            to="/achievements"
            onClick={onClose}
            style={{
              padding: '9px 12px',
              borderRadius: 12,
              background: 'var(--primary-soft)',
              color: 'var(--primary)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.8rem',
              fontWeight: 700,
            }}
          >
            <span>{levelInfo.current.name}</span>
            <span>{levelInfo.xp} XP</span>
          </Link>
          <ThemeToggle />
          <Link to="/" className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }} onClick={onClose}>
            <Home size={15} /> Public Landing Page
          </Link>
        </div>
      </aside>
    </>
  );
}
