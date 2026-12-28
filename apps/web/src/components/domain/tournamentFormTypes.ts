import type { Tournament } from '@pitcheetah/shared/domain/types';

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
