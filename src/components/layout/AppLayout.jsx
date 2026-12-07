import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { BookMarked, Compass, LayoutDashboard, Lightbulb, Timer } from 'lucide-react';
import CelebrationModal from '../common/CelebrationModal';
import Header from './Header';
import Sidebar from './Sidebar';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <Header onOpenSidebar={() => setSidebarOpen(true)} />
        <main className="app-content">
          <Outlet />
        </main>
      </div>

      {/* Mobile quick bottom navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
        <NavLink to="/dashboard" className={({ isActive }) => `mobile-bottom-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/explore" className={({ isActive }) => `mobile-bottom-item ${isActive ? 'active' : ''}`}>
          <Compass size={18} />
          <span>Discover</span>
        </NavLink>
        <NavLink to="/library" className={({ isActive }) => `mobile-bottom-item ${isActive ? 'active' : ''}`}>
          <BookMarked size={18} />
          <span>Library</span>
        </NavLink>
        <NavLink to="/reading-tracker" className={({ isActive }) => `mobile-bottom-item ${isActive ? 'active' : ''}`}>
          <Timer size={18} />
          <span>Tracker</span>
        </NavLink>
        <NavLink to="/knowledge" className={({ isActive }) => `mobile-bottom-item ${isActive ? 'active' : ''}`}>
          <Lightbulb size={18} />
          <span>Vault</span>
        </NavLink>
      </nav>

      <CelebrationModal />
    </div>
  );
}
