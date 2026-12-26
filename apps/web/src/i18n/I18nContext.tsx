import { createContext, useContext, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Locale } from '@pitcheetah/shared/domain/types';
import { DICTIONARIES } from './dictionaries';
import type { Dictionary } from './dictionaries';
import { SLICE2_DICTIONARIES } from './slice2';
import type { Slice2Dictionary } from './slice2';
import { TRAINER_ACCOUNT_I18N } from './trainerAccount';
import type { TrainerAccountStrings } from './trainerAccount';

interface I18nContextValue {
  locale: Locale;
  t: Dictionary;
  s2: Slice2Dictionary;
  ta: TrainerAccountStrings;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const VALUE: I18nContextValue = {
  locale: 'de',
  t: DICTIONARIES.de,
  s2: SLICE2_DICTIONARIES.de,
  ta: TRAINER_ACCOUNT_I18N.de,
};

export function I18nProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = 'de';
  }, []);

  return <I18nContext.Provider value={VALUE}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
