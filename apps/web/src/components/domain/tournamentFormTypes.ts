import type {
  Tournament,
  TournamentRuleTemplate,
} from '@pitcheetah/shared/domain/types';

export type TournamentDraft = Omit<
  Tournament,
  | 'id'
  | 'eventId'
  | 'confirmedTeamsCount'
  | 'schedulePublished'
  | 'registrationOpen'
  | 'registrationStatus'
  | 'registrations'
  | 'teams'
  | 'groups'
  | 'matches'
>;

export interface TournamentScheduleContext {
  existingTournaments?: Array<
    Pick<
      Tournament,
      | 'id'
      | 'date'
      | 'startTime'
      | 'maxTeams'
      | 'groupCount'
      | 'fieldCount'
      | 'playingMode'
      | 'includeLowerPlacementGames'
      | 'playTimeMinutes'
      | 'pauseMinutes'
    >
  >;
  excludeTournamentId?: string;
  eventDays?: string[];
  minDate?: string;
  maxDate?: string;
  hideScheduleTiming?: boolean;
}

export interface TournamentFormFieldsProps {
  value: TournamentDraft;
  onChange: (next: TournamentDraft) => void;
  ruleTemplates?: TournamentRuleTemplate[];
  scheduleContext?: TournamentScheduleContext;
  disabled?: boolean;
}
