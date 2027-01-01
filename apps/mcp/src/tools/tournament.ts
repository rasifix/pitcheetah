import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { deriveEffectivePublicRegistrationStatus } from '@pitcheetah/shared';
import { z } from 'zod';
import { SnapshotNotFoundError } from '../snapshots.js';
import type { PublicTournamentSnapshot } from '../types.js';
import {
  READ_ONLY_ANNOTATIONS,
  STANDARD_CANCELLATION_POLICY,
  areTeamsAnonymized,
  formatPublicMatch,
  matchStageSchema,
  matchStatusSchema,
  normalizeSearchText,
  resolveSnapshotMatches,
  sfvCategorySchema,
  toolError,
  toolJson,
} from './common.js';
import type { McpToolDeps } from './common.js';

export function registerTournamentTools(
  server: McpServer,
  deps: McpToolDeps,
): void {
  const getNow = () => deps.now?.() ?? new Date();

  server.registerTool(
    'get_tournament',
    {
      title: 'Get Public Tournament Schedule & Standings',
      description:
        'Retrieve public schedule, teams, groups, human-resolved matches, and live standings for a Pitcheetah tournament. Respects child privacy (zero player data), team anonymization when not yet full, and hidden scores when showScoresPublicly is false.',
      inputSchema: {
        tournamentId: z
          .string()
          .trim()
          .min(1)
          .max(128)
          .describe('The public Pitcheetah Tournament ID.'),
        groupName: z
          .string()
          .trim()
          .min(1)
          .max(32)
          .optional()
          .describe('Optional filter to matches/standings of a single group (e.g. "A").'),
        stage: matchStageSchema
          .optional()
          .describe('Optional filter to a specific match stage (e.g. GROUP, SEMIFINAL, FINAL).'),
        matchStatus: matchStatusSchema
          .optional()
          .describe('Optional filter to match status (SCHEDULED, LIVE, FINISHED, FORFEITED).'),
        teamQuery: z
          .string()
          .trim()
          .min(1)
          .max(120)
          .optional()
          .describe('Optional case-insensitive team/club name filter for matches.'),
        includeMatches: z
          .boolean()
          .default(true)
          .describe('Whether to include the match schedule (default true).'),
        includeStandings: z
          .boolean()
          .default(true)
          .describe('Whether to include group and final standings when publicly visible (default true).'),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) => {
      try {
        const snapshot = await deps.snapshots.getTournament(args.tournamentId);
        const now = getNow();
        const showScores = snapshot.tournament.showScoresPublicly;
        const teamsAnonymized = areTeamsAnonymized(snapshot);
        const effectiveStatus = deriveEffectivePublicRegistrationStatus(
          snapshot.event,
          snapshot.tournament,
          now,
        );

        const groupNameById = new Map(
          snapshot.groups.map((g) => [g.id, g.name]),
        );
        const teamById = new Map(snapshot.teams.map((t) => [t.id, t]));
        const groupFilterNorm = args.groupName
          ? normalizeSearchText(args.groupName)
          : undefined;
        const teamFilterNorm = args.teamQuery
          ? normalizeSearchText(args.teamQuery)
          : undefined;

        const resolvedMatches = args.includeMatches
          ? resolveSnapshotMatches(snapshot)
              .filter((m) => {
                if (args.stage && m.stage !== args.stage) return false;
                if (args.matchStatus && m.status !== args.matchStatus) {
                  return false;
                }
                if (groupFilterNorm) {
                  const gName = m.groupId
                    ? groupNameById.get(m.groupId) ?? ''
                    : '';
                  if (normalizeSearchText(gName) !== groupFilterNorm) {
                    return false;
                  }
                }
                if (teamFilterNorm) {
                  const homeClub = m.homeTeamId
                    ? teamById.get(m.homeTeamId)?.clubName ?? ''
                    : '';
                  const awayClub = m.awayTeamId
                    ? teamById.get(m.awayTeamId)?.clubName ?? ''
                    : '';
                  const haystack = normalizeSearchText(
                    `${m.homeDisplayName} ${homeClub} ${m.awayDisplayName} ${awayClub}`,
                  );
                  if (!haystack.includes(teamFilterNorm)) {
                    return false;
                  }
                }
                return true;
              })
              .map((m) => formatPublicMatch(m, groupNameById, showScores))
          : undefined;

        const filteredGroupStandings =
          args.includeStandings && showScores && snapshot.groupStandings
            ? snapshot.groupStandings.filter((gs) =>
                groupFilterNorm
                  ? normalizeSearchText(gs.groupName) === groupFilterNorm
                  : true,
              )
            : undefined;

        return toolJson({
          generatedAt: snapshot.generatedAt,
          event: {
            id: snapshot.event.id,
            name: snapshot.event.name,
            organizingClub: snapshot.event.clubName,
            regionalAssociation: snapshot.event.regionalAssociation,
            venue: snapshot.event.venue,
            ...(snapshot.event.registrationOpensAt
              ? { registrationOpensAt: snapshot.event.registrationOpensAt }
              : {}),
            ...(snapshot.event.registrationClosesAt
              ? { registrationClosesAt: snapshot.event.registrationClosesAt }
              : {}),
          },
          tournament: {
            id: snapshot.tournament.id,
            name: snapshot.tournament.customName,
            sfvCategory: snapshot.tournament.sfvCategory,
            strengthLevels: snapshot.tournament.strengthLevels,
            date: snapshot.tournament.date,
            startTime: snapshot.tournament.startTime,
            maxTeams: snapshot.tournament.maxTeams,
            confirmedTeamsCount: snapshot.tournament.confirmedTeamsCount,
            openSpots: Math.max(
              0,
              snapshot.tournament.maxTeams -
                snapshot.tournament.confirmedTeamsCount,
            ),
            fieldCount: snapshot.tournament.fieldCount,
            playersOnPitch: snapshot.tournament.playersOnPitch,
            maxSquadSize: snapshot.tournament.maxSquadSize,
            withReferee: snapshot.tournament.withReferee,
            ...(snapshot.tournament.entryFeeChf !== undefined
              ? { entryFeeChf: snapshot.tournament.entryFeeChf }
              : {}),
            playTimeMinutes: snapshot.tournament.playTimeMinutes,
            pauseMinutes: snapshot.tournament.pauseMinutes,
            showScoresPublicly: showScores,
            schedulePublished: snapshot.tournament.schedulePublished,
            registrationStatus: effectiveStatus,
          },
          scoresHiddenPublicly: !showScores,
          teamsAnonymized,
          ...(teamsAnonymized
            ? {
                teamsAnonymizedNote:
                  'Actual team and club names stay hidden behind Team 1..N placeholders until all tournament spots are confirmed.',
              }
            : {}),
          ...(!showScores
            ? {
                scoresHiddenNote:
                  'Scores and standings are intentionally hidden publicly for this tournament.',
              }
            : {}),
          urls: {
            tournamentUrl: deps.urls.tournamentUrl(snapshot.tournament.id),
            tvUrl: deps.urls.tvUrl(snapshot.tournament.id),
            eventUrl: deps.urls.eventUrl(snapshot.event.id),
            regulationsUrl: deps.urls.regulationsUrl(snapshot.event.id),
          },
          groups: snapshot.groups.map((g) => ({
            id: g.id,
            name: g.name,
            teams: g.teamIds.map((teamId) => {
              const t = teamById.get(teamId);
              return {
                id: teamId,
                name: t?.name ?? teamId,
                ...(t?.clubName ? { clubName: t.clubName } : {}),
              };
            }),
          })),
          ...(resolvedMatches !== undefined
            ? {
                totalMatchesInTournament: snapshot.matches.length,
                matches: resolvedMatches,
              }
            : {}),
          ...(filteredGroupStandings !== undefined
            ? { groupStandings: filteredGroupStandings }
            : {}),
          ...(args.includeStandings &&
          showScores &&
          snapshot.finalStandings !== undefined
            ? { finalStandings: snapshot.finalStandings }
            : {}),
        });
      } catch (err) {
        return toolError(err);
      }
    },
  );

  server.registerTool(
    'get_regulations',
    {
      title: 'Get Event & Tournament Regulations (Turnierreglement)',
      description:
        'Retrieve the resolved public Turnierreglement for a Pitcheetah Event (house/venue rules, standardized cancellation fee schedule + addendum) and either a single Tournament or all Tournaments in the Event (forfeit score, SFV external reference, football rules).',
      inputSchema: {
        eventId: z
          .string()
          .trim()
          .min(1)
          .max(128)
          .describe('The public Pitcheetah Event ID.'),
        tournamentId: z
          .string()
          .trim()
          .min(1)
          .max(128)
          .optional()
          .describe(
            'Optional Tournament ID within this Event to return only that tournament’s football rules.',
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) => {
      try {
        const event = await deps.snapshots.getEvent(args.eventId);
        const selectedTournaments = args.tournamentId
          ? event.tournaments.filter((t) => t.id === args.tournamentId)
          : event.tournaments;

        if (args.tournamentId && selectedTournaments.length === 0) {
          throw new SnapshotNotFoundError(
            `tournament "${args.tournamentId}" in event "${event.id}"`,
          );
        }

        return toolJson({
          generatedAt: event.generatedAt,
          event: {
            id: event.id,
            name: event.name,
            organizingClub: event.clubName,
            regionalAssociation: event.regionalAssociation,
            venue: event.venue,
            ...(event.contactEmail ? { contactEmail: event.contactEmail } : {}),
            ...(event.registrationClosesAt
              ? { registrationClosesAt: event.registrationClosesAt }
              : {}),
          },
          urls: {
            regulationsUrl: deps.urls.regulationsUrl(event.id),
            eventUrl: deps.urls.eventUrl(event.id),
          },
          cancellationPolicy: {
            ...STANDARD_CANCELLATION_POLICY,
            ...(event.regulations.cancellationAddendum
              ? { addendum: event.regulations.cancellationAddendum }
              : {}),
          },
          eventRules: event.regulations.entries.map((entry) => ({
            title: entry.title,
            ...(entry.summary ? { summary: entry.summary } : {}),
            explanation: entry.explanation,
          })),
          tournaments: selectedTournaments.map((t) => ({
            id: t.id,
            name: t.customName,
            sfvCategory: t.sfvCategory,
            strengthLevels: t.strengthLevels,
            date: t.date,
            startTime: t.startTime,
            playersOnPitch: t.playersOnPitch,
            maxSquadSize: t.maxSquadSize,
            withReferee: t.withReferee,
            playTimeMinutes: t.playTimeMinutes,
            pauseMinutes: t.pauseMinutes,
            forfeitScore: t.rules.forfeitScore,
            ...(t.rules.externalReference
              ? { externalReference: t.rules.externalReference }
              : {}),
            rules: t.rules.entries.map((entry) => ({
              title: entry.title,
              ...(entry.summary ? { summary: entry.summary } : {}),
              explanation: entry.explanation,
            })),
          })),
        });
      } catch (err) {
        return toolError(err);
      }
    },
  );

  server.registerTool(
    'find_team_in_event',
    {
      title: 'Find Team Schedule & Standing in Event',
      description:
        'Matchday helper: find a team or club by name across a published Pitcheetah Event and return its group, current live standing (when scores are public), live match, next upcoming match (kickoff time & field), and full match list.',
      inputSchema: {
        eventId: z
          .string()
          .trim()
          .min(1)
          .max(128)
          .describe('The public Pitcheetah Event ID.'),
        teamQuery: z
          .string()
          .trim()
          .min(1)
          .max(120)
          .describe('Team or club name (or substring) to search for.'),
        sfvCategory: sfvCategorySchema
          .optional()
          .describe('Optional SFV category to narrow the search within the Event.'),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) => {
      try {
        const event = await deps.snapshots.getEvent(args.eventId);
        const now = getNow();
        const candidateTournaments = args.sfvCategory
          ? event.tournaments.filter((t) => t.sfvCategory === args.sfvCategory)
          : event.tournaments;

        const snapshots = await Promise.all(
          candidateTournaments.map(async (t) => {
            try {
              return await deps.snapshots.getTournament(t.id);
            } catch (err) {
              if (err instanceof SnapshotNotFoundError) return null;
              throw err;
            }
          }),
        );

        const loadedSnapshots = snapshots.filter(
          (s): s is PublicTournamentSnapshot => s !== null,
        );
        const needle = normalizeSearchText(args.teamQuery);

        let anonymizedTournamentsCount = 0;
        const matchesFound: Array<Record<string, unknown>> = [];

        for (const snapshot of loadedSnapshots) {
          const anonymized = areTeamsAnonymized(snapshot);
          if (anonymized) {
            anonymizedTournamentsCount += 1;
          }

          const matchedTeams = snapshot.teams.filter((team) => {
            const haystack = normalizeSearchText(
              `${team.name} ${team.clubName}`,
            );
            return haystack.includes(needle);
          });

          if (matchedTeams.length === 0) continue;

          const showScores = snapshot.tournament.showScoresPublicly;
          const groupNameById = new Map(
            snapshot.groups.map((g) => [g.id, g.name]),
          );
          const resolvedMatches = resolveSnapshotMatches(snapshot);
          const effectiveStatus = deriveEffectivePublicRegistrationStatus(
            snapshot.event,
            snapshot.tournament,
            now,
          );

          for (const team of matchedTeams) {
            const teamMatches = resolvedMatches
              .filter(
                (m) => m.homeTeamId === team.id || m.awayTeamId === team.id,
              )
              .map((m) => formatPublicMatch(m, groupNameById, showScores));

            const liveMatch =
              teamMatches.find((m) => m.status === 'LIVE') ?? null;
            const nextMatch =
              teamMatches.find((m) => m.status === 'SCHEDULED') ?? null;

            const groupStanding = showScores
              ? snapshot.groupStandings
                  ?.flatMap((gs) =>
                    gs.rows.map((row) => ({
                      groupName: gs.groupName,
                      ...row,
                    })),
                  )
                  .find((row) => row.teamId === team.id) ?? null
              : null;

            const finalStanding = showScores
              ? snapshot.finalStandings?.find(
                  (row) => row.teamId === team.id,
                ) ?? null
              : null;

            matchesFound.push({
              tournament: {
                id: snapshot.tournament.id,
                name: snapshot.tournament.customName,
                sfvCategory: snapshot.tournament.sfvCategory,
                strengthLevels: snapshot.tournament.strengthLevels,
                date: snapshot.tournament.date,
                startTime: snapshot.tournament.startTime,
                registrationStatus: effectiveStatus,
                showScoresPublicly: showScores,
              },
              urls: {
                tournamentUrl: deps.urls.tournamentUrl(snapshot.tournament.id),
                tvUrl: deps.urls.tvUrl(snapshot.tournament.id),
              },
              team: {
                id: team.id,
                name: team.name,
                ...(team.clubName ? { clubName: team.clubName } : {}),
                ...(team.groupId
                  ? {
                      groupName:
                        groupNameById.get(team.groupId) ?? team.groupId,
                    }
                  : {}),
              },
              scoresHiddenPublicly: !showScores,
              ...(showScores
                ? {
                    groupStanding,
                    finalStanding,
                  }
                : {}),
              liveMatch,
              nextMatch,
              matches: teamMatches,
            });
          }
        }

        return toolJson({
          event: {
            id: event.id,
            name: event.name,
            venue: event.venue,
            eventUrl: deps.urls.eventUrl(event.id),
          },
          teamQuery: args.teamQuery,
          tournamentsSearched: loadedSnapshots.length,
          anonymizedTournamentsCount,
          ...(anonymizedTournamentsCount > 0 && matchesFound.length === 0
            ? {
                note: 'One or more tournaments in this event still hide team names behind Team 1..N placeholders because not all spots are confirmed yet.',
              }
            : {}),
          matchesFoundCount: matchesFound.length,
          results: matchesFound,
        });
      } catch (err) {
        return toolError(err);
      }
    },
  );
}
