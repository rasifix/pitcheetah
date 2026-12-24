import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';

export interface EventWizardDraft {
  eventName: string;
  clubName: string;
  regionalAssociation: SfvRegionalAssociation | '';
  venue: string;
  description: string;
  contactEmail: string;
  tournamentDays: string[];
  dayStartTime: string;
  dayEndTime: string;
  entryFeeChf?: number;
}
