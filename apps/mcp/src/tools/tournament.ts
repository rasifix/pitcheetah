import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { deriveEffectivePublicRegistrationStatus } from '@pitcheetah/shared';
import { z } from 'zod';
import { SnapshotNotFoundError } from '../snapshots.js';
import type { PublicTournamentSnapshot } from '../types.js';
import {
  READ_ONLY_ANNOTATIONS,
  STANDARD_CANCELLATION_POLICY,
  formatPublicMatch,
  formatTournamentTimingSummary,
  isoDateSchema,
  matchStageSchema,
  matchStatusSchema,
  normalizeSearchText,
  registrationStatusSchema,
  resolveSnapshotMatches,
  sfvAssociationSchema,
  sfvCategorySchema,
  toolError,
  toolJson,
} from './common.js';
import type { McpToolDeps } from './common.js';

const TOURNAMENT_SCAN_CONCURRENCY = 12;
const MAX_TOURNAMENT_SCAN_LIMIT = 250;

async function mapWithConcurrency<T, R>(
  items: readonly T[],
  concurrency: number,
  mapper: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const idx = nextIndex;
      nextIndex += 1;
      results[idx] = await mapper(items[idx]!);
    }
  }

  const workerCount = Math.min(Math.max(1, concurrency), items.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

function extractMatchedTeamsFromSnapshot(
  snapshot: PublicTournamentSnapshot,
  needle: string,
  deps: McpToolDeps,
  now: Date,
  options: { includeEvent: boolean; includeMatches: boolean },
): Array<Record<string, unknown>> {
  const matchedTeams = snapshot.teams.filter((team) => {
    const haystack = normalizeSearchText(`${team.name} ${team.clubName}`);
    return haystack.includes(needle);
  });
  if (matchedTeams.length === 0) return [];

  const showScores = snapshot.tournament.showScoresPublicly;
  const schedulePublished = snapshot.tournament.schedulePublished;
  const groupNameById = new Map(snapshot.groups.map((g) => [g.id, g.name]));
  const resolvedMatches =
    schedulePublished && snapshot.matches.length > 0
      ? resolveSnapshotMatches(snapshot)
      : [];
  const effectiveStatus = deriveEffectivePublicRegistrationStatus(
    snapshot.event,
    snapshot.tournament,
    now,
  );

  return matchedTeams.map((team) => {
    const teamMatches = resolvedMatches
      .filter((m) => m.homeTeamId === team.id || m.awayTeamId === team.id)
      .map((m) => formatPublicMatch(m, groupNameById, showScores));

    const liveMatch = teamMatches.find((m) => m.status === 'LIVE') ?? null;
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
      ? snapshot.finalStandings?.find((row) => row.teamId === team.id) ?? null
      : null;

    return {
      ...(options.includeEvent
        ? {
            event: {
              id: snapshot.event.id,
              name: snapshot.event.name,
              organizingClub: snapshot.event.clubName,
              regionalAssociation: snapshot.event.regionalAssociation,
              venue: snapshot.event.venue,
            },
          }
        : {}),
      tournament: {
        id: snapshot.tournament.id,
        name: snapshot.tournament.customName,
        sfvCategory: snapshot.tournament.sfvCategory,
        strengthLevels: snapshot.tournament.strengthLevels,
        date: snapshot.tournament.date,
        startTime: snapshot.tournament.startTime,
        registrationStatus: effectiveStatus,
        schedulePublished,
        showScoresPublicly: showScores,
      },
      urls: {
        ...(options.includeEvent
          ? { eventUrl: deps.urls.eventUrl(snapshot.event.id) }
          : {}),
        tournamentUrl: deps.urls.tournamentUrl(snapshot.tournament.id),
        tvUrl: deps.urls.tvUrl(snapshot.tournament.id),
      },
      team: {
        id: team.id,
        name: team.name,
        ...(team.clubName ? { clubName: team.clubName } : {}),
        ...(team.groupId
          ? {
              groupName: groupNameById.get(team.groupId) ?? team.groupId,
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
      ...(options.includeMatches
        ? { matches: teamMatches }
        : { totalTeamMatches: teamMatches.length }),
    };
  });
}

export function registerTournamentTools(
  server: McpServer,
  deps: McpToolDeps,
): void {
  const getNow = () => deps.now?.() ?? new Date();

  server.registerTool(
    'get_tournament',
    {
      title: 'Get Public Tournament Overview, Schedule & Standings',
      description:
        'Retrieve public format & timing summary, approved/confirmed teams, and (once the schedule is published) official groups, human-resolved matches, and live standings (once the first match starts) for a Pitcheetah tournament. Respects child privacy (zero player data), keeps draft matchups private until schedulePublished is true, and hides scores when showScoresPublicly is false.',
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
          .describe(
            'Optional filter to matches/standings of a single group (e.g. "A").',
          ),
        stage: matchStageSchema
          .optional()
          .describe(
            'Optional filter to a specific match stage (e.g. GROUP, SEMIFINAL, FINAL).',
          ),
        matchStatus: matchStatusSchema
          .optional()
          .describe(
            'Optional filter to match status (SCHEDULED, LIVE, FINISHED, FORFEITED).',
          ),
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
          .describe(
            'Whether to include group and final standings when publicly visible (default true).',
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) => {
      try {
        const snapshot = await deps.snapshots.getTournament(args.tournamentId);
        const now = getNow();
        const showScores = snapshot.tournament.showScoresPublicly;
        const schedulePublished = snapshot.tournament.schedulePublished;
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

        const filteredTeams = snapshot.teams
          .filter((team) => {
            if (!teamFilterNorm) return true;
            return normalizeSearchText(`${team.name} ${team.clubName}`).includes(
              teamFilterNorm,
            );
          })
          .map((team) => ({
            id: team.id,
            name: team.name,
            ...(team.clubName ? { clubName: team.clubName } : {}),
            ...(team.groupId
              ? { groupName: groupNameById.get(team.groupId) ?? team.groupId }
              : {}),
          }));

        const resolvedMatches = args.includeMatches
          ? (schedulePublished && snapshot.matches.length > 0
              ? resolveSnapshotMatches(snapshot)
              : []
            )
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

        const hasStandings =
          schedulePublished &&
          showScores &&
          Boolean(
            snapshot.groupStandings && snapshot.groupStandings.length > 0,
          );

        const standingsHiddenReason = !schedulePublished
          ? 'SCHEDULE_NOT_PUBLISHED'
          : !showScores
            ? 'SCORES_HIDDEN'
            : !hasStandings
              ? 'NOT_STARTED'
              : undefined;

        const filteredGroupStandings =
          args.includeStandings && hasStandings && snapshot.groupStandings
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
            ...formatTournamentTimingSummary(snapshot.tournament),
            showScoresPublicly: showScores,
            schedulePublished,
            registrationStatus: effectiveStatus,
          },
          scoresHiddenPublicly: !showScores,
          ...(standingsHiddenReason ? { standingsHiddenReason } : {}),
          ...(!schedulePublished
            ? {
                scheduleNotPublishedNote:
                  'The official match schedule and group assignments have not been published yet. Generic format/timing metadata and approved/confirmed teams are shown; draft matchups and PENDING/WAITLISTED registrations remain private.',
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
          teams: filteredTeams,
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
                totalMatchesInTournament: schedulePublished
                  ? snapshot.matches.length
                  : 0,
                matches: resolvedMatches,
              }
            : {}),
          ...(filteredGroupStandings !== undefined
            ? { groupStandings: filteredGroupStandings }
            : {}),
          ...(args.includeStandings &&
          hasStandings &&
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
      title: 'Find Team Participation, Schedule & Standing in Event',
      description:
        'Matchday & registration helper: find an approved/confirmed team or club by name across a specific published Pitcheetah Event. Works even before the match schedule is published (returning participation info with matches: []); once published, returns its group, current live standing (once matches start and scores are public), live match, next upcoming match, and full match list.',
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
          .describe(
            'Optional SFV category to narrow the search within the Event.',
          ),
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

        const snapshots = await mapWithConcurrency(
          candidateTournaments,
          TOURNAMENT_SCAN_CONCURRENCY,
          async (t) => {
            try {
              return await deps.snapshots.getTournament(t.id);
            } catch (err) {
              if (err instanceof SnapshotNotFoundError) return null;
              throw err;
            }
          },
        );

        const loadedSnapshots = snapshots.filter(
          (s): s is PublicTournamentSnapshot => s !== null,
        );
        const needle = normalizeSearchText(args.teamQuery);

        const matchesFound: Array<Record<string, unknown>> = [];

        for (const snapshot of loadedSnapshots) {
          matchesFound.push(
            ...extractMatchedTeamsFromSnapshot(snapshot, needle, deps, now, {
              includeEvent: false,
              includeMatches: true,
            }),
          );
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
          matchesFoundCount: matchesFound.length,
          results: matchesFound,
        });
      } catch (err) {
        return toolError(err);
      }
    },
  );

  server.registerTool(
    'find_team_tournaments',
    {
      title: 'Find All Tournaments for a Team or Club',
      description:
        'Cross-event team lookup in a single tool call: find all published tournaments where a team or club (e.g. "SC Münchenbuchsee") has an approved/confirmed registration. Works even before the tournament is full or the schedule is published (PENDING/WAITLISTED registrations remain private). Automatically skips tournaments with 0 confirmed teams.',
      inputSchema: {
        teamQuery: z
          .string()
          .trim()
          .min(1)
          .max(120)
          .describe('Team or club name (or substring) to search for across all published events.'),
        regionalAssociation: sfvAssociationSchema
          .optional()
          .describe('Optional SFV regional association filter (e.g. FVBJ, FVRZ).'),
        sfvCategory: sfvCategorySchema
          .optional()
          .describe('Optional SFV youth category filter (e.g. JUNIOREN_E, JUNIOREN_D7).'),
        registrationStatus: registrationStatusSchema
          .optional()
          .describe('Optional live tournament status filter (OPEN, WAITLIST, CLOSED, LIVE, FINISHED).'),
        dateFrom: isoDateSchema
          .optional()
          .describe('Include tournaments on or after this date (YYYY-MM-DD).'),
        dateTo: isoDateSchema
          .optional()
          .describe('Include tournaments on or before this date (YYYY-MM-DD).'),
        includeMatches: z
          .boolean()
          .default(false)
          .describe(
            'Whether to include each team’s full match list (default false for compact cross-event summaries; liveMatch and nextMatch are always included when the schedule is published).',
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .default(25)
          .describe('Maximum number of team entries to return (default 25, max 100).'),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) => {
      try {
        const directory = await deps.snapshots.getDirectory();
        const now = getNow();
        const needle = normalizeSearchText(args.teamQuery);

        let emptyTournamentsSkipped = 0;
        const candidates: Array<{
          tournamentId: string;
          sortKey: string;
        }> = [];

        for (const event of directory.items) {
          if (
            args.regionalAssociation &&
            event.regionalAssociation !== args.regionalAssociation
          ) {
            continue;
          }

          for (const tournament of event.tournaments) {
            if (args.sfvCategory && tournament.sfvCategory !== args.sfvCategory) {
              continue;
            }

            const effectiveStatus = deriveEffectivePublicRegistrationStatus(
              event,
              tournament,
              now,
            );
            if (
              args.registrationStatus &&
              effectiveStatus !== args.registrationStatus
            ) {
              continue;
            }

            const effectiveDate = tournament.date || event.startDate;
            if (args.dateFrom && effectiveDate && effectiveDate < args.dateFrom) {
              continue;
            }
            if (args.dateTo && effectiveDate && effectiveDate > args.dateTo) {
              continue;
            }

            // Skip tournaments with zero confirmed teams without fetching their snapshot.
            if (tournament.confirmedTeamsCount === 0) {
              emptyTournamentsSkipped += 1;
              continue;
            }

            candidates.push({
              tournamentId: tournament.id,
              sortKey: `${effectiveDate}|${tournament.startTime || ''}|${tournament.id}`,
            });
          }
        }

        candidates.sort((a, b) => a.sortKey.localeCompare(b.sortKey));
        const scanTruncated = candidates.length > MAX_TOURNAMENT_SCAN_LIMIT;
        const toScan = candidates.slice(0, MAX_TOURNAMENT_SCAN_LIMIT);

        const scannedSnapshots = await mapWithConcurrency(
          toScan,
          TOURNAMENT_SCAN_CONCURRENCY,
          async (candidate) => {
            try {
              return await deps.snapshots.getTournament(candidate.tournamentId);
            } catch (err) {
              if (err instanceof SnapshotNotFoundError) return null;
              throw err;
            }
          },
        );

        const allMatches: Array<Record<string, unknown>> = [];
        let tournamentsChecked = 0;

        for (const snapshot of scannedSnapshots) {
          if (!snapshot) continue;
          tournamentsChecked += 1;
          allMatches.push(
            ...extractMatchedTeamsFromSnapshot(snapshot, needle, deps, now, {
              includeEvent: true,
              includeMatches: args.includeMatches,
            }),
          );
        }

        const limited = allMatches.slice(0, args.limit);
        return toolJson({
          generatedAt: directory.generatedAt,
          teamQuery: args.teamQuery,
          tournamentsChecked,
          emptyTournamentsSkipped,
          ...(scanTruncated
            ? {
                scanTruncated: true,
                scanTruncatedNote: `Scanned the first ${MAX_TOURNAMENT_SCAN_LIMIT} matching tournaments with confirmed teams. Narrow results with regionalAssociation, sfvCategory, or dateFrom/dateTo.`,
              }
            : {}),
          privacyNote:
            'Only approved/confirmed teams (CONFIRMED/PAID) appear in public snapshots; PENDING and WAITLISTED registrations remain private.',
          totalMatches: allMatches.length,
          returnedCount: limited.length,
          results: limited,
        });
      } catch (err) {
        return toolError(err);
      }
    },
  );
}
