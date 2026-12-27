import { z } from 'zod';
import {
  evaluatePasswordStrength,
  getPasswordIssueMessageDe,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from '../domain/password.js';
import {
  CLUB_AND_TEAM_NAME_PATTERN,
  FIELD_MAX_LENGTH,
  INVALID_CLUB_OR_TEAM_NAME_MSG,
  INVALID_PERSON_NAME_MSG,
  INVALID_PHONE_MSG,
  PERSON_NAME_PATTERN,
  PHONE_PATTERN,
} from '../domain/validation.js';

const trimmedEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(FIELD_MAX_LENGTH.email)
  .email();
const personNamePart = z
  .string()
  .trim()
  .min(1)
  .max(FIELD_MAX_LENGTH.personNamePart)
  .regex(PERSON_NAME_PATTERN, INVALID_PERSON_NAME_MSG);
const optionalPhone = z
  .string()
  .trim()
  .max(FIELD_MAX_LENGTH.phone)
  .refine((v) => v === '' || PHONE_PATTERN.test(v), INVALID_PHONE_MSG)
  .optional();
const optionalClubName = z
  .string()
  .trim()
  .max(FIELD_MAX_LENGTH.clubName)
  .refine(
    (v) => v === '' || CLUB_AND_TEAM_NAME_PATTERN.test(v),
    INVALID_CLUB_OR_TEAM_NAME_MSG,
  )
  .optional();
const optionalClubSfvClubNumber = z
  .string()
  .trim()
  .refine((value) => value === '' || /^\d{1,6}$/.test(value), {
    message: 'SFV club number must contain 1 to 6 digits.',
  })
  .optional();

export const strongPasswordSchema = z
  .string()
  .min(
    MIN_PASSWORD_LENGTH,
    `Das Passwort muss mindestens ${MIN_PASSWORD_LENGTH} Zeichen lang sein.`,
  )
  .max(MAX_PASSWORD_LENGTH)
  .superRefine((val, ctx) => {
    const { issues } = evaluatePasswordStrength(val);
    for (const issue of issues) {
      if (issue === 'too_short' || issue === 'too_long') continue;
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: getPasswordIssueMessageDe(issue),
      });
    }
  });

export const createUserBodySchema = z
  .object({
    firstName: personNamePart,
    lastName: personNamePart,
    email: trimmedEmail,
    password: strongPasswordSchema,
    phone: optionalPhone,
    defaultClubName: optionalClubName,
    defaultClubSfvClubNumber: optionalClubSfvClubNumber,
    invitationToken: z.string().trim().min(16).optional(),
    pilotInvitationToken: z.string().trim().min(16).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.invitationToken && val.pilotInvitationToken) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['pilotInvitationToken'],
        message: 'Only one invitation token can be redeemed at a time.',
      });
    }
    const { issues } = evaluatePasswordStrength(val.password, {
      firstName: val.firstName,
      lastName: val.lastName,
      email: val.email,
    });
    if (issues.includes('contains_personal_info')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['password'],
        message: getPasswordIssueMessageDe('contains_personal_info'),
      });
    }
  });

export const updateUserProfileBodySchema = z
  .object({
    firstName: personNamePart.optional(),
    lastName: personNamePart.optional(),
    phone: optionalPhone,
    defaultClubName: optionalClubName,
    defaultClubSfvClubNumber: optionalClubSfvClubNumber,
  })
  .refine(
    (v) =>
      v.firstName !== undefined ||
      v.lastName !== undefined ||
      v.phone !== undefined ||
      v.defaultClubName !== undefined ||
      v.defaultClubSfvClubNumber !== undefined,
    { message: 'At least one profile field must be provided.' },
  );

export const createSessionBodySchema = z.object({
  email: trimmedEmail,
  password: z.string().min(1),
});

export const emailVerificationPurposeSchema = z.enum([
  'ACCOUNT',
  'EVENT_CONTACT',
  'TEAM_COACH',
]);

export const createEmailVerificationRequestBodySchema = z
  .object({
    purpose: emailVerificationPurposeSchema,
    targetId: z.string().trim().min(1).optional(),
  })
  .refine(
    (v) => v.purpose === 'ACCOUNT' || Boolean(v.targetId),
    {
      message: 'targetId is required for EVENT_CONTACT and TEAM_COACH.',
      path: ['targetId'],
    },
  );

export const confirmEmailVerificationBodySchema = z.object({
  token: z.string().trim().min(16),
});

export const createPasswordResetRequestBodySchema = z.object({
  email: trimmedEmail,
});

export const createPasswordResetBodySchema = z.object({
  token: z.string().trim().min(16),
  newPassword: strongPasswordSchema,
});

export const invitationTokenBodySchema = z.object({
  token: z.string().trim().min(16),
});

export interface AuthUserDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  name: string;
  phone?: string;
  defaultClubName?: string;
  defaultClubSfvClubNumber?: string;
  emailVerified: boolean;
  platformAdmin: boolean;
  canCreateEvents: boolean;
}

export type EmailVerificationPurpose = z.infer<
  typeof emailVerificationPurposeSchema
>;
export type CreateUserBody = z.infer<typeof createUserBodySchema>;
export type UpdateUserProfileBody = z.infer<typeof updateUserProfileBodySchema>;
export type CreateSessionBody = z.infer<typeof createSessionBodySchema>;
export type CreateEmailVerificationRequestBody = z.infer<
  typeof createEmailVerificationRequestBodySchema
>;
export type ConfirmEmailVerificationBody = z.infer<
  typeof confirmEmailVerificationBodySchema
>;
export type CreatePasswordResetRequestBody = z.infer<
  typeof createPasswordResetRequestBodySchema
>;
export type CreatePasswordResetBody = z.infer<
  typeof createPasswordResetBodySchema
>;
export type InvitationTokenBody = z.infer<typeof invitationTokenBodySchema>;
