import { z } from 'zod';
import {
  CLUB_AND_TEAM_NAME_PATTERN,
  EVENT_TITLE_PATTERN,
  FIELD_MAX_LENGTH,
  hasNoControlOrEmoji,
  INVALID_CLUB_OR_TEAM_NAME_MSG,
  INVALID_EVENT_TITLE_MSG,
  INVALID_TEXT_CHARS_MSG,
} from '../domain/validation.js';

const trimmedEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(FIELD_MAX_LENGTH.email)
  .email();
const isoDateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD');
const hhmmString = z.string().regex(/^\d{2}:\d{2}$/, 'Expected HH:MM');
const clubName = (min: number, max: number = FIELD_MAX_LENGTH.clubName) =>
  z.string().trim().min(min).max(max).regex(CLUB_AND_TEAM_NAME_PATTERN, INVALID_CLUB_OR_TEAM_NAME_MSG);
const eventTitle = (min: number, max: number) =>
  z.string().trim().min(min).max(max).regex(EVENT_TITLE_PATTERN, INVALID_EVENT_TITLE_MSG);
const safeMultilineText = (max: number) =>
  z.string().max(max).refine((v) => hasNoControlOrEmoji(v, max), INVALID_TEXT_CHARS_MSG);

export const sfvRegionalAssociationSchema = z.enum([
  'ACGF',
  'ACVF',
  'AFF',
  'AFV',
  'ANF',
  'AVF',
  'FTC',
  'FVBJ',
  'FVNWS',
  'FVRZ',
  'IFV',
  'OFV',
  'SOFV',
]);

export const sfvCategorySchema = z.enum([
  'JUNIOREN_G',
  'JUNIOREN_F',
  'JUNIOREN_E',
  'JUNIOREN_D7',
  'JUNIOREN_D9',
  'JUNIOREN_C',
  'JUNIOREN_B',
  'JUNIOREN_A',
  'JUNIORINNEN_FF7',
  'JUNIORINNEN_FF9',
  'JUNIORINNEN_FF11',
  'JUNIORINNEN_FF14',
  'JUNIORINNEN_FF17',
  'JUNIORINNEN_FF21',
]);

export const strengthLevelSchema = z.enum([
  'PROMOTION',
  'LEVEL_1',
  'LEVEL_2',
  'LEVEL_3',
  'OPEN',
]);

export const playingModeSchema = z.enum([
  'GROUP_ONLY',
  'GROUP_AND_PLACEMENT',
  'GROUP_AND_KNOCKOUT',
  'GROUP_AND_KNOCKOUT_PLACEMENT',
]);

export const playingFormatSchema = z.enum([
  '4v4',
  '5v5',
  '6v6',
  '7v7',
  '9v9',
  '11v11',
  'SFV',
]);

export const tiebreakerCriterionSchema = z.enum([
  'POINTS',
  'GOAL_DIFFERENCE',
  'GOALS_SCORED',
  'HEAD_TO_HEAD',
  'GOALS_CONCEDED',
]);

const ruleSlugPattern = /^[a-z0-9][a-z0-9_-]*$/;
const safeRuleText = (max: number) =>
  z.string().trim().min(1).max(max).refine((v) => hasNoControlOrEmoji(v, max), INVALID_TEXT_CHARS_MSG);
const optionalSafeRuleText = (max: number) =>
  z.string().trim().max(max).refine((v) => hasNoControlOrEmoji(v, max), INVALID_TEXT_CHARS_MSG).optional();

export const ruleTemplateIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(ruleSlugPattern, 'Expected lowercase slug (a-z, 0-9, -, _)');

export const forfeitScoreSchema = z.object({
  winner: z.number().int().min(1).max(20),
  loser: z.number().int().min(0).max(20),
});

export const eventRuleEntrySchema = z.object({
  id: z.string().trim().min(1).max(64),
  title: safeRuleText(140),
  explanation: safeRuleText(4000),
  enabled: z.boolean(),
  templateKey: z.string().trim().min(1).max(64).optional(),
});

export const eventRegulationsSchema = z.object({
  cancellationAddendum: safeMultilineText(2000).optional(),
  entries: z.array(eventRuleEntrySchema).max(50),
});

export const tournamentRuleOverrideSchema = z.object({
  ruleKey: z.string().trim().min(1).max(64),
  excluded: z.boolean().optional(),
  optionId: z.string().trim().min(1).max(64).optional(),
  title: optionalSafeRuleText(140),
  summary: optionalSafeRuleText(240),
  explanation: optionalSafeRuleText(4000),
});

export const customRuleEntrySchema = z.object({
  id: z.string().trim().min(1).max(64),
  title: safeRuleText(140),
  summary: optionalSafeRuleText(240),
  explanation: safeRuleText(4000),
});

export const tournamentRulesSchema = z.object({
  templateId: ruleTemplateIdSchema,
  templateVersion: z.string().trim().min(1).max(40).optional(),
  forfeitScore: forfeitScoreSchema,
  overrides: z.array(tournamentRuleOverrideSchema).max(50),
  customRules: z.array(customRuleEntrySchema).max(50),
});

const localizedTextSchema = z.object({
  de: z.string().min(1),
}).catchall(z.string().min(1));

export const rawEventRuleTemplateSchema = z.object({
  id: ruleTemplateIdSchema,
  version: z.string().min(1).max(40),
  name: localizedTextSchema,
  entries: z.array(
    z.object({
      key: z.string().min(1).max(64).regex(ruleSlugPattern),
      title: localizedTextSchema,
      explanation: localizedTextSchema,
      defaultEnabled: z.boolean().optional(),
    }),
  ),
});

