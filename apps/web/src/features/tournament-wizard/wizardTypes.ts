import type { Tournament } from '@pitcheetah/shared/domain/types';
import type { CreateTournamentInput } from '../../api/types';

export type TournamentStepId =
  | 'category'
  | 'strengthLevel'
  | 'name'
  | 'teams'
  | 'groups'
  | 'fields'
  | 'mode'
  | 'playTime'
  | 'templateConfirm'
  | 'review';
export type TournamentTemplateSource = Pick<
  Tournament,
  | 'id'
  | 'customName'
  | 'sfvCategory'
  | 'strengthLevels'
  | 'maxTeams'
  | 'groupCount'
  | 'fieldCount'
  | 'playersOnPitch'
  | 'maxSquadSize'
  | 'withReferee'
  | 'entryFeeChf'
  | 'playingMode'
  | 'includeLowerPlacementGames'
  | 'playTimeMinutes'
  | 'pauseMinutes'
  | 'tiebreakers'
  | 'showScoresPublicly'
  | 'playerListRequired'
  | 'rules'
>;

export interface TournamentWizardProps {
  backTo: string;
  backLabel: string;
  eyebrow: string;
  title: string;
  defaultEntryFeeChf?: number;
  existingTournaments?: TournamentTemplateSource[];
  initialTemplateId?: string;
  pendingAction?: 'another' | 'finish';
  saveError?: string;
  onSaveAndFinish: (tournamentInput: CreateTournamentInput) => void;
  onSaveAndAddAnother: (tournamentInput: CreateTournamentInput, onSuccess: () => void) => void;
}
