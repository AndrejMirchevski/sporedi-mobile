import { en } from './en';
import { mk, type Strings } from './mk';
import { sq } from './sq';

export type { Strings };

export type Language = 'mk' | 'en' | 'sq';

export const DEFAULT_LANGUAGE: Language = 'mk';

/** The language choices, each written in its own language so anyone can find theirs. */
export const LANGUAGES: readonly { id: Language; name: string }[] = [
  { id: 'mk', name: 'Македонски' },
  { id: 'en', name: 'English' },
  { id: 'sq', name: 'Shqip' },
];

const STRINGS: Record<Language, Strings> = { mk, en, sq };

export function isLanguage(value: unknown): value is Language {
  return value === 'mk' || value === 'en' || value === 'sq';
}

export function stringsFor(language: Language): Strings {
  return STRINGS[language];
}

/**
 * The language in use, for code outside components (format.ts, error messages, alerts, compare rows).
 * Only `LanguageProvider` changes it, right before the app re-renders, so text built during a render
 * is always in the new language. Components use `useStrings()` instead, which also triggers that re-render.
 */
let currentLanguage: Language = DEFAULT_LANGUAGE;

export function setCurrentLanguage(language: Language): void {
  currentLanguage = language;
}

export function getStrings(): Strings {
  return STRINGS[currentLanguage];
}
