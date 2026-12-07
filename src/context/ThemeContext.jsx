import React, { createContext, useContext, useEffect } from 'react';
import { useApp } from './AppContext';

const ThemeContext = createContext(null);

const ACCENT_PRESETS = {
  '#7C3AED': { hover: '#6D28D9', deep: '#4C1D95', indigo: '#4338CA', rgb: '124, 58, 237' },
  '#4338CA': { hover: '#3730A3', deep: '#312E81', indigo: '#4F46E5', rgb: '67, 56, 202' },
  '#2563EB': { hover: '#1D4ED8', deep: '#1E3A8A', indigo: '#4338CA', rgb: '37, 99, 235' },
  '#0D9488': { hover: '#0F766E', deep: '#134E4A', indigo: '#0891B2', rgb: '13, 148, 136' },
  '#DB2777': { hover: '#BE185D', deep: '#831843', indigo: '#7C3AED', rgb: '219, 39, 119' },
};

export function ThemeProvider({ children }) {
  const { state, updateSettings } = useApp();
  const mode = state.settings?.themeMode === 'dark' ? 'dark' : 'light';
  const accent = state.settings?.accentColor || '#7C3AED';
  const density = state.settings?.density === 'compact' ? 'compact' : 'comfortable';

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', mode);
    root.setAttribute('data-density', density);

    const preset = ACCENT_PRESETS[accent] || ACCENT_PRESETS['#7C3AED'];
    root.style.setProperty('--primary', accent);
    root.style.setProperty('--primary-hover', preset.hover);
    root.style.setProperty('--primary-deep', preset.deep);
    root.style.setProperty('--indigo', preset.indigo);
    root.style.setProperty('--primary-rgb', preset.rgb);
    root.style.setProperty(
      '--primary-soft',
      mode === 'dark' ? `rgba(${preset.rgb}, 0.2)` : `rgba(${preset.rgb}, 0.12)`
    );
  }, [mode, accent, density]);

  const toggleTheme = () => {
    updateSettings({ themeMode: mode === 'dark' ? 'light' : 'dark' });
  };

  return (
    <ThemeContext.Provider value={{ mode, accent, density, toggleTheme, updateSettings }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
