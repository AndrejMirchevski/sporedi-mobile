import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { loadPrefs, savePrefs } from '@/store/preferences';

import { setCurrentLanguage, stringsFor, type Language, type Strings } from './index';

type LanguageContextValue = {
  language: Language;
  strings: Strings;
  setLanguage: (language: Language) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * Holds the chosen language and saves it in preferences. Renders nothing until the saved language is read
 * (a few milliseconds, behind the splash screen), so the app never flashes Macedonian before switching.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language | null>(null);

  useEffect(() => {
    let active = true;
    void loadPrefs().then((prefs) => {
      if (!active) return;
      setCurrentLanguage(prefs.language);
      setLanguageState(prefs.language);
    });
    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setCurrentLanguage(next);
    setLanguageState(next);
    void savePrefs({ language: next });
  }, []);

  const value = useMemo(
    () => (language === null ? null : { language, strings: stringsFor(language), setLanguage }),
    [language, setLanguage],
  );

  if (value === null) return null;
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

function useLanguageContext(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (context === null) throw new Error('useStrings and useLanguage must be used inside LanguageProvider');
  return context;
}

/** The UI strings of the chosen language. The component re-renders when the language changes. */
export function useStrings(): Strings {
  return useLanguageContext().strings;
}

/** The chosen language and the function to change it (the language screen). */
export function useLanguage(): { language: Language; setLanguage: (language: Language) => void } {
  const { language, setLanguage } = useLanguageContext();
  return { language, setLanguage };
}
