import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { deriveEffectivePublicRegistrationStatus } from '@pitcheetah/shared';
import { z } from 'zod';
import {
  READ_ONLY_ANNOTATIONS,
  formatTournamentTimingSummary,
  isoDateSchema,
  normalizeSearchText,
  registrationStatusSchema,
  sfvAssociationSchema,
  sfvCategorySchema,
  strengthLevelSchema,
  toolError,
  toolJson,
} from './common.js';
import type { McpToolDeps } from './common.js';

export function registerDirectoryTools(
  server: McpServer,
  deps: McpToolDeps,
): void {
  const getNow = () => deps.now?.() ?? new Date();

  server.registerTool(
    'search_tournaments',
    {
      title: 'Search Public Tournaments',
      description:
        'Search and filter published Swiss youth football tournaments from the Pitcheetah public directory snapshot. Supports filtering by SFV regional association (Regionalverband), SFV category, strength level, live registration status, date range, entry fee, and free-text query on event/club/venue.',
      inputSchema: {
        query: z
          .string()
          .trim()
          .min(1)
          .max(120)
          .optional()
          .describe(
            'Case-insensitive text filter matching event name, organizing club, venue, or tournament label.',
          ),
        regionalAssociation: sfvAssociationSchema
          .optional()
          .describe(
            'Filter by official SFV regional association code (e.g. FVRZ, AFV, FVBJ, OFV, IFV, FVNWS, SOFV, ACVF, ACGF, AFF, ANF, AVF, FTC).',
          ),
        sfvCategory: sfvCategorySchema
          .optional()
          .describe(
            'Filter by official SFV youth category (e.g. JUNIOREN_E, JUNIOREN_D7, JUNIORINNEN_FF11).',
          ),
        strengthLevel: strengthLevelSchema
          .optional()
          .describe(
            'Filter by a single strength level (PROMOTION, LEVEL_1, LEVEL_2, LEVEL_3, OPEN). For multiple levels, use strengthLevels.',
          ),
        strengthLevels: z
          .array(strengthLevelSchema)
          .min(1)
          .max(5)
          .optional()
          .describe(
            'Filter tournaments matching ANY of these strength levels (e.g. ["LEVEL_2", "LEVEL_3"] for 2. and/or 3. Stärkeklasse).',
          ),
        registrationStatus: registrationStatusSchema
          .optional()
          .describe(
            'Filter by live-evaluated tournament status (OPEN, WAITLIST, CLOSED, LIVE, FINISHED, CANCELLED).',
          ),
        minOpenSpots: z
          .number()
          .int()
          .min(1)
          .max(32)
          .optional()
          .describe(
            'Include only tournaments with at least this many remaining open spots (maxTeams - confirmedTeamsCount >= minOpenSpots).',
          ),
        dateFrom: isoDateSchema
          .optional()
          .describe('Include tournaments on or after this date (YYYY-MM-DD).'),
        dateTo: isoDateSchema
          .optional()
          .describe('Include tournaments on or before this date (YYYY-MM-DD).'),
        maxEntryFeeChf: z
          .number()
          .min(0)
          .max(1000)
          .optional()
          .describe(
            'Include tournaments with entryFeeChf <= this amount (tournaments without a fee also match).',
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .default(25)
          .describe('Maximum number of tournaments to return (default 25, max 100).'),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) => {
      try {
        const directory = await deps.snapshots.getDirectory();
        const now = getNow();
        const needle = args.query ? normalizeSearchText(args.query) : undefined;

        const matches = directory.items.flatMap((event) => {
          if (
            args.regionalAssociation &&
            event.regionalAssociation !== args.regionalAssociation
          ) {
            return [];
          }

          return event.tournaments.flatMap((tournament) => {
            if (args.sfvCategory && tournament.sfvCategory !== args.sfvCategory) {
              return [];
            }
            if (
              args.strengthLevel &&
              !tournament.strengthLevels.includes(args.strengthLevel)
            ) {
              return [];
            }
            if (
              args.strengthLevels &&
              args.strengthLevels.length > 0 &&
              !args.strengthLevels.some((level) =>
                tournament.strengthLevels.includes(level),
              )
            ) {
              return [];
            }

            const openSpots = Math.max(
              0,
              tournament.maxTeams - tournament.confirmedTeamsCount,
            );
            if (
              args.minOpenSpots !== undefined &&
              openSpots < args.minOpenSpots
            ) {
              return [];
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
              return [];
            }

            const effectiveDate = tournament.date || event.startDate;
            if (args.dateFrom && effectiveDate && effectiveDate < args.dateFrom) {
              return [];
            }
            if (args.dateTo && effectiveDate && effectiveDate > args.dateTo) {
              return [];
            }

            if (
              args.maxEntryFeeChf !== undefined &&
              tournament.entryFeeChf !== undefined &&
              tournament.entryFeeChf > args.maxEntryFeeChf
            ) {
              return [];
            }

            if (needle) {
              const haystack = normalizeSearchText(
                [
                  event.name,
                  event.clubName,
                  event.venue,
                  event.regionalAssociation,
                  tournament.customName,
                  tournament.sfvCategory,
                ].join(' '),
              );
              if (!haystack.includes(needle)) {
                return [];
              }
            }

            return [
              {
                tournamentId: tournament.id,
                eventId: event.id,
                eventName: event.name,
                organizingClub: event.clubName,
                regionalAssociation: event.regionalAssociation,
                venue: event.venue,
                tournamentName: tournament.customName,
                sfvCategory: tournament.sfvCategory,
                strengthLevels: tournament.strengthLevels,
                date: tournament.date || event.startDate,
                startTime: tournament.startTime,
                maxTeams: tournament.maxTeams,
                confirmedTeamsCount: tournament.confirmedTeamsCount,
                openSpots: Math.max(
                  0,
                  tournament.maxTeams - tournament.confirmedTeamsCount,
                ),
                fieldCount: tournament.fieldCount,
                playersOnPitch: tournament.playersOnPitch,
                maxSquadSize: tournament.maxSquadSize,
                withReferee: tournament.withReferee,
                ...(tournament.entryFeeChf !== undefined
                  ? { entryFeeChf: tournament.entryFeeChf }
                  : {}),
                playTimeMinutes: tournament.playTimeMinutes,
                pauseMinutes: tournament.pauseMinutes,
                ...formatTournamentTimingSummary(tournament),
                showScoresPublicly: tournament.showScoresPublicly,
                schedulePublished: tournament.schedulePublished,
                registrationStatus: effectiveStatus,
                ...(event.registrationOpensAt
                  ? { registrationOpensAt: event.registrationOpensAt }
                  : {}),
                ...(event.registrationClosesAt
                  ? { registrationClosesAt: event.registrationClosesAt }
                  : {}),
                urls: {
                  eventUrl: deps.urls.eventUrl(event.id),
                  tournamentUrl: deps.urls.tournamentUrl(tournament.id),
                  registerUrl: deps.urls.registerUrl(event.id),
                  tvUrl: deps.urls.tvUrl(tournament.id),
                },
              },
            ];
          });
        });

        matches.sort((a, b) => {
          const dateCmp = a.date.localeCompare(b.date);
          if (dateCmp !== 0) return dateCmp;
          return (a.startTime || '').localeCompare(b.startTime || '');
        });

        const limited = matches.slice(0, args.limit);
        return toolJson({
          generatedAt: directory.generatedAt,
          totalMatches: matches.length,
          returnedCount: limited.length,
          tournaments: limited,
        });
      } catch (err) {
        return toolError(err);
      }
    },
  );

  server.registerTool(
    'get_event',
    {
      title: 'Get Public Event Overview',
      description:
        'Retrieve full public overview details for a published Pitcheetah Event (venue, dates, registration window, verified contact email, and all child tournaments with live capacities and statuses). Use get_regulations for the full Turnierreglement text.',
      inputSchema: {
        eventId: z
          .string()
          .trim()
          .min(1)
          .max(128)
          .describe('The public Pitcheetah Event ID.'),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) => {
      try {
        const event = await deps.snapshots.getEvent(args.eventId);
        const now = getNow();

        return toolJson({
          generatedAt: event.generatedAt,
          id: event.id,
          name: event.name,
          organizingClub: event.clubName,
          regionalAssociation: event.regionalAssociation,
          venue: event.venue,
          ...(event.description ? { description: event.description } : {}),
          ...(event.contactEmail ? { contactEmail: event.contactEmail } : {}),
          startDate: event.startDate,
          endDate: event.endDate,
          tournamentDays: event.tournamentDays,
          ...(event.registrationOpensAt
            ? { registrationOpensAt: event.registrationOpensAt }
            : {}),
          ...(event.registrationClosesAt
            ? { registrationClosesAt: event.registrationClosesAt }
            : {}),
          eventRulesCount: event.regulations.entries.length,
          urls: {
            eventUrl: deps.urls.eventUrl(event.id),
            regulationsUrl: deps.urls.regulationsUrl(event.id),
            registerUrl: deps.urls.registerUrl(event.id),
          },
          tournaments: event.tournaments.map((t) => {
            const effectiveStatus = deriveEffectivePublicRegistrationStatus(
              event,
              t,
              now,
            );
            return {
              id: t.id,
              name: t.customName,
              sfvCategory: t.sfvCategory,
              strengthLevels: t.strengthLevels,
              date: t.date,
              startTime: t.startTime,
              maxTeams: t.maxTeams,
              confirmedTeamsCount: t.confirmedTeamsCount,
              openSpots: Math.max(0, t.maxTeams - t.confirmedTeamsCount),
              fieldCount: t.fieldCount,
              playersOnPitch: t.playersOnPitch,
              maxSquadSize: t.maxSquadSize,
              withReferee: t.withReferee,
              ...(t.entryFeeChf !== undefined
                ? { entryFeeChf: t.entryFeeChf }
                : {}),
              playTimeMinutes: t.playTimeMinutes,
              pauseMinutes: t.pauseMinutes,
              ...formatTournamentTimingSummary(t),
              showScoresPublicly: t.showScoresPublicly,
              schedulePublished: t.schedulePublished,
              registrationStatus: effectiveStatus,
              forfeitScore: t.rules.forfeitScore,
              tournamentRulesCount: t.rules.entries.length,
              urls: {
                tournamentUrl: deps.urls.tournamentUrl(t.id),
                tvUrl: deps.urls.tvUrl(t.id),
              },
            };
          }),
        });
      } catch (err) {
        return toolError(err);
      }
    },
  );
}
