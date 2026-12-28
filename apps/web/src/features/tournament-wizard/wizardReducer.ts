import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
  getDefaultTemplateIdForCategory,
} from '@pitcheetah/shared/domain/regulations';
import {
  getDefaultFieldCountForCategory,
  getRecommendedGroupCount,
  getValidPlayingModes,
  isKinderfussballCategory,
  toggleStrengthLevel,
} from '@pitcheetah/shared/domain/sfv';
import type {
  PlayingFormat,
  PlayingMode,
  SfvCategory,
  StrengthLevel,
} from '@pitcheetah/shared/domain/types';
import type { CreateTournamentInput } from '../../api/types';
import type { TournamentTemplateSource, TournamentStepId } from './wizardTypes';
import {
  DEFAULT_SQUAD_BY_FORMAT,
  buildDraftFromTemplate,
} from './draftDefaults';

type AutoName = (cat: SfvCategory, levels: StrengthLevel[]) => string;
interface WizardState {
  draft: CreateTournamentInput;
  selectedCategory: SfvCategory | null;
  currentStepId: TournamentStepId;
  activeTemplateName: string | null;
  selectedTemplateId: string;
  sessionTemplates: TournamentTemplateSource[];
}
export type FieldChange = {
  [K in keyof CreateTournamentInput]-?: [
    key: K,
    value: CreateTournamentInput[K],
  ];
}[keyof CreateTournamentInput];

type Action =
  | { type: 'field'; change: FieldChange }
  | { type: 'step'; step: TournamentStepId }
  | { type: 'selectTemplate'; id: string }
  | { type: 'apply'; template: TournamentTemplateSource; autoName: AutoName }
  | { type: 'reset'; draft: CreateTournamentInput }
  | {
      type: 'another';
      template: TournamentTemplateSource;
      draft: CreateTournamentInput;
    }
  | {
      type: 'category';
      cat: SfvCategory;
      applyFullDefaults: boolean;
      availableTemplates: TournamentTemplateSource[];
      autoName: AutoName;
    }
  | { type: 'strength'; level: StrengthLevel; autoName: AutoName }
  | { type: 'format'; format: PlayingFormat };

export function initialState(draft: CreateTournamentInput): WizardState {
  return {
    draft,
    selectedCategory: null,
    currentStepId: 'category',
    activeTemplateName: null,
    selectedTemplateId: '',
    sessionTemplates: [],
  };
}

function categoryDraft(
  prev: CreateTournamentInput,
  {
    cat,
    applyFullDefaults,
    availableTemplates,
    autoName: getAutoNameFor,
  }: Extract<Action, { type: 'category' }>,
): CreateTournamentInput {
  const isKinder = isKinderfussballCategory(cat);
  const nonKinderSeed = [...availableTemplates]
    .reverse()
    .find((tpl) => !isKinderfussballCategory(tpl.sfvCategory));

  const nextCustomName = getAutoNameFor(cat, prev.strengthLevels);

  if (!applyFullDefaults) {
    return {
      ...prev,
      sfvCategory: cat,
      customName: nextCustomName,
      fieldCount: getDefaultFieldCountForCategory(cat),
    };
  }

  const nextFormat: PlayingFormat = isKinder
    ? '4v4'
    : (nonKinderSeed?.playersOnPitch ?? '5v5');
  const nextSquad = isKinder
    ? 7
    : (nonKinderSeed?.maxSquadSize ?? DEFAULT_SQUAD_BY_FORMAT[nextFormat]);
  const nextTemplateId = getDefaultTemplateIdForCategory(
    cat,
    nonKinderSeed?.rules.templateId,
  );
  const nextRules =
    !isKinder && nonKinderSeed
      ? {
          ...nonKinderSeed.rules,
          forfeitScore: { ...nonKinderSeed.rules.forfeitScore },
          overrides: nonKinderSeed.rules.overrides.map((o) => ({ ...o })),
          customRules: nonKinderSeed.rules.customRules.map((c) => ({ ...c })),
        }
      : createDefaultTournamentRules(nextTemplateId);
  const allowedModes = getValidPlayingModes(prev.groupCount);
  const preferredMode: PlayingMode = isKinder
    ? 'GROUP_ONLY'
    : allowedModes.includes('GROUP_AND_KNOCKOUT_PLACEMENT')
      ? 'GROUP_AND_KNOCKOUT_PLACEMENT'
      : (allowedModes[0] ?? 'GROUP_ONLY');

  return {
    ...prev,
    sfvCategory: cat,
    customName: nextCustomName,
    fieldCount: getDefaultFieldCountForCategory(cat),
    pauseMinutes: 2,
    withReferee: true,
    showScoresPublicly: true,
    playerListRequired: true,
    playersOnPitch: nextFormat,
    maxSquadSize: nextSquad,
    rules: nextRules,
    playingMode: preferredMode,
  };
}
export function wizardReducer(state: WizardState, action: Action): WizardState {
  const prev = state.draft;
  switch (action.type) {
    case 'step':
      return { ...state, currentStepId: action.step };
    case 'selectTemplate':
      return { ...state, selectedTemplateId: action.id };
    case 'apply': {
      const templateLabel = action.autoName(
        action.template.sfvCategory,
        action.template.strengthLevels,
      );
      const draft = buildDraftFromTemplate(action.template, templateLabel);
      return {
        ...state,
        draft,
        selectedCategory: draft.sfvCategory,
        activeTemplateName: templateLabel,
        currentStepId: 'templateConfirm',
      };
    }
    case 'reset':
      return {
        ...initialState(action.draft),
        sessionTemplates: state.sessionTemplates,
        selectedTemplateId: state.selectedTemplateId,
      };
    case 'another':
      return {
        ...initialState(action.draft),
        sessionTemplates: [...state.sessionTemplates, action.template],
        selectedTemplateId: action.template.id,
      };
    case 'category':
      return {
        ...state,
        selectedCategory: action.cat,
        draft: categoryDraft(prev, action),
      };
    case 'strength': {
      const strengthLevels = toggleStrengthLevel(
        prev.strengthLevels,
        action.level,
      );
      return {
        ...state,
        draft: {
          ...prev,
          strengthLevels,
          customName: action.autoName(prev.sfvCategory, strengthLevels),
        },
      };
    }
    case 'format': {
      const fmt = action.format;
      return {
        ...state,
        draft: {
          ...prev,
          playersOnPitch: fmt,
          maxSquadSize: DEFAULT_SQUAD_BY_FORMAT[fmt],
          rules:
            fmt === 'SFV' &&
            prev.rules.templateId !== BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR
              ? createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR)
              : prev.rules,
        },
      };
    }
    case 'field': {
      const [key, val] = action.change;
      const next = { ...prev, [key]: val };
      if (key === 'maxTeams') {
        next.groupCount = getRecommendedGroupCount(val);
      }
      if (key === 'groupCount' || key === 'maxTeams') {
        const allowed = getValidPlayingModes(next.groupCount);
        if (!allowed.includes(next.playingMode)) {
          next.playingMode = allowed[0];
        }
      }

      return { ...state, draft: next };
    }
  }
}
