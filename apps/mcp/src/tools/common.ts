import {
  ALL_SFV_CATEGORIES,
  SFV_REGIONAL_ASSOCIATIONS,
  STRENGTH_LEVELS,
  resolveTournamentMatches,
} from '@pitcheetah/shared';
import type {
  Group,
  Match,
  MatchStage,
  MatchStatus,
  RegistrationStatus,
  ResolvedMatch,
  SfvCategory,
  SfvRegionalAssociation,
  SlotSource,
  StrengthLevel,
  Team,
  Tournament,
} from '@pitcheetah/shared';
import { z } from 'zod';
import { ApiRequestError, ApiUnauthorizedError } from '../apiClient.js';
import type {
  AuthenticatedAccountInfo,
  PitcheetahApiClient,
} from '../apiClient.js';
import {
  InvalidSnapshotIdError,
  SnapshotFetchError,
  SnapshotNotFoundError,
} from '../snapshots.js';
import type { SnapshotClient } from '../snapshots.js';
import type {
  PublicTournamentSnapshot,
  PublicTournamentSummarySnapshot,
} from '../types.js';
import type { PitcheetahUrlBuilder } from '../urls.js';

export interface AccountToolContext {
  bearerToken: string;
  account: AuthenticatedAccountInfo;
  api: PitcheetahApiClient;
}

export interface McpToolDeps {
  snapshots: SnapshotClient;
  urls: PitcheetahUrlBuilder;
  now?: () => Date;
  account?: AccountToolContext;
}

export const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

export const WRITE_NON_DESTRUCTIVE_ANNOTATIONS = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: false,
} as const;

export const sfvCategorySchema = z.enum(
  ALL_SFV_CATEGORIES as [SfvCategory, ...SfvCategory[]],
);

export const sfvAssociationSchema = z.enum(
  SFV_REGIONAL_ASSOCIATIONS as [
    SfvRegionalAssociation,
    ...SfvRegionalAssociation[],
  ],
);

export const strengthLevelSchema = z.enum(
  STRENGTH_LEVELS as [StrengthLevel, ...StrengthLevel[]],
);

export const registrationStatusSchema = z.enum([
  'OPEN',
  'WAITLIST',
  'CLOSED',
  'LIVE',
  'FINISHED',
  'CANCELLED',
] as [RegistrationStatus, ...RegistrationStatus[]]);

export const matchStageSchema = z.enum([
  'GROUP',
  'QUARTERFINAL',
  'CONSOLATION_SEMI',
  'SEMIFINAL',
  'PLACEMENT',
  'THIRD_PLACE',
  'FINAL',
] as [MatchStage, ...MatchStage[]]);

export const matchStatusSchema = z.enum([
  'SCHEDULED',
  'LIVE',
  'FINISHED',
  'FORFEITED',
] as [MatchStatus, ...MatchStatus[]]);

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected date in YYYY-MM-DD format');

export const STANDARD_CANCELLATION_POLICY = {
  pendingOrWaitlistedFeePercent: 0,
  beforeRegistrationClosesFeePercent: 0,
  afterDeadlineAtLeast14DaysBeforeFeePercent: 50,
  within13DaysBeforeKickoffFeePercent: 100,
  unexcusedNoShowFineChf: 100,
  settlementNote:
    'Fees apply to CONFIRMED/PAID registrations; settlement is handled offline by the organizing club.',
} as const;

export function normalizeSearchText(value: string): string {
  return value.trim().normalize('NFKC').toLocaleLowerCase('de-CH');
}

export function toolJson(data: unknown) {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function toolError(err: unknown) {
  if (
    err instanceof InvalidSnapshotIdError ||
    err instanceof SnapshotNotFoundError ||
    err instanceof SnapshotFetchError ||
    err instanceof ApiUnauthorizedError ||
    err instanceof ApiRequestError
  ) {
    return {
      isError: true,
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify({
            error: {
              code: err.code,
              message: err.message,
            },
          }),
        },
      ],
    };
  }
  return {
    isError: true,
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify({
          error: {
            code: 'INTERNAL_ERROR',
            message:
              err instanceof Error ? err.message : 'Unexpected tool error.',
          },
        }),
      },
    ],
  };
}

