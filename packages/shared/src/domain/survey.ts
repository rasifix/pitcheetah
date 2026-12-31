import type {
  RegistrationStatus,
  SfvCategory,
  StrengthLevel,
  TeamRegistrationStatus,
} from './types.js';

export type SurveyStatus = 'DRAFT' | 'OPEN' | 'CLOSED';
export type SurveyReturnIntent = 'YES' | 'MAYBE' | 'NO';
export type SurveyCustomQuestionType = 'RATING_1_5' | 'TEXT';

export const SURVEY_WINDOW_DAYS = 14;
export const SURVEY_WINDOW_MS = SURVEY_WINDOW_DAYS * 24 * 60 * 60 * 1000;
export const MAX_SURVEY_CUSTOM_QUESTIONS = 3;

export const SURVEY_DEFAULT_RATING_KEYS = [
  'overallSatisfaction',
  'communicationAndRegistration',
  'scheduleAndWaitingTimes',
  'playingFormatAndFields',
  'refereeingAndFairPlay',
  'cateringAndHospitality',
] as const;

export type SurveyDefaultRatingKey = (typeof SURVEY_DEFAULT_RATING_KEYS)[number];
export type SurveyOptionalRatingKey = Exclude<SurveyDefaultRatingKey, 'overallSatisfaction'>;

export interface SurveyDefaultQuestionsConfig {
  overallSatisfaction: true;
  communicationAndRegistration: boolean;
  scheduleAndWaitingTimes: boolean;
  playingFormatAndFields: boolean;
  refereeingAndFairPlay: boolean;
  cateringAndHospitality: boolean;
  returnNextYear: boolean;
  whatWentWell: boolean;
  whatCanImprove: boolean;
}

export interface SurveyCustomQuestionInput {
  id?: string;
  type: SurveyCustomQuestionType;
  prompt: string;
}

export interface SurveyCustomQuestion {
  id: string;
  type: SurveyCustomQuestionType;
  prompt: string;
}

export interface SurveyConfigInput {
  defaultQuestions: SurveyDefaultQuestionsConfig;
  customQuestions: SurveyCustomQuestionInput[];
}

export interface SurveyConfig {
  defaultQuestions: SurveyDefaultQuestionsConfig;
  customQuestions: SurveyCustomQuestion[];
}

export interface SurveyEligibility {
  allTournamentsFinished: boolean;
  activeTournamentsCount: number;
  finishedTournamentsCount: number;
  eligibleCoachCount: number;
  unverifiedCoachCount: number;
  canSend: boolean;
}

export interface SurveyRatingAggregate {
  count: number;
  average: number | null;
  distribution: [number, number, number, number, number];
}

export interface SurveyReturnIntentAggregate {
  yes: number;
  maybe: number;
  no: number;
  total: number;
}

export interface SurveyCommentItem {
  text: string;
  tournamentIds: string[];
}

export interface SurveyCustomQuestionAggregate {
  questionId: string;
  type: SurveyCustomQuestionType;
  prompt: string;
  rating?: SurveyRatingAggregate;
  answers?: SurveyCommentItem[];
}

export interface SurveyAggregateBlock {
  responseCount: number;
  overallSatisfaction: SurveyRatingAggregate;
  communicationAndRegistration?: SurveyRatingAggregate;
  scheduleAndWaitingTimes?: SurveyRatingAggregate;
  playingFormatAndFields?: SurveyRatingAggregate;
  refereeingAndFairPlay?: SurveyRatingAggregate;
  cateringAndHospitality?: SurveyRatingAggregate;
  returnNextYear?: SurveyReturnIntentAggregate;
  whatWentWell: SurveyCommentItem[];
  whatCanImprove: SurveyCommentItem[];
  customQuestions: SurveyCustomQuestionAggregate[];
}

export interface SurveyTournamentMeta {
  id: string;
  customName: string;
  sfvCategory: SfvCategory;
  strengthLevels: StrengthLevel[];
  date: string;
  startTime?: string;
  registrationStatus: RegistrationStatus;
}

