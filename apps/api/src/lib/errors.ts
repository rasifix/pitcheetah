import type { z } from 'zod';

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'INVALID_CREDENTIALS'
  | 'FORBIDDEN'
  | 'INSUFFICIENT_SCOPE'
  | 'DRAFT_ONLY_SCOPE'
  | 'EMAIL_NOT_VERIFIED'
  | 'NOT_FOUND'
  | 'EMAIL_ALREADY_EXISTS'
  | 'PILOT_ACCESS_REQUIRED'
  | 'INVITATION_ALREADY_PENDING'
  | 'EMAIL_SEND_FAILED'
  | 'INVITATION_EMAIL_MISMATCH'
  | 'INVITATION_EXPIRED_OR_USED'
  | 'TOURNAMENT_FULL'
  | 'INVALID_STATE_TRANSITION'
  | 'ROUND_LOCKED'
  | 'PENALTY_SCORE_REQUIRED'
  | 'KICKOFF_LOCKED'
  | 'PLAYER_LIST_DISABLED'
  | 'ACCOUNT_DELETION_PENDING'
  | 'ROLE_HANDOVER_REQUIRED'
  | 'LAST_PLATFORM_ADMIN'
  | 'SUCCESSOR_NOT_ELIGIBLE'
  | 'RECEIPT_UNAVAILABLE'
  | 'SURVEY_ALREADY_SUBMITTED'
  | 'SURVEY_CLOSED'
  | 'SHIFT_FULL'
  | 'SHIFT_CAPACITY_CONFLICT'
  | 'SHIFT_TIME_OVERLAP'
  | 'SHIFT_VERIFICATION_EXPIRED'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR';

export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: ApiErrorCode;
  readonly details?: Record<string, unknown>;

  constructor(
    statusCode: number,
    code: ApiErrorCode,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  toEnvelope() {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.details ? { details: this.details } : {}),
      },
    };
  }
}

export function parseWithSchema<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  input: unknown,
): z.output<TSchema> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Ungültige Eingabedaten.', {
      issues: result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }
  return result.data;
}
