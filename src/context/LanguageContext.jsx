import React, { createContext, useContext, useState, useEffect } from 'react';
import { fr } from '../locales/fr';
import { en } from '../locales/en';
import { APP_CONFIG } from '../config';

const LanguageContext = createContext();

const dictionaries = { fr, en };

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('gestcour_language');
    return saved || APP_CONFIG.defaultLanguage || 'fr';
  });

  useEffect(() => {
    localStorage.setItem('gestcour_language', lang);
  }, [lang]);

  const t = (key) => {
    const dict = dictionaries[lang] || dictionaries.fr;
    return dict[key] || key;
  };

  const switchLanguage = (newLang) => {
    if (dictionaries[newLang]) {
      setLang(newLang);
    }
  };

  return (
    <LanguageContext.Provider value={{ lang, t, switchLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