export interface SurveyTournamentBreakdown {
  tournamentId: string;
  customName: string;
  sfvCategory: SfvCategory;
  strengthLevels: StrengthLevel[];
  date: string;
  aggregate: SurveyAggregateBlock;
}

export interface SurveyFollowUpContact {
  name?: string;
  email?: string;
}

export interface SurveyFollowUpContactEntry {
  name?: string;
  email?: string;
  tournamentIds: string[];
}

export interface SurveyCustomAnswer {
  questionId: string;
  rating?: number;
  text?: string;
}

export interface AnonymousSurveyResponseExport {
  tournamentIds: string[];
  overallSatisfaction: number;
  communicationAndRegistration?: number;
  scheduleAndWaitingTimes?: number;
  playingFormatAndFields?: number;
  refereeingAndFairPlay?: number;
  cateringAndHospitality?: number;
  returnNextYear?: SurveyReturnIntent;
  whatWentWell?: string;
  whatCanImprove?: string;
  customAnswers: SurveyCustomAnswer[];
  followUpContact?: SurveyFollowUpContact;
}

export interface SurveyResponseRecord extends AnonymousSurveyResponseExport {
  id: string;
  eventId: string;
}

export interface SurveyDebriefSummary {
  responseCount: number;
  responseRate: number;
  overall: SurveyAggregateBlock;
  byTournament: SurveyTournamentBreakdown[];
  followUpContacts: SurveyFollowUpContactEntry[];
  responses: AnonymousSurveyResponseExport[];
}

export interface OrganizerEventSurveyView {
  eventId: string;
  status: SurveyStatus;
  config: SurveyConfig;
  eligibility: SurveyEligibility;
  sentAt?: string;
  closesAt?: string;
  closedAt?: string;
  purgedAt?: string;
  invitedCount: number;
  submittedCount: number;
  summary?: SurveyDebriefSummary;
}

export interface SurveyInvitationPreviewEvent {
  name: string;
  clubName: string;
  venue: string;
  startDate: string;
  endDate: string;
}

export interface SurveyInvitationPreviewTournament {
  id: string;
  customName: string;
  sfvCategory: SfvCategory;
  strengthLevels: StrengthLevel[];
  date: string;
}

export interface SurveyInvitationPreview {
  state: 'OPEN' | 'ALREADY_SUBMITTED' | 'CLOSED';
  event: SurveyInvitationPreviewEvent;
  closesAt?: string;
  eligibleTournaments?: SurveyInvitationPreviewTournament[];
  config?: SurveyConfig;
}

export interface SurveyEligibleCoachRecipient {
  email: string;
  eligibleTournamentIds: string[];
}

export interface SurveyEligibilityRegistration {
  tournamentId: string;
  status: TeamRegistrationStatus;
  trainerEmail: string;
  trainerEmailVerified: boolean;
}

export function createDefaultSurveyQuestionsConfig(): SurveyDefaultQuestionsConfig {
  return {
    overallSatisfaction: true,
    communicationAndRegistration: true,
    scheduleAndWaitingTimes: true,
    playingFormatAndFields: true,
    refereeingAndFairPlay: true,
    cateringAndHospitality: true,
    returnNextYear: true,
    whatWentWell: true,
    whatCanImprove: true,
  };
}

export function createDefaultSurveyConfig(): SurveyConfig {
  return {
    defaultQuestions: createDefaultSurveyQuestionsConfig(),
    customQuestions: [],
  };
}

export function computeSurveyClosesAt(sentAtIso: string): string {
  const sentMs = Date.parse(sentAtIso);
  if (Number.isNaN(sentMs)) {
    throw new Error(`Invalid sentAt timestamp: ${sentAtIso}`);
  }
  return new Date(sentMs + SURVEY_WINDOW_MS).toISOString();
}

