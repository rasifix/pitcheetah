import type {
  SurveyConfig,
  SurveyConfigInput,
  SurveyCustomQuestionInput,
  SurveyDefaultQuestionsConfig,
} from '@pitcheetah/shared';

export type ToggleableDefaultKey = Exclude<
  keyof SurveyDefaultQuestionsConfig,
  'overallSatisfaction'
>;

export const TOGGLEABLE_DEFAULT_KEYS: ToggleableDefaultKey[] = [
  'communicationAndRegistration',
  'scheduleAndWaitingTimes',
  'playingFormatAndFields',
  'refereeingAndFairPlay',
  'cateringAndHospitality',
  'returnNextYear',
  'whatWentWell',
  'whatCanImprove',
];

export type SurveyDraftCustomQuestion = SurveyCustomQuestionInput & {
  _localKey: string;
};

export interface SurveyDraftState {
  defaultQuestions: SurveyDefaultQuestionsConfig;
  customQuestions: SurveyDraftCustomQuestion[];
}

export function createSurveyDraft(config: SurveyConfig): SurveyDraftState {
  return {
    defaultQuestions: { ...config.defaultQuestions },
    customQuestions: config.customQuestions.map((q, idx) => ({
      ...q,
      _localKey: q.id || `custom-${idx}`,
    })),
  };
}

export function isSurveyDraftDirty(
  draft: SurveyDraftState,
  baseline: SurveyConfig,
): boolean {
  for (const key of TOGGLEABLE_DEFAULT_KEYS) {
    if (draft.defaultQuestions[key] !== baseline.defaultQuestions[key]) {
      return true;
    }
  }
  if (draft.customQuestions.length !== baseline.customQuestions.length) {
    return true;
  }
  for (let i = 0; i < draft.customQuestions.length; i += 1) {
    const a = draft.customQuestions[i];
    const b = baseline.customQuestions[i];
    if (
      a.type !== b.type ||
      a.prompt.trim() !== b.prompt.trim() ||
      (a.id ?? '') !== b.id
    ) {
      return true;
    }
  }
  return false;
}

export function buildSurveyConfigInput(
  draft: SurveyDraftState,
): SurveyConfigInput {
  return {
    defaultQuestions: draft.defaultQuestions,
    customQuestions: draft.customQuestions.map(({ id, type, prompt }) => ({
      ...(id ? { id } : {}),
      type,
      prompt: prompt.trim(),
    })),
  };
}

export function buildSurveyPreviewConfig(draft: SurveyDraftState): SurveyConfig {
  return {
    defaultQuestions: draft.defaultQuestions,
    customQuestions: draft.customQuestions
      .filter((q) => q.prompt.trim().length > 0)
      .map((q, idx) => ({
        id: q.id ?? `preview-${idx}`,
        type: q.type,
        prompt: q.prompt.trim(),
      })),
  };
}
