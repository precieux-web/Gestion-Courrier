import React from 'react';
import { Search, Moon, Sun, Shield, Globe, Palette } from 'lucide-react';
import { useMail } from '../../context/MailContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export default function Topbar() {
  const { currentView, searchQuery, setSearchQuery } = useMail();
  const { darkMode, toggleDarkMode, activeTheme, switchTheme, themes } = useTheme();
  const { roleCapabilities } = useAuth();
  const { lang, switchLanguage, t } = useLanguage();

  return (
    <header className="topbar">
      <div className="view-title">
        {t(currentView) || 'Tableau de Bord'}
      </div>

      <div className="topbar-right">
        {/* Search */}
        <div className="search-box">
          <Search size={16} />
          <input 
            type="text" 
            placeholder={t('searchPlaceholder')} 
            value={searchQuery}
            id="globalSearchInput"
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Language Switcher FR/EN */}
        <div className="filter-group">
          <Globe size={14} style={{ color: 'var(--text-main)' }} />
          <select 
            className="filter-select" 
            value={lang} 
            onChange={(e) => switchLanguage(e.target.value)}
            style={{ padding: '4px 8px', fontSize: '0.8rem' }}
          >
            <option value="fr">🇫🇷 FR</option>
            <option value="en">🇬🇧 EN</option>
          </select>
        </div>

        {/* Color Theme Selector */}
        <div className="filter-group">
          <Palette size={14} style={{ color: 'var(--text-main)' }} />
          <select 
            className="filter-select" 
            value={activeTheme} 
            onChange={(e) => switchTheme(e.target.value)}
            style={{ padding: '4px 8px', fontSize: '0.8rem' }}
          >
            {Object.keys(themes).map(key => (
              <option key={key} value={key}>{themes[key].name}</option>
            ))}
          </select>
        </div>

        {/* Role Badge */}
        <div className="role-pill" style={{ backgroundColor: `${roleCapabilities.badgeColor}15`, color: roleCapabilities.badgeColor, border: `1px solid ${roleCapabilities.badgeColor}40` }}>
          <Shield size={14} />
          <span>{roleCapabilities.label}</span>
        </div>

        {/* Dark Toggle */}
        <button className="dark-toggle" onClick={toggleDarkMode} title={darkMode ? t('lightMode') : t('darkMode')}>
          {darkMode ? <Sun size={14} /> : <Moon size={14} />}
          <span>{darkMode ? 'Clair' : 'Sombre'}</span>
        </button>
      </div>
    </header>
  );
}