export function getEffectiveSurveyStatus(
  survey: { status: SurveyStatus; closesAt?: string; closedAt?: string },
  nowIso: string = new Date().toISOString(),
): { status: SurveyStatus; closedAt?: string; autoClosed: boolean } {
  if (survey.status === 'OPEN' && survey.closesAt) {
    const nowMs = Date.parse(nowIso);
    const closesMs = Date.parse(survey.closesAt);
    if (!Number.isNaN(nowMs) && !Number.isNaN(closesMs) && nowMs >= closesMs) {
      return {
        status: 'CLOSED',
        closedAt: survey.closedAt ?? survey.closesAt,
        autoClosed: true,
      };
    }
  }
  return {
    status: survey.status,
    ...(survey.closedAt ? { closedAt: survey.closedAt } : {}),
    autoClosed: false,
  };
}

function compareTournamentsForSurvey(
  a: Pick<SurveyTournamentMeta, 'date' | 'startTime' | 'customName' | 'id'>,
  b: Pick<SurveyTournamentMeta, 'date' | 'startTime' | 'customName' | 'id'>,
): number {
  const dateDiff = (a.date || '').localeCompare(b.date || '');
  if (dateDiff !== 0) return dateDiff;
  const timeDiff = (a.startTime || '').localeCompare(b.startTime || '');
  if (timeDiff !== 0) return timeDiff;
  const nameDiff = a.customName.localeCompare(b.customName);
  if (nameDiff !== 0) return nameDiff;
  return a.id.localeCompare(b.id);
}

/**
 * Computes deduplicated verified coach recipients and Event send-eligibility
 * according to UC-30:
 * - Event must be published and have >= 1 non-cancelled Tournament
 * - All non-cancelled Tournaments must be FINISHED
 * - Participating registrations are CONFIRMED or PAID (excluding NO_SHOW, CANCELLED, PENDING, WAITLISTED)
 * - Only verified assigned coach emails (trainerEmailVerified === true) are eligible
 * - Deduplicated by normalized lowercase email (1 email per coach across the Event)
 */
export function computeSurveyRecipientsAndEligibility(params: {
  eventPublished: boolean;
  surveyStatus: SurveyStatus;
  tournaments: SurveyTournamentMeta[];
  registrations: SurveyEligibilityRegistration[];
}): {
  eligibility: SurveyEligibility;
  recipients: SurveyEligibleCoachRecipient[];
} {
  const sortedActive = params.tournaments
    .filter((t) => t.registrationStatus !== 'CANCELLED')
    .sort(compareTournamentsForSurvey);

  const finishedTournaments = sortedActive.filter(
    (t) => t.registrationStatus === 'FINISHED',
  );
  const finishedOrder = new Map<string, number>();
  finishedTournaments.forEach((t, idx) => finishedOrder.set(t.id, idx));

  const verifiedByEmail = new Map<string, Set<string>>();
  const unverifiedEmails = new Set<string>();

  for (const reg of params.registrations) {
    if (!finishedOrder.has(reg.tournamentId)) continue;
    if (reg.status !== 'CONFIRMED' && reg.status !== 'PAID') continue;
    const email = reg.trainerEmail.trim().toLowerCase();
    if (!email) continue;
    if (reg.trainerEmailVerified) {
      let set = verifiedByEmail.get(email);
      if (!set) {
        set = new Set<string>();
        verifiedByEmail.set(email, set);
      }
      set.add(reg.tournamentId);
    } else {
      unverifiedEmails.add(email);
    }
  }

  for (const email of verifiedByEmail.keys()) {
    unverifiedEmails.delete(email);
  }

  const recipients: SurveyEligibleCoachRecipient[] = [...verifiedByEmail.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([email, tournamentIdSet]) => ({
      email,
      eligibleTournamentIds: [...tournamentIdSet].sort(
        (a, b) => (finishedOrder.get(a) ?? 0) - (finishedOrder.get(b) ?? 0),
      ),
    }));

  const activeTournamentsCount = sortedActive.length;
  const finishedTournamentsCount = finishedTournaments.length;
  const allTournamentsFinished =
    activeTournamentsCount > 0 && finishedTournamentsCount === activeTournamentsCount;

  const canSend =
    params.surveyStatus === 'DRAFT' &&
    params.eventPublished &&
    allTournamentsFinished &&
    recipients.length > 0;

  return {
    eligibility: {
      allTournamentsFinished,
      activeTournamentsCount,
      finishedTournamentsCount,
      eligibleCoachCount: recipients.length,
      unverifiedCoachCount: unverifiedEmails.size,
      canSend,
    },
    recipients,
  };
}

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

