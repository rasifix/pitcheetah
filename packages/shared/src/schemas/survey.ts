import { z } from 'zod';
import {
  hasNoControlOrEmoji,
  INVALID_TEXT_CHARS_MSG,
} from '../domain/validation.js';
import { MAX_SURVEY_CUSTOM_QUESTIONS } from '../domain/survey.js';

const safeText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((v) => hasNoControlOrEmoji(v, max), INVALID_TEXT_CHARS_MSG);

const ratingSchema = z.number().int().min(1).max(5);

export const surveyCustomQuestionTypeSchema = z.enum(['RATING_1_5', 'TEXT']);
export const surveyReturnIntentSchema = z.enum(['YES', 'MAYBE', 'NO']);

export const surveyDefaultQuestionsConfigSchema = z
  .object({
    overallSatisfaction: z.literal(true),
    communicationAndRegistration: z.boolean(),
    scheduleAndWaitingTimes: z.boolean(),
    playingFormatAndFields: z.boolean(),
    refereeingAndFairPlay: z.boolean(),
    cateringAndHospitality: z.boolean(),
    returnNextYear: z.boolean(),
    whatWentWell: z.boolean(),
    whatCanImprove: z.boolean(),
  })
  .strict();

export const surveyCustomQuestionInputSchema = z
  .object({
    id: z.string().trim().min(1).max(64).optional(),
    type: surveyCustomQuestionTypeSchema,
    prompt: safeText(200).pipe(z.string().min(2)),
  })
  .strict();

export const surveyConfigInputSchema = z
  .object({
    defaultQuestions: surveyDefaultQuestionsConfigSchema,
    customQuestions: z
      .array(surveyCustomQuestionInputSchema)
      .max(MAX_SURVEY_CUSTOM_QUESTIONS),
  })
  .strict();

export const closeSurveyInputSchema = z
  .object({
    status: z.literal('CLOSED'),
  })
  .strict();

export const surveyInvitationPreviewInputSchema = z
  .object({
    token: z.string().trim().min(16).max(256),
  })
  .strict();

export const surveyCustomAnswerInputSchema = z
  .object({
    questionId: z.string().trim().min(1).max(64),
    rating: ratingSchema.optional(),
    text: safeText(2000).optional(),
  })
  .strict();

export const surveyFollowUpContactInputSchema = z
  .object({
    name: safeText(120).optional(),
    email: z.string().trim().max(160).email().optional().or(z.literal('')),
  })
  .strict();

export const submitSurveyResponseInputSchema = z
  .object({
    token: z.string().trim().min(16).max(256),
    tournamentIds: z.array(z.string().trim().min(1)).min(1).max(32).optional(),
    overallSatisfaction: ratingSchema,
    communicationAndRegistration: ratingSchema.optional(),
    scheduleAndWaitingTimes: ratingSchema.optional(),
    playingFormatAndFields: ratingSchema.optional(),
    refereeingAndFairPlay: ratingSchema.optional(),
    cateringAndHospitality: ratingSchema.optional(),
    returnNextYear: surveyReturnIntentSchema.optional(),
    whatWentWell: safeText(2000).optional(),
    whatCanImprove: safeText(2000).optional(),
    customAnswers: z
      .array(surveyCustomAnswerInputSchema)
      .max(MAX_SURVEY_CUSTOM_QUESTIONS)
      .optional(),
    followUpContact: surveyFollowUpContactInputSchema.optional(),
  })
  .strict();

export type SurveyConfigInputDto = z.infer<typeof surveyConfigInputSchema>;
export type CloseSurveyInputDto = z.infer<typeof closeSurveyInputSchema>;
export type SurveyInvitationPreviewInputDto = z.infer<
  typeof surveyInvitationPreviewInputSchema
>;
export type SubmitSurveyResponseInputDto = z.infer<
  typeof submitSurveyResponseInputSchema
>;