export function formatTournamentTimingSummary(
  tournament: PublicTournamentSummarySnapshot,
) {
  return {
    ...(tournament.groupCount !== undefined
      ? { groupCount: tournament.groupCount }
      : {}),
    ...(tournament.playingMode !== undefined
      ? { playingMode: tournament.playingMode }
      : {}),
    ...(tournament.includeLowerPlacementGames !== undefined
      ? { includeLowerPlacementGames: tournament.includeLowerPlacementGames }
      : {}),
    ...(tournament.totalDurationMinutes !== undefined
      ? { totalDurationMinutes: tournament.totalDurationMinutes }
      : {}),
    ...(tournament.estimatedEndTime !== undefined
      ? { estimatedEndTime: tournament.estimatedEndTime }
      : {}),
    ...(tournament.minMatchesPerTeam !== undefined
      ? { minMatchesPerTeam: tournament.minMatchesPerTeam }
      : {}),
    ...(tournament.minPlayTimeMinutes !== undefined
      ? { minPlayTimeMinutes: tournament.minPlayTimeMinutes }
      : {}),
  };
}

function formatMatchReference(match: Match | undefined, fallbackId: string): string {
  if (!match) return fallbackId;
  switch (match.stage) {
    case 'QUARTERFINAL':
      return `VF (${match.kickoffTime})`;
    case 'CONSOLATION_SEMI':
      return `Verlierer-HF (${match.kickoffTime})`;
    case 'SEMIFINAL':
      return `HF (${match.kickoffTime})`;
    case 'THIRD_PLACE':
      return 'Spiel um Platz 3';
    case 'FINAL':
      return 'Final';
    case 'PLACEMENT':
      return match.placementRank
        ? `Platz ${match.placementRank}/${match.placementRank + 1}`
        : `Platzierung (${match.kickoffTime})`;
    default:
      return fallbackId;
  }
}

export function resolveSnapshotMatches(
  snapshot: PublicTournamentSnapshot,
): ResolvedMatch[] {
  const domainTeams: Team[] = snapshot.teams.map((t) => ({
    id: t.id,
    name: t.name,
    clubName: t.clubName,
    groupId: t.groupId,
    players: [],
  }));

  const matchesById = new Map(snapshot.matches.map((m) => [m.id, m]));
  const pseudoTournament = {
    id: snapshot.tournament.id,
    eventId: snapshot.tournament.eventId,
    teams: domainTeams,
    groups: snapshot.groups,
    matches: snapshot.matches,
  } as unknown as Tournament;

  const formatPlaceholder = (slot: SlotSource, groups: Group[]): string => {
    switch (slot.type) {
      case 'TEAM':
        return (
          snapshot.teams.find((t) => t.id === slot.teamId)?.name ?? 'TBD'
        );
      case 'GROUP_RANK': {
        const gName =
          groups.find((g) => g.id === slot.groupId)?.name ?? '?';
        return `${slot.rank}. Gruppe ${gName}`;
      }
      case 'BEST_GROUP_RANK':
        return `${slot.order}. bester ${slot.rank}.`;
      case 'MATCH_WINNER':
        return `Sieger ${formatMatchReference(matchesById.get(slot.matchId), slot.matchId)}`;
      case 'MATCH_LOSER':
        return `Verlierer ${formatMatchReference(matchesById.get(slot.matchId), slot.matchId)}`;
    }
  };

  return resolveTournamentMatches(
    pseudoTournament,
    snapshot.groupStandings ?? [],
    formatPlaceholder,
  );
}

export function formatPublicMatch(
  match: ResolvedMatch,
  groupNameById: Map<string, string>,
  showScoresPublicly: boolean,
) {
  return {
    id: match.id,
    stage: match.stage,
    ...(match.placementRank !== undefined
      ? { placementRank: match.placementRank }
      : {}),
    ...(match.groupId
      ? { groupName: groupNameById.get(match.groupId) ?? match.groupId }
      : {}),
    fieldNumber: match.fieldNumber,
    kickoffTime: match.kickoffTime,
    status: match.status,
    homeTeam: match.homeDisplayName,
    awayTeam: match.awayDisplayName,
    ...(match.homeTeamId ? { homeTeamId: match.homeTeamId } : {}),
    ...(match.awayTeamId ? { awayTeamId: match.awayTeamId } : {}),
    ...(showScoresPublicly && match.regularScore
      ? { regularScore: match.regularScore }
      : {}),
    ...(showScoresPublicly && match.penaltyScore
      ? { penaltyScore: match.penaltyScore }
      : {}),
    ...(match.forfeitedSide ? { forfeitedSide: match.forfeitedSide } : {}),
  };
}