export const rawTournamentRuleTemplateSchema = z.object({
  id: ruleTemplateIdSchema,
  version: z.string().min(1).max(40),
  name: localizedTextSchema,
  description: localizedTextSchema.optional(),
  externalReference: z
    .object({
      notice: localizedTextSchema.optional(),
      label: localizedTextSchema,
      url: z.string().url(),
    })
    .optional(),
  defaultForfeitScore: forfeitScoreSchema,
  categoryDefaults: z
    .array(
      z.object({
        categories: z.array(sfvCategorySchema).min(1),
        ruleKey: z.string().min(1).max(64),
        excluded: z.boolean().optional(),
        optionId: z.string().min(1).max(64).optional(),
        summary: localizedTextSchema.optional(),
        explanation: localizedTextSchema.optional(),
      }),
    )
    .optional(),
  rules: z.array(
    z
      .object({
        key: z.string().min(1).max(64).regex(ruleSlugPattern),
        title: localizedTextSchema,
        defaultOptionId: z.string().min(1).max(64),
        options: z
          .array(
            z.object({
              id: z.string().min(1).max(64).regex(ruleSlugPattern),
              summary: localizedTextSchema,
              explanation: localizedTextSchema,
            }),
          )
          .min(1),
      })
      .superRefine((rule, ctx) => {
        if (!rule.options.some((opt) => opt.id === rule.defaultOptionId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['defaultOptionId'],
            message: `defaultOptionId "${rule.defaultOptionId}" must match an option in options[]`,
          });
        }
      }),
  ),
});

export const createEventBodySchema = z.object({
  name: eventTitle(2, 140),
  clubName: clubName(2),
  regionalAssociation: sfvRegionalAssociationSchema,
  venue: eventTitle(2, 200),
  description: z.string().trim().max(4000).refine(hasNoControlOrEmoji, INVALID_TEXT_CHARS_MSG).optional(),
  contactEmail: trimmedEmail,
  tournamentDays: z.array(isoDateString).min(1).max(30),
  dayStartTime: hhmmString.default('08:00'),
  dayEndTime: hhmmString.default('19:00'),
  defaultEntryFeeChf: z.number().min(0).max(200).optional(),
});

export const updateEventBodySchema = z.object({
  name: eventTitle(2, 140).optional(),
  clubName: clubName(2).optional(),
  regionalAssociation: sfvRegionalAssociationSchema.optional(),
  venue: eventTitle(2, 200).optional(),
  description: safeMultilineText(4000).optional(),
  contactEmail: trimmedEmail.optional(),
  tournamentDays: z.array(isoDateString).min(1).max(30).optional(),
  dayStartTime: hhmmString.optional(),
  dayEndTime: hhmmString.optional(),
  defaultEntryFeeChf: z.number().min(0).max(200).nullable().optional(),
  regulations: eventRegulationsSchema.optional(),
});

export const publishEventBodySchema = z.object({
  registrationOpensAt: z.string().datetime({ offset: true }).or(
    z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/),
  ),
  registrationClosesAt: z.string().datetime({ offset: true }).or(
    z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/),
  ),
});

export const createOrganizerInvitationBodySchema = z.object({
  email: trimmedEmail,
});

export const cancelReasonBodySchema = z.object({
  reason: z
    .string()
    .trim()
    .max(500)
    .refine((v) => hasNoControlOrEmoji(v, 500), INVALID_TEXT_CHARS_MSG)
    .optional(),
});

export const activityCategoryQuerySchema = z.object({
  category: z
    .enum(['ALL', 'REGISTRATIONS', 'CANCELLATIONS', 'OPERATIONS'])
    .default('ALL'),
});

const tournamentFields = z.object({
  customName: eventTitle(1, 140),
  sfvCategory: sfvCategorySchema,
  strengthLevels: z.array(strengthLevelSchema).min(1),
  date: z.union([isoDateString, z.literal('')]),
  startTime: z.union([hhmmString, z.literal('')]),
  maxTeams: z.number().int().min(2).max(32),
  groupCount: z.number().int().min(1).max(4),
  fieldCount: z.number().int().min(1).max(8),
  playersOnPitch: playingFormatSchema,
  maxSquadSize: z.number().int().min(4).max(30),
  withReferee: z.boolean(),
  entryFeeChf: z.number().min(0).max(200).optional(),
  playingMode: playingModeSchema,
  includeLowerPlacementGames: z.boolean(),
  playTimeMinutes: z.number().int().min(5).max(45),
  pauseMinutes: z.number().int().min(0).max(15),
  tiebreakers: z.array(tiebreakerCriterionSchema).min(1),
  showScoresPublicly: z.boolean(),
  playerListRequired: z.boolean(),
  rules: tournamentRulesSchema,
});

// Zod 4 applies defaults even to keys made optional by partial(). Only creation
// should fill unscheduled dates and times.
export const createTournamentBodySchema = tournamentFields.extend({
  date: tournamentFields.shape.date.default(''),
  startTime: tournamentFields.shape.startTime.default(''),
});

export const updateTournamentBodySchema = tournamentFields
  .omit({ sfvCategory: true, entryFeeChf: true })
  .partial()
  .extend({
    entryFeeChf: z.number().min(0).max(200).nullable().optional(),
    registrationOpen: z.boolean().optional(),
  });
