import {
  getDefaultBackPassMode,
  getRulePresetForCategory,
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
  nameManuallyEdited: boolean;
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
  | { type: 'name'; value: string; autoName: AutoName }
  | { type: 'format'; format: PlayingFormat };

export function initialState(draft: CreateTournamentInput): WizardState {
  return {
    draft,
    selectedCategory: null,
    nameManuallyEdited: false,
    currentStepId: 'category',
    activeTemplateName: null,
    selectedTemplateId: '',
    sessionTemplates: [],
  };
}

function categoryDraft(
  prev: CreateTournamentInput,
  nameManuallyEdited: boolean,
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

  const autoName = getAutoNameFor(cat, prev.strengthLevels);
  const nextCustomName = nameManuallyEdited ? prev.customName : autoName;

  if (!applyFullDefaults) {
    const backPassMode = getDefaultBackPassMode(prev.rules.presetId, cat);
    return {
      ...prev,
      sfvCategory: cat,
      customName: nextCustomName,
      fieldCount: getDefaultFieldCountForCategory(cat),
      rules: {
        ...prev.rules,
        backPassMode,
        backPassRule: backPassMode !== 'NONE',
      },
    };
  }

  const nextFormat: PlayingFormat = isKinder
    ? '4v4'
    : (nonKinderSeed?.playersOnPitch ?? '5v5');
  const nextSquad = isKinder
    ? 7
    : (nonKinderSeed?.maxSquadSize ?? DEFAULT_SQUAD_BY_FORMAT[nextFormat]);
  const nextRules = isKinder
    ? getRulePresetForCategory('KINDERFUSSBALL', cat)
    : nonKinderSeed
      ? (() => {
          const backPassMode = getDefaultBackPassMode(
            nonKinderSeed.rules.presetId,
            cat,
          );
          return {
            ...nonKinderSeed.rules,
            backPassMode,
            backPassRule: backPassMode !== 'NONE',
          };
        })()
      : getRulePresetForCategory('SFV_INDOOR_FUTSAL', cat);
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
      const draft = buildDraftFromTemplate(action.template);
      return {
        ...state,
        draft,
        selectedCategory: draft.sfvCategory,
        activeTemplateName: action.template.customName,
        nameManuallyEdited:
          draft.customName.trim() !==
          action.autoName(draft.sfvCategory, draft.strengthLevels),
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
        draft: categoryDraft(prev, state.nameManuallyEdited, action),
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
          customName: state.nameManuallyEdited
            ? prev.customName
            : action.autoName(prev.sfvCategory, strengthLevels),
        },
      };
    }
    case 'name': {
      const value = action.value.trim();
      return {
        ...state,
        nameManuallyEdited:
          value !== '' &&
          value !== action.autoName(prev.sfvCategory, prev.strengthLevels),
        draft: { ...prev, customName: action.value },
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
            fmt === 'SFV' && prev.rules.presetId !== 'SFV_OUTDOOR'
              ? getRulePresetForCategory('SFV_OUTDOOR', prev.sfvCategory)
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
