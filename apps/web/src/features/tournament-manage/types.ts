import type {
  Group,
  GroupStandingResult,
  MatchStatus,
  ResolvedMatch,
  ScorePair,
  Team,
  TeamRegistrationStatus,
  TournamentRuleTemplate,
} from '@pitcheetah/shared/domain/types';
import type {
  CreateTournamentInput,
  OrganizerTournamentDto,
} from '../../api/types';

export type TournamentPatch = Partial<
  Omit<CreateTournamentInput, 'sfvCategory' | 'entryFeeChf'>
> & {
  entryFeeChf?: number | null;
  registrationOpen?: boolean;
};

export interface MutationCallbacks {
  onSuccess?: () => void;
  onError?: (err: unknown) => void;
}

export interface SchedulePreviewData {
  teams: Team[];
  groups: Group[];
  matches: ResolvedMatch[];
  estimatedEndTime: string;
}

export interface ManualRegistrationInput {
  clubName: string;
  teamSuffix?: string;
  trainerName: string;
  trainerEmail: string;
  trainerPhone: string;
  status: 'CONFIRMED' | 'PAID' | 'PENDING' | 'WAITLISTED';
}

export interface CoachUpdatePatch {
  trainerName: string;
  trainerEmail: string;
  trainerPhone: string;
}

export interface RegistrationMutationActions {
  isPending: boolean;
  pendingRegId?: string;
  pendingStatus?: TeamRegistrationStatus;
  error: string | null;
  onResetError: () => void;
  onChangeStatus: (
    registrationId: string,
    status: TeamRegistrationStatus,
    onSuccess?: () => void,
  ) => void;
  onUpdateCoach: (
    registrationId: string,
    patch: CoachUpdatePatch,
    onSuccess?: () => void,
  ) => void;
  onToggleRefund: (registrationId: string, refundProcessed: boolean) => void;
  onError: (err: unknown) => void;
}

export interface ManualRegistrationActions {
  isPending: boolean;
  error: string | null;
  onAdd: (input: ManualRegistrationInput, onSuccess?: () => void) => void;
}

export interface PurgePlayerListsActions {
  isPending: boolean;
  error: string | null;
  onPurge: (onSuccess?: () => void) => void;
}

export interface ScheduleTabActions {
  isGenerating: boolean;
  isPublishing: boolean;
  publishError: string | null;
  isReplacingGroups: boolean;
  onGenerate: () => void;
  onResetPublishError: () => void;
  onPublish: (onSuccess?: () => void) => void;
  onReplaceGroups: (groups: Array<{ id: string; name: string; teamIds: string[] }>) => void;
}

export interface MatchOverrideInput {
  status?: MatchStatus;
  regularScore?: ScorePair;
  penaltyScore?: ScorePair | null;
  forfeitedSide?: 'HOME' | 'AWAY';
}

export interface MatchOverrideActions {
  isPending: boolean;
  pendingMatchId?: string;
  pendingRegularScore?: ScorePair;
  pendingPenaltyScore?: ScorePair | null;
  error: string | null;
  onResetError: () => void;
  onOverride: (
    matchId: string,
    body: MatchOverrideInput,
    onSuccess?: () => void,
  ) => void;
}

export interface MatchdayTabActions {
  isMarkingNoShow: boolean;
  pendingGroupOrderId?: string;
  isUpdatingGroupOrder: boolean;
  onMarkNoShow: (registrationId: string, onSuccess?: () => void) => void;
  onUpdateGroupOrder: (groupId: string, manualRankOrder: string[]) => void;
  override: MatchOverrideActions;
}

export interface TournamentStatusFlags {
  isFull: boolean;
  hasStarted: boolean;
  isCancelled: boolean;
  capacityFullMsg: string;
}

export interface TournamentFormatProps {
  tournament: OrganizerTournamentDto;
  hasStarted: boolean;
  isUpdating: boolean;
  onUpdateTournament: (
    patch: TournamentPatch,
    callbacks?: MutationCallbacks,
  ) => void;
  ruleTemplates?: TournamentRuleTemplate[];
}

export interface ScheduleProjection {
  previewSchedule: SchedulePreviewData | null;
  resolvedMatches: ResolvedMatch[];
  standings: GroupStandingResult[];
}
