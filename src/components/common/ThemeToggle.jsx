import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle() {
  const { mode, toggleTheme } = useTheme();
  const isDark = mode === 'dark';

  return (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {isDark ? <Sun size={16} color="#F59E0B" /> : <Moon size={16} color="#7C3AED" />}
        <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
      </span>
      <span
        style={{
          width: 36,
          height: 20,
          borderRadius: 999,
          background: isDark ? 'var(--primary)' : 'var(--border-color)',
          position: 'relative',
          transition: 'background 0.2s',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: 2,
            left: isDark ? 18 : 2,
            width: 16,
            height: 16,
            borderRadius: '50%',
            background: '#ffffff',
            transition: 'left 0.2s',
          }}
        />
      </span>
    </button>
  );
}
