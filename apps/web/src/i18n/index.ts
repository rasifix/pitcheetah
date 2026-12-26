import type { Locale } from '@pitcheetah/shared/domain/types';
import { accountDe } from './account';
import { domainDe } from './domain';
import { organizerDe } from './organizer';
import { publicDe } from './public';
import { trainerDe } from './trainer';

export const de = {
  ...domainDe,
  ...publicDe,
  ...accountDe,
  ...trainerDe,
  ...organizerDe,
};

export type Dictionary = typeof de;

export const DICTIONARIES: Record<Locale, Dictionary> = { de };
