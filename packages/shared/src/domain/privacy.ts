import type {
  FinalRankingRow,
  GroupStandingResult,
  ResolvedMatch,
  SpeakerPlayer,
  Team,
  Tournament,
} from './types.js';
import { isTournamentCompleted } from './standings.js';

export interface PublicTeamView {
  id: string;
  name: string;
  clubName: string;
  groupId: string;
}

export interface PublicTournamentProjection {
  id: string;
  eventId: string;
  customName: string;
  sfvCategory: Tournament['sfvCategory'];
  strengthLevels: Tournament['strengthLevels'];
  date: string;
  startTime: string;
  fieldCount: number;
  playersOnPitch: string;
  maxSquadSize: number;
  withReferee: boolean;
  entryFeeChf?: number;
  showScoresPublicly: boolean;
  schedulePublished: boolean;
  isCompleted: boolean;
  cancelled?: boolean;
  cancellationReason?: string;
  teams: PublicTeamView[];
  matches: ResolvedMatch[];
  standings: GroupStandingResult[];
  finalRankings: FinalRankingRow[];
}

/**
 * Projects a Tournament for Public & Venue TV views (UC-26, UC-27):
 * - Always strips private player lists (names, birthdates, jersey numbers).
 * - Strips match scores and standings when Organizer disabled public score visibility.
 */
export function toPublicTournamentView(
  tournament: Tournament,
  resolvedMatches: ResolvedMatch[],
  standings: GroupStandingResult[],
  finalRankings: FinalRankingRow[] = [],
): PublicTournamentProjection {
  const publicTeams: PublicTeamView[] = tournament.teams.map((t) => ({
    id: t.id,
    name: t.name,
    clubName: t.clubName,
    groupId: t.groupId,
  }));

  const publicMatches: ResolvedMatch[] = tournament.showScoresPublicly
    ? resolvedMatches
    : resolvedMatches.map((m) => ({
        ...m,
        regularScore: undefined,
        penaltyScore: undefined,
        winnerTeamId: undefined,
        loserTeamId: undefined,
      }));

  return {
    id: tournament.id,
    eventId: tournament.eventId,
    customName: tournament.customName,
    sfvCategory: tournament.sfvCategory,
    strengthLevels: tournament.strengthLevels,
    date: tournament.date,
    startTime: tournament.startTime,
    fieldCount: tournament.fieldCount,
    playersOnPitch: tournament.playersOnPitch,
    maxSquadSize: tournament.maxSquadSize,
    withReferee: tournament.withReferee,
    entryFeeChf: tournament.entryFeeChf,
    showScoresPublicly: tournament.showScoresPublicly,
    schedulePublished: tournament.schedulePublished,
    isCompleted: isTournamentCompleted(resolvedMatches),
    cancelled: tournament.cancelled,
    cancellationReason: tournament.cancellationReason,
    teams: publicTeams,
    matches: publicMatches,
    standings: tournament.showScoresPublicly ? standings : [],
    finalRankings: tournament.showScoresPublicly ? finalRankings : [],
  };
}

/**
 * Projects a Team's player list for the Speaker Console (UC-21):
 * - Always available whenever the tournament collects player lists (`playerListRequired === true`).
 * - NEVER includes dateOfBirth or private contact metadata.
 */
export function toSpeakerRosterView(
  team: Team | undefined,
  tournament: Tournament,
): SpeakerPlayer[] {
  if (!team || !tournament.playerListRequired) {
    return [];
  }

  return [...team.players]
    .sort((a, b) => a.jerseyNumber - b.jerseyNumber)
    .map((p) => ({
      id: p.id,
      firstName: p.firstName,
      lastName: p.lastName,
      jerseyNumber: p.jerseyNumber,
    }));
}