function computeRatingAggregate(values: number[]): SurveyRatingAggregate {
  const distribution: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  let sum = 0;
  let count = 0;
  for (const value of values) {
    if (Number.isInteger(value) && value >= 1 && value <= 5) {
      distribution[value - 1] += 1;
      sum += value;
      count += 1;
    }
  }
  return {
    count,
    average: count > 0 ? roundToTwo(sum / count) : null,
    distribution,
  };
}

function computeReturnIntentAggregate(
  values: Array<SurveyReturnIntent | undefined>,
): SurveyReturnIntentAggregate {
  let yes = 0;
  let maybe = 0;
  let no = 0;
  for (const v of values) {
    if (v === 'YES') yes += 1;
    else if (v === 'MAYBE') maybe += 1;
    else if (v === 'NO') no += 1;
  }
  return { yes, maybe, no, total: yes + maybe + no };
}

function aggregateBlock(
  config: SurveyConfig,
  responses: AnonymousSurveyResponseExport[],
): SurveyAggregateBlock {
  const dq = config.defaultQuestions;
  const block: SurveyAggregateBlock = {
    responseCount: responses.length,
    overallSatisfaction: computeRatingAggregate(
      responses.map((r) => r.overallSatisfaction),
    ),
    whatWentWell: dq.whatWentWell
      ? responses
          .filter((r) => Boolean(r.whatWentWell && r.whatWentWell.trim()))
          .map((r) => ({
            text: r.whatWentWell!.trim(),
            tournamentIds: [...r.tournamentIds],
          }))
      : [],
    whatCanImprove: dq.whatCanImprove
      ? responses
          .filter((r) => Boolean(r.whatCanImprove && r.whatCanImprove.trim()))
          .map((r) => ({
            text: r.whatCanImprove!.trim(),
            tournamentIds: [...r.tournamentIds],
          }))
      : [],
    customQuestions: config.customQuestions.map((q) => {
      if (q.type === 'RATING_1_5') {
        const ratings = responses
          .map((r) => r.customAnswers.find((a) => a.questionId === q.id)?.rating)
          .filter((v): v is number => typeof v === 'number');
        return {
          questionId: q.id,
          type: q.type,
          prompt: q.prompt,
          rating: computeRatingAggregate(ratings),
        };
      }
      const answers: SurveyCommentItem[] = responses
        .map((r) => {
          const text = r.customAnswers.find((a) => a.questionId === q.id)?.text?.trim();
          return text ? { text, tournamentIds: [...r.tournamentIds] } : null;
        })
        .filter((item): item is SurveyCommentItem => item !== null);
      return {
        questionId: q.id,
        type: q.type,
        prompt: q.prompt,
        answers,
      };
    }),
  };

  if (dq.communicationAndRegistration) {
    block.communicationAndRegistration = computeRatingAggregate(
      responses
        .map((r) => r.communicationAndRegistration)
        .filter((v): v is number => typeof v === 'number'),
    );
  }
  if (dq.scheduleAndWaitingTimes) {
    block.scheduleAndWaitingTimes = computeRatingAggregate(
      responses
        .map((r) => r.scheduleAndWaitingTimes)
        .filter((v): v is number => typeof v === 'number'),
    );
  }
  if (dq.playingFormatAndFields) {
    block.playingFormatAndFields = computeRatingAggregate(
      responses
        .map((r) => r.playingFormatAndFields)
        .filter((v): v is number => typeof v === 'number'),
    );
  }
  if (dq.refereeingAndFairPlay) {
    block.refereeingAndFairPlay = computeRatingAggregate(
      responses
        .map((r) => r.refereeingAndFairPlay)
        .filter((v): v is number => typeof v === 'number'),
    );
  }
  if (dq.cateringAndHospitality) {
    block.cateringAndHospitality = computeRatingAggregate(
      responses
        .map((r) => r.cateringAndHospitality)
        .filter((v): v is number => typeof v === 'number'),
    );
  }
  if (dq.returnNextYear) {
    block.returnNextYear = computeReturnIntentAggregate(
      responses.map((r) => r.returnNextYear),
    );
  }

  return block;
}

