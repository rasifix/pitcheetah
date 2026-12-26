import { z } from 'zod';
import {
  CLUB_AND_TEAM_NAME_PATTERN,
  EVENT_TITLE_PATTERN,
  FIELD_MAX_LENGTH,
  hasNoControlOrEmoji,
  INVALID_CLUB_OR_TEAM_NAME_MSG,
  INVALID_EVENT_TITLE_MSG,
  INVALID_PERSON_NAME_MSG,
  INVALID_PHONE_MSG,
  INVALID_TEXT_CHARS_MSG,
  PERSON_NAME_PATTERN,
  PHONE_PATTERN,
} from '../domain/validation.js';

const trimmedEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(FIELD_MAX_LENGTH.email)
  .email();
const isoDateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD');
const hhmmString = z.string().regex(/^\d{2}:\d{2}$/, 'Expected HH:MM');
const personName = (min: number, max: number) =>
  z.string().trim().min(min).max(max).regex(PERSON_NAME_PATTERN, INVALID_PERSON_NAME_MSG);
const clubName = (min: number, max: number = FIELD_MAX_LENGTH.clubName) =>
  z.string().trim().min(min).max(max).regex(CLUB_AND_TEAM_NAME_PATTERN, INVALID_CLUB_OR_TEAM_NAME_MSG);
const optionalTeamSuffix = z
  .string()
  .trim()
  .max(FIELD_MAX_LENGTH.teamSuffix)
  .refine(
    (v) => v === '' || CLUB_AND_TEAM_NAME_PATTERN.test(v),
    INVALID_CLUB_OR_TEAM_NAME_MSG,
  )
  .optional();
const eventTitle = (min: number, max: number) =>
  z.string().trim().min(min).max(max).regex(EVENT_TITLE_PATTERN, INVALID_EVENT_TITLE_MSG);
const requiredPhone = z
  .string()
  .trim()
  .min(5)
  .max(FIELD_MAX_LENGTH.phone)
  .regex(PHONE_PATTERN, INVALID_PHONE_MSG);
const optionalPhone = z
  .string()
  .trim()
  .max(FIELD_MAX_LENGTH.phone)
  .refine((v) => v === '' || PHONE_PATTERN.test(v), INVALID_PHONE_MSG)
  .optional();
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

export const rulePresetIdSchema = z.enum([
  'SFV_INDOOR_FUTSAL',
  'SFV_INDOOR_HALL',
  'SFV_OUTDOOR',
  'KINDERFUSSBALL',
]);

export const teamRegistrationStatusSchema = z.enum([
  'PENDING',
  'WAITLISTED',
  'CONFIRMED',
  'PAID',
  'CANCELLED',
  'NO_SHOW',
]);

export const playerInputSchema = z.object({
  firstName: personName(1, 80),
  lastName: personName(1, 80),
  dateOfBirth: isoDateString,
  jerseyNumber: z.number().int().min(1).max(99),
});

export const privatePlayerSchema = playerInputSchema.extend({
  id: z.string().trim().min(1).max(80),
});

export const playerListItemInputSchema = playerInputSchema.extend({
  id: z.string().trim().min(1).max(80).optional(),
});

export const updatePlayerBodySchema = z
  .object({
    firstName: personName(1, 80).optional(),
    lastName: personName(1, 80).optional(),
    dateOfBirth: isoDateString.optional(),
    jerseyNumber: z.number().int().min(1).max(99).optional(),
  })
  .refine(
    (v) =>
      v.firstName !== undefined ||
      v.lastName !== undefined ||
      v.dateOfBirth !== undefined ||
      v.jerseyNumber !== undefined,
    { message: 'At least one player field must be provided.' },
  );

export const createTrainerTeamBodySchema = z.object({
  clubName: clubName(1),
  teamSuffix: optionalTeamSuffix,
  sfvCategory: sfvCategorySchema,
});

export const updateTrainerTeamBodySchema = z
  .object({
    clubName: clubName(1).optional(),
    teamSuffix: optionalTeamSuffix,
    sfvCategory: sfvCategorySchema.optional(),
  })
  .refine(
    (v) =>
      v.clubName !== undefined ||
      v.teamSuffix !== undefined ||
      v.sfvCategory !== undefined,
    { message: 'At least one team field must be provided.' },
  );

export const teamCoachInputSchema = z.object({
  trainerName: personName(2, 120),
  trainerEmail: trimmedEmail,
  trainerPhone: requiredPhone,
});

export const submitEventRegistrationsBodySchema = z.object({
  trainerName: personName(2, 120),
  trainerEmail: trimmedEmail,
  trainerPhone: requiredPhone,
  teams: z
    .array(
      z.object({
        tournamentId: z.string().trim().min(1),
        clubName: clubName(1),
        teamSuffix: optionalTeamSuffix,
        trainerName: personName(2, 120).optional(),
        trainerEmail: trimmedEmail.optional(),
        trainerPhone: requiredPhone.optional(),
      }),
    )
    .min(1)
    .max(10),
});

export const replacePlayersBodySchema = z.object({
  items: z.array(playerListItemInputSchema).max(60),
});

