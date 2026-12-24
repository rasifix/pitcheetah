import type { TrainerTeam, PublicEventSnapshotDto } from '../../api/types';

export interface DraftTeamRow {
  key: string;
  tournamentId: string;
  clubName: string;
  teamName: string;
  sameResponsibleAsSubmitter: boolean;
  coachName: string;
  coachEmail: string;
  coachPhone: string;
}

export type TeamChoice = Pick<
  TrainerTeam,
  'id' | 'clubName' | 'teamSuffix' | 'sfvCategory'
>;
export type OpenTournaments = PublicEventSnapshotDto['tournaments'];
