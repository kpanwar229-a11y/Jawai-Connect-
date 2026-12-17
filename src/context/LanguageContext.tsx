import { createContext, useContext, useEffect, useMemo } from 'react';
import { TRANSLATIONS, type Language, type TranslationBundle } from '../data/translations';

interface LanguageContextValue {
  lang: Language;
  t: TranslationBundle;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * International English-only LanguageProvider targeting global travelers
 * (USA, UK, Canada, Australia, Europe).
 */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang: Language = 'en';

  useEffect(() => {
    document.documentElement.lang = 'en';
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      t: TRANSLATIONS.en,
    }),
    []
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
