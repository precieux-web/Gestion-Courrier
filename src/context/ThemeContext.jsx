import React, { createContext, useContext, useState, useEffect } from 'react';
import { APP_CONFIG } from '../config';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('gestcour_dark_mode');
    return saved ? JSON.parse(saved) : false;
  });

  const [activeTheme, setActiveTheme] = useState(() => {
    const saved = localStorage.getItem('gestcour_theme_color');
    return saved || APP_CONFIG.defaultTheme || 'purple';
  });

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    localStorage.setItem('gestcour_dark_mode', JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    const themeConfig = APP_CONFIG.themes[activeTheme] || APP_CONFIG.themes.purple;
    document.documentElement.style.setProperty('--odoo-purple', themeConfig.primary);
    document.documentElement.style.setProperty('--odoo-purple-hover', themeConfig.primaryHover);
    localStorage.setItem('gestcour_theme_color', activeTheme);
  }, [activeTheme]);

  const toggleDarkMode = () => setDarkMode(prev => !prev);

  const switchTheme = (themeName) => {
    if (APP_CONFIG.themes[themeName]) {
      setActiveTheme(themeName);
    }
  };

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode, activeTheme, switchTheme, themes: APP_CONFIG.themes }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
