import { z } from 'zod';
import {
  CLUB_AND_TEAM_NAME_PATTERN,
  FIELD_MAX_LENGTH,
  INVALID_CLUB_OR_TEAM_NAME_MSG,
  INVALID_PERSON_NAME_MSG,
  INVALID_PHONE_MSG,
  PERSON_NAME_PATTERN,
  PHONE_PATTERN,
} from '../domain/validation.js';
import { sfvCategorySchema } from './events.js';

const trimmedEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(FIELD_MAX_LENGTH.email)
  .email();
const isoDateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD');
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
    refundProcessed: z.boolean().optional(),
  })
  .refine(
    (v) =>
      v.status !== undefined ||
      v.trainerName !== undefined ||
      v.trainerEmail !== undefined ||
      v.trainerPhone !== undefined ||
      v.refundProcessed !== undefined,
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