function toAnonymousExportRow(
  record: SurveyResponseRecord,
): AnonymousSurveyResponseExport {
  return {
    tournamentIds: [...record.tournamentIds],
    overallSatisfaction: record.overallSatisfaction,
    ...(record.communicationAndRegistration !== undefined
      ? { communicationAndRegistration: record.communicationAndRegistration }
      : {}),
    ...(record.scheduleAndWaitingTimes !== undefined
      ? { scheduleAndWaitingTimes: record.scheduleAndWaitingTimes }
      : {}),
    ...(record.playingFormatAndFields !== undefined
      ? { playingFormatAndFields: record.playingFormatAndFields }
      : {}),
    ...(record.refereeingAndFairPlay !== undefined
      ? { refereeingAndFairPlay: record.refereeingAndFairPlay }
      : {}),
    ...(record.cateringAndHospitality !== undefined
      ? { cateringAndHospitality: record.cateringAndHospitality }
      : {}),
    ...(record.returnNextYear !== undefined
      ? { returnNextYear: record.returnNextYear }
      : {}),
    ...(record.whatWentWell ? { whatWentWell: record.whatWentWell } : {}),
    ...(record.whatCanImprove ? { whatCanImprove: record.whatCanImprove } : {}),
    customAnswers: record.customAnswers.map((a) => ({
      questionId: a.questionId,
      ...(a.rating !== undefined ? { rating: a.rating } : {}),
      ...(a.text !== undefined ? { text: a.text } : {}),
    })),
    ...(record.followUpContact &&
    (record.followUpContact.name || record.followUpContact.email)
      ? {
          followUpContact: {
            ...(record.followUpContact.name
              ? { name: record.followUpContact.name }
              : {}),
            ...(record.followUpContact.email
              ? { email: record.followUpContact.email }
              : {}),
          },
        }
      : {}),
  };
}

/**
 * Aggregates decoupled anonymous SurveyResponse records into an Organizer debrief summary.
 * Responses are sorted strictly by independent UUID `id` so insertion order cannot be inferred.
 */
export function aggregateSurveyDebrief(params: {
  config: SurveyConfig;
  tournaments: SurveyTournamentMeta[];
  responses: SurveyResponseRecord[];
  invitedCount: number;
  submittedCount: number;
}): SurveyDebriefSummary {
  const orderedResponses = [...params.responses]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(toAnonymousExportRow);

  const finishedTournaments = params.tournaments
    .filter((t) => t.registrationStatus === 'FINISHED')
    .sort(compareTournamentsForSurvey);

  const byTournament: SurveyTournamentBreakdown[] = finishedTournaments.map((t) => {
    const matching = orderedResponses.filter((r) => r.tournamentIds.includes(t.id));
    return {
      tournamentId: t.id,
      customName: t.customName,
      sfvCategory: t.sfvCategory,
      strengthLevels: [...t.strengthLevels],
      date: t.date,
      aggregate: aggregateBlock(params.config, matching),
    };
  });

  const followUpContacts: SurveyFollowUpContactEntry[] = orderedResponses
    .filter(
      (r) =>
        r.followUpContact &&
        (Boolean(r.followUpContact.name) || Boolean(r.followUpContact.email)),
    )
    .map((r) => ({
      ...(r.followUpContact?.name ? { name: r.followUpContact.name } : {}),
      ...(r.followUpContact?.email ? { email: r.followUpContact.email } : {}),
      tournamentIds: [...r.tournamentIds],
    }));

  const responseRate =
    params.invitedCount > 0
      ? Math.min(1, roundToTwo(params.submittedCount / params.invitedCount))
      : 0;

  return {
    responseCount: orderedResponses.length,
    responseRate,
    overall: aggregateBlock(params.config, orderedResponses),
    byTournament,
    followUpContacts,
    responses: orderedResponses,
  };
}
