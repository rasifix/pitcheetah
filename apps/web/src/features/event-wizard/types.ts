import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';

export interface EventWizardDraft {
  eventName: string;
  clubName: string;
  clubSfvNumber?: string;
  selectedClub?: SwissClub;
  regionalAssociation: SfvRegionalAssociation | '';
  isRegionalAssociationDerived: boolean;
  venue: string;
  description: string;
  contactEmail: string;
  tournamentDays: string[];
  dayStartTime: string;
  dayEndTime: string;
  entryFeeChf?: number;
}
