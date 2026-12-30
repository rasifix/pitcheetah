import type {
  Group,
  PlayingFormat,
  PlayingMode,
  ResolvedMatch,
  SfvCategory,
  StrengthLevel,
  Team,
  Tournament,
} from '@pitcheetah/shared/domain/types';
import type { TournamentTimeGuidelines } from '@pitcheetah/shared/domain/schedule';
import type { CreateTournamentInput } from '../../api/types';
import type { PageHeaderBreadcrumb } from '../../components/ui';
import type { FieldChange } from './wizardReducer';

export type TournamentStepId =
  | 'category'
  | 'strengthLevel'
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

export interface TournamentWizardHeader {
  breadcrumbs: PageHeaderBreadcrumb[];
  title: string;
}

export interface TournamentWizardContext {
  defaultEntryFeeChf?: number;
  existingTournaments?: TournamentTemplateSource[];
  initialTemplateId?: string;
}

export interface TournamentWizardSaveState {
  pendingAction?: 'another' | 'finish';
  saveError?: string;
}

export interface TournamentWizardProps {
  header: TournamentWizardHeader;
  context?: TournamentWizardContext;
  saveState?: TournamentWizardSaveState;
  onSaveAndFinish: (tournamentInput: CreateTournamentInput) => void;
  onSaveAndAddAnother: (
    tournamentInput: CreateTournamentInput,
    onSuccess: () => void,
  ) => void;
}

export interface WizardSchedulePreview {
  teams: Team[];
  groups: Group[];
  matches: ResolvedMatch[];
  totalDurationMinutes: number;
  guidelines: TournamentTimeGuidelines;
}

export type DraftUpdater = (...change: FieldChange) => void;

export interface WizardTemplatePickerState {
  availableTemplates: TournamentTemplateSource[];
  effectiveTemplateId: string;
  onSelectTemplateId: (id: string) => void;
  onApplyTemplate: (template: TournamentTemplateSource) => void;
}

export interface WizardReviewController {
  draft: CreateTournamentInput;
  activeTemplateName: string | null;
  resetFromTemplate: () => void;
  handleCategoryChange: (cat: SfvCategory, applyFullDefaults: boolean) => void;
  handleToggleStrength: (level: StrengthLevel) => void;
  updateDraft: DraftUpdater;
  setFormat: (format: PlayingFormat) => void;
  validGroupCounts: number[];
  validModes: PlayingMode[];
  formatDistribution: (teams: number, groups: number) => string;
  preview: WizardSchedulePreview;
  goBack: () => void;
  pendingAction?: 'another' | 'finish';
  saveError?: string;
  canSave: boolean;
  handleSaveAndAnother: () => void;
  handleSaveAndPlanner: () => void;
}
