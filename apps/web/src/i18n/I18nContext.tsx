import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Locale } from '@pitcheetah/shared/domain/types';
import { DICTIONARIES } from './dictionaries';
import type { Dictionary } from './dictionaries';
import { SLICE2_DICTIONARIES } from './slice2';
import type { Slice2Dictionary } from './slice2';
import { TRAINER_ACCOUNT_I18N } from './trainerAccount';
import type { TrainerAccountStrings } from './trainerAccount';

const LOCALE_STORAGE_KEY = 'pitcheetah_locale_v1';

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: Dictionary;
  s2: Slice2Dictionary;
  ta: TrainerAccountStrings;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function readInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'de' || saved === 'fr' || saved === 'en') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'de';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <I18nContext.Provider
      value={{
        locale,
        setLocale,
        t: DICTIONARIES[locale],
        s2: SLICE2_DICTIONARIES[locale],
        ta: TRAINER_ACCOUNT_I18N[locale],
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
