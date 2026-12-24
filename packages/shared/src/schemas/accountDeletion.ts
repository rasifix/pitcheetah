import { z } from 'zod';

const successorEmail = z.string().trim().toLowerCase().email().max(254);

export const accountDeletionHandoverAssignmentSchema = z.object({
  scopeId: z.string().trim().min(1).max(120),
  role: z.enum(['ORGANIZER', 'TRAINER']),
  successorEmail,
}).strict();

export const createAccountDeletionRequestBodySchema = z.object({
  handovers: z.array(accountDeletionHandoverAssignmentSchema).max(200),
}).strict().superRefine((value, ctx) => {
  const scopes = new Set<string>();
  value.handovers.forEach((handover, index) => {
    const key = `${handover.scopeId}:${handover.role}`;
    if (scopes.has(key)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['handovers', index],
        message: 'Duplicate handover assignment.',
      });
    }
    scopes.add(key);
  });
});

export const updateAccountDeletionHandoverBodySchema = z.object({
  successorEmail,
}).strict();

export const acceptAccountDeletionHandoverBodySchema = z.object({
  requestId: z.string().trim().min(1).max(120),
  handoverId: z.string().trim().min(1).max(120),
}).strict();

export type CreateAccountDeletionRequestBody = z.infer<typeof createAccountDeletionRequestBodySchema>;
