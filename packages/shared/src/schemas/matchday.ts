import { z } from 'zod';
import {
  CLUB_AND_TEAM_NAME_PATTERN,
  FIELD_MAX_LENGTH,
  INVALID_CLUB_OR_TEAM_NAME_MSG,
} from '../domain/validation.js';

export const scorePairSchema = z.object({
  home: z.number().int().min(0).max(99),
  away: z.number().int().min(0).max(99),
});

export const replaceGroupsBodySchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        name: z
          .string()
          .trim()
          .min(1)
          .max(FIELD_MAX_LENGTH.groupName)
          .regex(CLUB_AND_TEAM_NAME_PATTERN, INVALID_CLUB_OR_TEAM_NAME_MSG),
        teamIds: z.array(z.string().trim().min(1)),
      }),
    )
    .min(1)
    .max(4),
});

export const updateGroupOrderBodySchema = z.object({
  manualRankOrder: z.array(z.string().trim().min(1)).min(2),
});

export const organizerMatchUpdateBodySchema = z
  .object({
    status: z.enum(['SCHEDULED', 'LIVE', 'FINISHED', 'FORFEITED']).optional(),
    regularScore: scorePairSchema.optional(),
    penaltyScore: scorePairSchema.nullable().optional(),
    forfeitedSide: z.enum(['HOME', 'AWAY']).optional(),
  })
  .refine(
    (v) =>
      v.status !== undefined ||
      v.regularScore !== undefined ||
      v.penaltyScore !== undefined ||
      v.forfeitedSide !== undefined,
    { message: 'At least one match field must be provided.' },
  );

export const createDeskSessionBodySchema = z.object({
  eventCode: z.string().trim().min(2).max(32),
  password: z.string().min(4).max(64),
});

export const deskRoundTransitionBodySchema = z.object({
  status: z.enum(['LIVE', 'COMPLETED']),
});

export const deskMatchUpdateBodySchema = z
  .object({
    status: z.enum(['LIVE', 'FINISHED']).optional(),
    regularScore: scorePairSchema.optional(),
    penaltyScore: scorePairSchema.nullable().optional(),
  })
  .refine(
    (v) =>
      v.status !== undefined ||
      v.regularScore !== undefined ||
      v.penaltyScore !== undefined,
    { message: 'At least one match field must be provided.' },
  );
