import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  BUILTIN_TEMPLATE_IDS,
  PLAYING_FORMATS,
  createEventBodySchema,
  createTournamentBodySchema,
  submitEventRegistrationsBodySchema,
  updateEventBodySchema,
  updateTournamentBodySchema,
} from '@pitcheetah/shared';
import type { OAuthScope, PlayingFormat } from '@pitcheetah/shared';
import { z } from 'zod';
import {
  READ_ONLY_ANNOTATIONS,
  WRITE_NON_DESTRUCTIVE_ANNOTATIONS,
  isoDateSchema,
  sfvAssociationSchema,
  sfvCategorySchema,
  strengthLevelSchema,
  toolError,
  toolJson,
} from './common.js';
import type { McpToolDeps } from './common.js';

const playingFormatSchema = z.enum(
  PLAYING_FORMATS as [PlayingFormat, ...PlayingFormat[]],
);

const playingModeSchema = z.enum([
  'GROUP_ONLY',
  'GROUP_AND_PLACEMENT',
  'GROUP_AND_KNOCKOUT',
  'GROUP_AND_KNOCKOUT_PLACEMENT',
]);

const hhmmSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Expected time in HH:MM format');

export function registerAccountTools(
  server: McpServer,
  deps: McpToolDeps,
): void {
  const ctx = deps.account;
  if (!ctx) return;

  const scopes = new Set<OAuthScope>(ctx.account.oauthScopes ?? []);
  const hasScope = (scope: OAuthScope) => scopes.has(scope);

  // Always available when authenticated on /account/mcp
  server.registerTool(
    'get_my_account',
    {
      title: 'Get Signed-In Pitcheetah Account',
      description:
        'Returns the authenticated Pitcheetah user profile (name, email, default club, canCreateEvents organizer status) and the OAuth 2.1 scopes granted to this session.',
      inputSchema: {},
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async () =>
      toolJson({
        user: {
          id: ctx.account.id,
          name: ctx.account.name,
          firstName: ctx.account.firstName,
          lastName: ctx.account.lastName,
          email: ctx.account.email,
          emailVerified: ctx.account.emailVerified,
          canCreateEvents: Boolean(ctx.account.canCreateEvents),
          ...(ctx.account.phone ? { phone: ctx.account.phone } : {}),
          ...(ctx.account.defaultClubName
            ? { defaultClubName: ctx.account.defaultClubName }
            : {}),
          ...(ctx.account.defaultClubSfvClubNumber
            ? { defaultClubSfvClubNumber: ctx.account.defaultClubSfvClubNumber }
            : {}),
        },
        grantedScopes: [...scopes],
        urls: {
          trainerWorkspaceUrl: deps.urls.trainerWorkspaceUrl(),
        },
      }),
  );

  // =========================================================================
  // TRAINER READ TOOLS (trainer:read)
  // =========================================================================
  if (hasScope('trainer:read')) {
    server.registerTool(
      'list_my_teams',
      {
        title: 'List My Saved Trainer Teams (No Child PII)',
        description:
          'Lists the signed-in Trainer’s saved reusable teams (club name, optional suffix, SFV category, squad playerCount). Child names and dates of birth are strictly omitted.',
        inputSchema: {},
        annotations: READ_ONLY_ANNOTATIONS,
      },
      async () => {
        try {
          const data = await ctx.api.listMyTeams(ctx.bearerToken);
          return toolJson({
            count: data.items.length,
            privacyNote:
              'Player names and dates of birth are intentionally omitted from MCP responses; manage rosters in the Pitcheetah web app.',
            trainerWorkspaceUrl: deps.urls.trainerWorkspaceUrl(),
            teams: data.items,
          });
        } catch (err) {
          return toolError(err);
        }
      },
    );

    server.registerTool(
      'list_my_registrations',
      {
        title: 'List My Team Registrations (No Child PII)',
        description:
          'Lists all tournament registrations where the signed-in user is Submitter or verified assigned Coach, including status, entry fee, cancellation deadline, roster playerCount (zero child PII), and direct portal links.',
        inputSchema: {
          includeCancelled: z
            .boolean()
            .default(false)
            .describe('Whether to include CANCELLED registrations (default false).'),
        },
        annotations: READ_ONLY_ANNOTATIONS,
      },
      async (args) => {
        try {
          const data = await ctx.api.listMyRegistrations(ctx.bearerToken);
          const filtered = args.includeCancelled
            ? data.items
            : data.items.filter((entry) => {
                const reg = entry.registration as { status?: string } | undefined;
                return reg?.status !== 'CANCELLED';
              });

          return toolJson({
            totalCount: data.items.length,
            returnedCount: filtered.length,
            privacyNote:
              'Player lists (names and birthdates) are omitted from MCP responses; edit rosters via registrationPortalUrl.',
            registrations: filtered.map((entry) => {
              const reg = entry.registration as { id?: string } | undefined;
              const ev = entry.event as { id?: string } | undefined;
              const tour = entry.tournament as { id?: string } | undefined;
              return {
                ...entry,
                urls: {
                  ...(reg?.id
                    ? {
                        registrationPortalUrl: deps.urls.trainerRegistrationUrl(
                          reg.id,
                        ),
                      }
                    : {}),
                  ...(ev?.id ? { eventUrl: deps.urls.eventUrl(ev.id) } : {}),
                  ...(tour?.id
                    ? { tournamentUrl: deps.urls.tournamentUrl(tour.id) }
                    : {}),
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

  // =========================================================================
  // TRAINER WRITE TOOLS (trainer:register)
  // =========================================================================
  if (hasScope('trainer:register')) {
    server.registerTool(
      'register_team',
      {
        title: 'Register Team(s) for a Published Event',
        description:
          'Submits 1..10 team registrations to a published Pitcheetah Event with an open registration window. Automatically sets status to PENDING (open spots) or WAITLISTED (full) and sends confirmation email. Ask the user to confirm event, tournament, club, and fee before calling.',
        inputSchema: {
          eventId: z
            .string()
            .trim()
            .min(1)
            .max(128)
            .describe('Target published Event ID.'),
          trainerName: z
            .string()
            .trim()
            .min(2)
            .max(120)
            .optional()
            .describe('Responsible coach/submitter name (defaults to account name).'),
          trainerEmail: z
            .string()
            .trim()
            .email()
            .optional()
            .describe('Responsible coach/submitter email (defaults to verified account email).'),
          trainerPhone: z
            .string()
            .trim()
            .min(5)
            .max(40)
            .optional()
            .describe('Responsible coach phone number (defaults to account phone if saved).'),
          teams: z
            .array(
              z.object({
                tournamentId: z.string().trim().min(1).max(128),
                clubName: z.string().trim().min(1).max(120),
                teamSuffix: z.string().trim().max(40).optional(),
                trainerName: z.string().trim().min(2).max(120).optional(),
                trainerEmail: z.string().trim().email().optional(),
                trainerPhone: z.string().trim().min(5).max(40).optional(),
              }),
            )
            .min(1)
            .max(10),
        },
        annotations: WRITE_NON_DESTRUCTIVE_ANNOTATIONS,
      },
      async (args) => {
        try {
          const trainerName = args.trainerName ?? ctx.account.name;
          const trainerEmail = args.trainerEmail ?? ctx.account.email;
          const trainerPhone = args.trainerPhone ?? ctx.account.phone;

          if (!trainerPhone || trainerPhone.trim().length < 5) {
            throw new Error(
              'A trainer phone number (trainerPhone) is required because none is saved on the account profile.',
            );
          }

          const payload = submitEventRegistrationsBodySchema.parse({
            trainerName,
            trainerEmail,
            trainerPhone,
            teams: args.teams,
          });

          const created = await ctx.api.registerTeams(
            ctx.bearerToken,
            args.eventId,
            payload as unknown as Record<string, unknown>,
          );

          return toolJson({
            registeredCount: created.items.length,
            registrations: created.items.map((reg) => ({
              ...reg,
              registrationPortalUrl:
                typeof reg.id === 'string'
                  ? deps.urls.trainerRegistrationUrl(reg.id)
                  : undefined,
            })),
            nextStepNote:
              'Player lists (if required by the tournament) can be entered via registrationPortalUrl once confirmed.',
          });
        } catch (err) {
          return toolError(err);
        }
      },
    );
  }

  // =========================================================================
  // ORGANIZER READ TOOLS (organizer:read)
  // =========================================================================
  if (hasScope('organizer:read')) {
    server.registerTool(
      'list_my_events',
      {
        title: 'List My Co-Managed Events',
        description:
          'Lists all Pitcheetah Events co-managed by the signed-in user (both PRIVATE drafts and published Events) with workspace and Day Planner links.',
        inputSchema: {},
        annotations: READ_ONLY_ANNOTATIONS,
      },
      async () => {
        try {
          const data = await ctx.api.listMyEvents(ctx.bearerToken);
          return toolJson({
            count: data.items.length,
            events: data.items.map((ev) => ({
              ...ev,
              urls:
                typeof ev.id === 'string'
                  ? {
                      workspaceUrl: deps.urls.organizerEventUrl(ev.id),
                      dayPlannerUrl: deps.urls.organizerPlannerUrl(ev.id),
                      ...(ev.published
                        ? { publicEventUrl: deps.urls.eventUrl(ev.id) }
                        : {}),
                    }
                  : undefined,
            })),
          });
        } catch (err) {
          return toolError(err);
        }
      },
    );

    server.registerTool(
      'get_my_event',
      {
        title: 'Get My Event Workspace Detail',
        description:
          'Retrieves full Event workspace details (days, operating window, tournaments, rules, publication state, zero player PII) for an Event co-managed by the signed-in user.',
        inputSchema: {
          eventId: z.string().trim().min(1).max(128),
        },
        annotations: READ_ONLY_ANNOTATIONS,
      },
      async (args) => {
        try {
          const detail = await ctx.api.getMyEvent(
            ctx.bearerToken,
            args.eventId,
          );
          return toolJson({
            ...detail,
            urls: {
              workspaceUrl: deps.urls.organizerEventUrl(args.eventId),
              dayPlannerUrl: deps.urls.organizerPlannerUrl(args.eventId),
            },
          });
        } catch (err) {
          return toolError(err);
        }
      },
    );

    server.registerTool(
      'list_rule_templates',
      {
        title: 'List Pitcheetah Rule Templates',
        description:
          'Lists the official externalized Event & Tournament rule templates (e.g. sfv-indoor-futsal, indoor-hall, sfv-outdoor) with default forfeit scores and SFV category defaults.',
        inputSchema: {},
        annotations: READ_ONLY_ANNOTATIONS,
      },
      async () => {
        try {
          const catalog = await ctx.api.listRuleTemplates(ctx.bearerToken);
          return toolJson(catalog);
        } catch (err) {
          return toolError(err);
        }
      },
    );
  }

  // =========================================================================
  // ORGANIZER DRAFT WRITE TOOLS (organizer:draft)
  // =========================================================================
  if (hasScope('organizer:draft')) {
    if (ctx.account.canCreateEvents === true) {
      server.registerTool(
        'create_draft_event',
        {
          title: 'Create Private Draft Event',
          description:
            'Creates a new PRIVATE (unpublished) draft Event in Pitcheetah. Sends zero public notifications and stays invisible until the organizer reviews and publishes it in the web UI. Returns eventId and Day Planner URL.',
          inputSchema: {
            name: z.string().trim().min(2).max(140),
            clubName: z.string().trim().min(2).max(120),
            regionalAssociation: sfvAssociationSchema,
            venue: z.string().trim().min(2).max(200),
            description: z.string().trim().max(4000).optional(),
            contactEmail: z
              .string()
              .trim()
              .email()
              .optional()
              .describe('Event contact email (defaults to verified account email so no extra verification email is needed).'),
            tournamentDays: z.array(isoDateSchema).min(1).max(14),
            dayStartTime: hhmmSchema.default('08:00'),
            dayEndTime: hhmmSchema.default('19:00'),
            defaultEntryFeeChf: z.number().min(0).max(200).optional(),
          },
          annotations: WRITE_NON_DESTRUCTIVE_ANNOTATIONS,
        },
        async (args) => {
          try {
            const payload = createEventBodySchema.parse({
              ...args,
              contactEmail: args.contactEmail ?? ctx.account.email,
            });
            const created = await ctx.api.createDraftEvent(
              ctx.bearerToken,
              payload as unknown as Record<string, unknown>,
            );
            const eventId = String(created.id ?? '');
            return toolJson({
              event: created,
              urls: eventId
                ? {
                    workspaceUrl: deps.urls.organizerEventUrl(eventId),
                    dayPlannerUrl: deps.urls.organizerPlannerUrl(eventId),
                  }
                : undefined,
              note: 'Event created as PRIVATE draft. Add tournaments with add_draft_tournament, then review and publish in the web UI.',
            });
          } catch (err) {
            return toolError(err);
          }
        },
      );
    }

    server.registerTool(
      'update_draft_event',
      {
        title: 'Update Private Draft Event',
        description:
          'Updates metadata, days, operating window, or default entry fee on a PRIVATE (unpublished) draft Event. Strictly rejected on published Events (403 DRAFT_ONLY_SCOPE).',
        inputSchema: {
          eventId: z.string().trim().min(1).max(128),
          name: z.string().trim().min(2).max(140).optional(),
          clubName: z.string().trim().min(2).max(120).optional(),
          regionalAssociation: sfvAssociationSchema.optional(),
          venue: z.string().trim().min(2).max(200).optional(),
          description: z.string().trim().max(4000).optional(),
          tournamentDays: z.array(isoDateSchema).min(1).max(14).optional(),
          dayStartTime: hhmmSchema.optional(),
          dayEndTime: hhmmSchema.optional(),
          defaultEntryFeeChf: z.number().min(0).max(200).nullable().optional(),
        },
        annotations: WRITE_NON_DESTRUCTIVE_ANNOTATIONS,
      },
      async (args) => {
        try {
          const { eventId, ...rest } = args;
          const payload = updateEventBodySchema.parse(rest);
          const updated = await ctx.api.updateDraftEvent(
            ctx.bearerToken,
            eventId,
            payload as unknown as Record<string, unknown>,
          );
          return toolJson({
            event: updated,
            urls: {
              workspaceUrl: deps.urls.organizerEventUrl(eventId),
              dayPlannerUrl: deps.urls.organizerPlannerUrl(eventId),
            },
          });
        } catch (err) {
          return toolError(err);
        }
      },
    );

    server.registerTool(
      'add_draft_tournament',
      {
        title: 'Add Tournament to Private Draft Event',
        description:
          'Adds a new age-group Tournament to a PRIVATE draft Event and generates its draft placeholder schedule automatically. Tip: run plan_event_schedule first to verify durations, play times, and non-overlapping slots.',
        inputSchema: {
          eventId: z.string().trim().min(1).max(128),
          sfvCategory: sfvCategorySchema,
          strengthLevels: z
            .array(strengthLevelSchema)
            .min(1)
            .max(4)
            .default(['OPEN']),
          customName: z
            .string()
            .trim()
            .min(2)
            .max(120)
            .optional()
            .describe('Display label, e.g. "Junioren E · 1. Stärkeklasse".'),
          date: isoDateSchema
            .optional()
            .describe('Must match one of the Event’s tournamentDays (omit to leave unscheduled).'),
          startTime: hhmmSchema.optional(),
          maxTeams: z.number().int().min(2).max(16),
          groupCount: z.number().int().min(1).max(4),
          fieldCount: z.number().int().min(1).max(8).default(2),
          playersOnPitch: playingFormatSchema.default('5v5'),
          maxSquadSize: z.number().int().min(3).max(25).default(9),
          withReferee: z.boolean().default(true),
          entryFeeChf: z.number().min(0).max(200).optional(),
          playingMode: playingModeSchema.default('GROUP_ONLY'),
          includeLowerPlacementGames: z.boolean().default(false),
          playTimeMinutes: z.number().int().min(5).max(30).default(10),
          pauseMinutes: z.number().int().min(1).max(15).default(2),
          showScoresPublicly: z.boolean().default(true),
          playerListRequired: z.boolean().default(false),
          ruleTemplateId: z
            .string()
            .trim()
            .min(1)
            .max(80)
            .default(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL)
            .describe('Rule template ID: "sfv-indoor-futsal", "indoor-hall", or "sfv-outdoor".'),
          generateSchedule: z
            .boolean()
            .default(true)
            .describe('Automatically generate draft groups & placeholder matches (default true).'),
        },
        annotations: WRITE_NON_DESTRUCTIVE_ANNOTATIONS,
      },
      async (args) => {
        try {
          const defaultLabel = `${args.sfvCategory} · ${args.strengthLevels.join(', ')}`;
          const payload = createTournamentBodySchema.parse({
            customName: args.customName ?? defaultLabel,
            sfvCategory: args.sfvCategory,
            strengthLevels: args.strengthLevels,
            date: args.date ?? '',
            startTime: args.startTime ?? '',
            maxTeams: args.maxTeams,
            groupCount: args.groupCount,
            fieldCount: args.fieldCount,
            playersOnPitch: args.playersOnPitch,
            maxSquadSize: args.maxSquadSize,
            withReferee: args.withReferee,
            ...(args.entryFeeChf !== undefined
              ? { entryFeeChf: args.entryFeeChf }
              : {}),
            playingMode: args.playingMode,
            includeLowerPlacementGames: args.includeLowerPlacementGames,
            playTimeMinutes: args.playTimeMinutes,
            pauseMinutes: args.pauseMinutes,
            tiebreakers: [
              'POINTS',
              'GOAL_DIFFERENCE',
              'GOALS_SCORED',
              'HEAD_TO_HEAD',
            ],
            showScoresPublicly: args.showScoresPublicly,
            playerListRequired: args.playerListRequired,
            rules: {
              templateId: args.ruleTemplateId,
              forfeitScore: { winner: 3, loser: 0 },
              overrides: [],
              customRules: [],
            },
          });

          let tournament = await ctx.api.createDraftTournament(
            ctx.bearerToken,
            args.eventId,
            payload as unknown as Record<string, unknown>,
          );

          const tournamentId = String(tournament.id ?? '');
          if (args.generateSchedule && tournamentId) {
            tournament = await ctx.api.generateDraftSchedule(
              ctx.bearerToken,
              tournamentId,
            );
          }

          return toolJson({
            tournament,
            urls: tournamentId
              ? {
                  tournamentManageUrl: deps.urls.organizerTournamentUrl(
                    args.eventId,
                    tournamentId,
                  ),
                  dayPlannerUrl: deps.urls.organizerPlannerUrl(args.eventId),
                }
              : undefined,
          });
        } catch (err) {
          return toolError(err);
        }
      },
    );

    server.registerTool(
      'update_draft_tournament',
      {
        title: 'Update Tournament in Private Draft Event',
        description:
          'Updates format, Day Planner slot (date/startTime), play/pause time, visibility, or rule template of a Tournament inside a PRIVATE draft Event, and optionally regenerates its draft schedule. Strictly rejected on published Events (403 DRAFT_ONLY_SCOPE).',
        inputSchema: {
          tournamentId: z.string().trim().min(1).max(128),
          customName: z.string().trim().min(2).max(120).optional(),
          strengthLevels: z.array(strengthLevelSchema).min(1).max(4).optional(),
          date: z.union([isoDateSchema, z.literal('')]).optional(),
          startTime: z.union([hhmmSchema, z.literal('')]).optional(),
          maxTeams: z.number().int().min(2).max(16).optional(),
          groupCount: z.number().int().min(1).max(4).optional(),
          fieldCount: z.number().int().min(1).max(8).optional(),
          playersOnPitch: playingFormatSchema.optional(),
          maxSquadSize: z.number().int().min(3).max(25).optional(),
          withReferee: z.boolean().optional(),
          entryFeeChf: z.number().min(0).max(200).nullable().optional(),
          playingMode: playingModeSchema.optional(),
          includeLowerPlacementGames: z.boolean().optional(),
          playTimeMinutes: z.number().int().min(5).max(30).optional(),
          pauseMinutes: z.number().int().min(1).max(15).optional(),
          showScoresPublicly: z.boolean().optional(),
          playerListRequired: z.boolean().optional(),
          regenerateSchedule: z
            .boolean()
            .default(true)
            .describe('Regenerate draft schedule after updating (default true).'),
        },
        annotations: WRITE_NON_DESTRUCTIVE_ANNOTATIONS,
      },
      async (args) => {
        try {
          const { tournamentId, regenerateSchedule, ...rest } = args;
          const payload = updateTournamentBodySchema.parse(rest);
          let tournament = await ctx.api.updateDraftTournament(
            ctx.bearerToken,
            tournamentId,
            payload as unknown as Record<string, unknown>,
          );
          if (regenerateSchedule) {
            tournament = await ctx.api.generateDraftSchedule(
              ctx.bearerToken,
              tournamentId,
            );
          }
          return toolJson({ tournament });
        } catch (err) {
          return toolError(err);
        }
      },
    );
  }
}
