import type { Locale } from '@pitcheetah/shared/domain/types';
import { accountDe } from './account';
import { dashboardDe } from './dashboard';
import { domainDe } from './domain';
import { organizerDe } from './organizer';
import { publicDe } from './public';
import { shiftsDe } from './shifts';
import { surveyDe } from './survey';
import { trainerDe } from './trainer';

export const de = {
  ...domainDe,
  ...publicDe,
  ...accountDe,
  ...trainerDe,
  ...organizerDe,
  ...shiftsDe,
  ...surveyDe,
  ...dashboardDe,
};

export type Dictionary = typeof de;

export const DICTIONARIES: Record<Locale, Dictionary> = { de };
