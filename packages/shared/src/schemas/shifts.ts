import { z } from 'zod';
import { isValidShiftTimeWindow } from '../domain/shifts.js';

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
const hhmmRegex = /^\d{2}:\d{2}$/;

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined));

export const shiftTaskCategorySchema = z.enum([
  'SPIELBETRIEB',
  'FESTWIRTSCHAFT',
  'LOGISTIK',
  'SONSTIGES',
]);

export const shiftAssignmentModeSchema = z.enum([
  'OPEN_SELF_SIGNUP',
  'ORGANIZER_ASSIGNED_ONLY',
]);

export const shiftContactSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    phone: optionalTrimmedString(40),
    email: z
      .string()
      .trim()
      .max(160)
      .optional()
      .transform((val) => (val && val.length > 0 ? val.toLowerCase() : undefined))
      .refine(
        (val) => val === undefined || z.string().email().safeParse(val).success,
        { message: 'Ungültige Kontakt-E-Mail-Adresse.' },
      ),
  })
  .strict();

export const updateShiftPlanInputSchema = z
  .object({
    shiftSignupOpen: z.boolean(),
  })
  .strict();

export const shiftTaskInputSchema = z
  .object({
    title: z.string().trim().min(2).max(120),
    category: shiftTaskCategorySchema.optional(),
    location: optionalTrimmedString(200),
    instructions: optionalTrimmedString(2000),
    contact: shiftContactSchema.optional(),
    assignmentMode: shiftAssignmentModeSchema,
    defaultArrivalOffsetMinutes: z.number().int().min(0).max(120).default(15),
  })
  .strict();

export const updateShiftTaskInputSchema = z
  .object({
    title: z.string().trim().min(2).max(120).optional(),
    category: shiftTaskCategorySchema.nullable().optional(),
    location: z.string().trim().max(200).nullable().optional(),
    instructions: z.string().trim().max(2000).nullable().optional(),
    contact: shiftContactSchema.nullable().optional(),
    assignmentMode: shiftAssignmentModeSchema.optional(),
    defaultArrivalOffsetMinutes: z.number().int().min(0).max(120).optional(),
    notifyVolunteers: z.boolean().optional(),
  })
  .strict();

export const shiftItemInputSchema = z
  .object({
    date: z.string().regex(isoDateRegex, 'Datum muss YYYY-MM-DD sein.'),
    startTime: z.string().regex(hhmmRegex, 'Startzeit muss HH:MM sein.'),
    endTime: z.string().regex(hhmmRegex, 'Endzeit muss HH:MM sein.'),
    arrivalTime: z.string().regex(hhmmRegex, 'Eintreffzeit muss HH:MM sein.'),
    headcountNeeded: z.number().int().min(1).max(50),
    tournamentId: optionalTrimmedString(80),
    note: optionalTrimmedString(500),
  })
  .strict()
  .refine(
    (data) => isValidShiftTimeWindow(data.arrivalTime, data.startTime, data.endTime),
    {
      message:
        'Eintreffzeit darf nicht nach der Startzeit liegen und die Endzeit muss nach der Startzeit liegen.',
    },
  );

export const createShiftsInputSchema = z
  .object({
    taskId: z.string().trim().min(1).max(80),
    shifts: z.array(shiftItemInputSchema).min(1).max(24),
  })
  .strict();

export const updateShiftInputSchema = z
  .object({
    date: z.string().regex(isoDateRegex, 'Datum muss YYYY-MM-DD sein.').optional(),
    startTime: z.string().regex(hhmmRegex, 'Startzeit muss HH:MM sein.').optional(),
    endTime: z.string().regex(hhmmRegex, 'Endzeit muss HH:MM sein.').optional(),
    arrivalTime: z.string().regex(hhmmRegex, 'Eintreffzeit muss HH:MM sein.').optional(),
    headcountNeeded: z.number().int().min(1).max(50).optional(),
    tournamentId: z.string().trim().min(1).max(80).nullable().optional(),
    note: z.string().trim().max(500).nullable().optional(),
    notifyVolunteers: z.boolean().optional(),
  })
  .strict();

export const directAssignVolunteerInputSchema = z
  .object({
    volunteerName: z.string().trim().min(2).max(120),
    volunteerEmail: z
      .string()
      .trim()
      .email()
      .max(160)
      .transform((v) => v.toLowerCase()),
    volunteerPhone: optionalTrimmedString(40),
    clubTeamAffiliation: optionalTrimmedString(120),
    allowOverlaps: z.boolean().optional().default(false),
  })
  .strict();

export const volunteerTokenInputSchema = z
  .object({
    token: z.string().trim().min(16).max(256),
  })
  .strict();

export const volunteerSignupInputSchema = z
  .object({
    token: z.string().trim().min(16).max(256),
    shiftIds: z
      .array(z.string().trim().min(1).max(80))
      .min(1)
      .max(12)
      .refine((ids) => new Set(ids).size === ids.length, {
        message: 'Schichten dürfen nicht doppelt ausgewählt werden.',
      }),
    volunteerName: z.string().trim().min(2).max(120),
    volunteerEmail: z
      .string()
      .trim()
      .email()
      .max(160)
      .transform((v) => v.toLowerCase()),
    volunteerPhone: optionalTrimmedString(40),
    clubTeamAffiliation: optionalTrimmedString(120),
    allowOverlaps: z.boolean().optional().default(false),
  })
  .strict();

export const volunteerPersonalShiftConfirmInputSchema = z
  .object({
    token: z.string().trim().min(16).max(256),
    assignmentId: z.string().trim().min(1).max(80),
  })
  .strict();

export const confirmMyShiftInputSchema = z
  .object({
    status: z.literal('CONFIRMED'),
  })
  .strict();

export type UpdateShiftPlanInput = z.input<typeof updateShiftPlanInputSchema>;
export type ShiftTaskInput = z.input<typeof shiftTaskInputSchema>;
export type UpdateShiftTaskInput = z.input<typeof updateShiftTaskInputSchema>;
export type ShiftItemInput = z.input<typeof shiftItemInputSchema>;
export type CreateShiftsInput = z.input<typeof createShiftsInputSchema>;
export type UpdateShiftInput = z.input<typeof updateShiftInputSchema>;
export type DirectAssignVolunteerInput = z.input<typeof directAssignVolunteerInputSchema>;
export type VolunteerSignupInput = z.input<typeof volunteerSignupInputSchema>;
export type VolunteerPersonalShiftConfirmInput = z.input<
  typeof volunteerPersonalShiftConfirmInputSchema
>;
