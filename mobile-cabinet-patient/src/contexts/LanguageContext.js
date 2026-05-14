import React, { createContext, useContext, useMemo, useState } from 'react';
import { t } from '../utils/translations';

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('fr');
  const value = useMemo(() => ({ language, setLanguage, t: (key) => t(language, key) }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => useContext(LanguageContext);