export const eventRegulationsSchema = z.object({
  shinGuardsMandatory: z.boolean(),
  oneTeamPerPlayerInCategory: z.boolean(),
  maxCoachesOnBench: z.number().int().min(1).max(5),
  noSmokingInVenue: z.boolean(),
  noFoodInPlayingArea: z.boolean(),
  cancellationPolicyText: safeMultilineText(2000),
  liabilityDisclaimerText: safeMultilineText(2000),
  awardsPolicyText: safeMultilineText(2000),
  customNotes: safeMultilineText(4000).optional(),
});

export const tournamentRulesSchema = z.object({
  presetId: rulePresetIdSchema,
  offside: z.boolean(),
  backPassRule: z.boolean(),
  sidelines: z.enum(['KICK_IN', 'THROW_IN', 'DRIBBLE_IN', 'BOARDS_NO_OUT']),
  substitutions: z.enum(['FLYING', 'STOPPAGES']),
  goalkeeperDistribution: z.enum(['OWN_HALF_FIRST', 'ANYWHERE']),
  goalScoringZone: z.enum(['OPPONENT_HALF_ONLY', 'ANYWHERE']),
  slidingTackles: z.enum(['FORBIDDEN', 'ALLOWED']),
  freeKicks: z.enum(['DIRECT_EXCEPT_BACKPASS', 'ALL_INDIRECT']),
  restarts: z.enum(['ALL_INDIRECT_5M', 'STANDARD']),
  ceilingHit: z.enum([
    'INDIRECT_FREE_KICK_HALFWAY',
    'INDIRECT_FREE_KICK',
    'NOT_APPLICABLE',
  ]),
  ballType: z.enum(['FUTSAL', 'SIZE_3', 'SIZE_4', 'SIZE_5']),
  penaltyKickersCount: z.number().int().min(1).max(11),
  forfeitScore: z.object({
    winner: z.number().int().min(1).max(20),
    loser: z.number().int().min(0).max(20),
  }),
  yellowCardMinutes: z.number().int().min(0).max(15),
  redCardSanction: z.enum(['WHOLE_TOURNAMENT', 'REST_OF_MATCH']),
  customNotes: safeMultilineText(4000).optional(),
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
  defaultEntryFeeChf: z.number().min(0).max(5000).optional(),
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
  defaultEntryFeeChf: z.number().min(0).max(5000).optional(),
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

export const activityCategoryQuerySchema = z.object({
  category: z
    .enum(['ALL', 'REGISTRATIONS', 'CANCELLATIONS', 'OPERATIONS'])
    .default('ALL'),
});

export const createTournamentBodySchema = z.object({
  customName: eventTitle(1, 140),
  sfvCategory: sfvCategorySchema,
  strengthLevels: z.array(strengthLevelSchema).min(1),
  date: z.union([isoDateString, z.literal('')]).default(''),
  startTime: z.union([hhmmString, z.literal('')]).default(''),
  maxTeams: z.number().int().min(2).max(32),
  groupCount: z.number().int().min(1).max(4),
  fieldCount: z.number().int().min(1).max(8),
  playersOnPitch: playingFormatSchema,
  maxSquadSize: z.number().int().min(4).max(30),
  withReferee: z.boolean(),
  entryFeeChf: z.number().min(0).max(5000).optional(),
  playingMode: playingModeSchema,
  includeLowerPlacementGames: z.boolean(),
  playTimeMinutes: z.number().int().min(5).max(45),
  pauseMinutes: z.number().int().min(0).max(15),
  tiebreakers: z.array(tiebreakerCriterionSchema).min(1),
  showScoresPublicly: z.boolean(),
  playerListRequired: z.boolean(),
  rules: tournamentRulesSchema,
});

export const updateTournamentBodySchema = createTournamentBodySchema
  .partial()
  .extend({
    registrationOpen: z.boolean().optional(),
  });

export const manualRegistrationBodySchema = z.object({
  clubName: clubName(1),
  teamSuffix: optionalTeamSuffix,
  trainerName: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === '' || PERSON_NAME_PATTERN.test(v), INVALID_PERSON_NAME_MSG)
    .optional(),
  trainerEmail: trimmedEmail.optional(),
  trainerPhone: optionalPhone,
  status: z.enum(['PENDING', 'CONFIRMED', 'PAID', 'WAITLISTED']),
});

export const organizerUpdateRegistrationBodySchema = z
  .object({
    status: teamRegistrationStatusSchema.optional(),
    trainerName: personName(2, 120).optional(),
    trainerEmail: trimmedEmail.optional(),
    trainerPhone: requiredPhone.optional(),
  })
  .refine(
    (v) =>
      v.status !== undefined ||
      v.trainerName !== undefined ||
      v.trainerEmail !== undefined ||
      v.trainerPhone !== undefined,
    { message: 'At least one registration field must be provided.' },
  );

export const batchConfirmRegistrationsBodySchema = z
  .object({
    registrationIds: z
      .array(z.string().trim().min(1))
      .min(1)
      .max(200)
      .refine((ids) => new Set(ids).size === ids.length, {
        message: 'Registration IDs must be unique.',
      }),
  })
  .strict();
