import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { TRANSLATIONS, type Language, type TranslationBundle } from '../data/translations';

const STORAGE_KEY = 'jawai_connect_lang_v1';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: TranslationBundle;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * International English-only LanguageProvider targeting global travelers
 * (USA, UK, Canada, Australia, Europe). Keeps the hook signature stable
 * across all components while guaranteeing 100% English rendering.
 */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang: Language = 'en';

  useEffect(() => {
    document.documentElement.lang = 'en';
    try {
      window.localStorage.setItem(STORAGE_KEY, 'en');
    } catch {
      // Ignore storage issues
    }
  }, []);

  const setLang = useCallback((_next: Language) => {
    // Locked to International English
  }, []);

  const toggleLang = useCallback(() => {
    // Locked to International English
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t: TRANSLATIONS.en,
    }),
    [setLang, toggleLang]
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
