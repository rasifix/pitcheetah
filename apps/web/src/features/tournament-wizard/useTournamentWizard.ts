import { useMemo, useReducer, useState } from 'react';
import {
  getValidGroupCounts,
  getValidPlayingModes,
} from '@pitcheetah/shared/domain/sfv';
import { isValidEventTitle } from '@pitcheetah/shared/domain/validation';
import type {
  PlayingFormat,
  SfvCategory,
  StrengthLevel,
} from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import type { CreateTournamentInput } from '../../api/types';
import { formatStrengthLevels } from '../../components/domain/formatHelpers';
import type {
  TournamentTemplateSource,
  TournamentWizardProps,
  TournamentStepId,
} from './wizardTypes';
import { wizardReducer, initialState, type FieldChange } from './wizardReducer';
import { makeFreshDraft } from './draftDefaults';
import { useWizardPreview } from './useWizardPreview';

export function useTournamentWizard({
  defaultEntryFeeChf,
  existingTournaments = [],
  initialTemplateId,
  pendingAction,
  saveError,
  onSaveAndFinish,
  onSaveAndAddAnother,
}: TournamentWizardProps) {
  const { t, s2 } = useI18n();
  const w = s2.organizer.wizard;

  const getAutoNameFor = (cat: SfvCategory, levels: StrengthLevel[]) =>
    `${t.categories[cat]} · ${formatStrengthLevels(levels, t.strengthLevels)}`;

  const initialTemplate = initialTemplateId
    ? existingTournaments.find((tour) => tour.id === initialTemplateId)
    : undefined;

  const [state, dispatch] = useReducer(wizardReducer, null, () => {
    const fresh = initialState(
      makeFreshDraft(defaultEntryFeeChf, existingTournaments.at(-1)),
    );
    return initialTemplate
      ? wizardReducer(fresh, {
          type: 'apply',
          template: initialTemplate,
          autoName: getAutoNameFor,
        })
      : fresh;
  });
  const {
    draft,
    currentStepId,
    selectedCategory,
    activeTemplateName,
    sessionTemplates,
    selectedTemplateId,
  } = state;
  const addedInSessionCount = sessionTemplates.length;
  const setCurrentStepId = (step: TournamentStepId) =>
    dispatch({ type: 'step', step });
  const setSelectedTemplateId = (id: string) =>
    dispatch({ type: 'selectTemplate', id });
  const [schedulePreviewOpen, setSchedulePreviewOpen] = useState(false);
  const availableTemplates = useMemo<TournamentTemplateSource[]>(() => {
    const out: TournamentTemplateSource[] = [...existingTournaments];
    for (const sTpl of sessionTemplates) {
      const alreadySynced = existingTournaments.some(
        (ex) =>
          ex.customName === sTpl.customName &&
          ex.sfvCategory === sTpl.sfvCategory &&
          ex.strengthLevels.join(',') === sTpl.strengthLevels.join(','),
      );
      if (!alreadySynced) {
        out.push(sTpl);
      }
    }
    return out;
  }, [existingTournaments, sessionTemplates]);

  const effectiveTemplateId = availableTemplates.some(
    (tpl) => tpl.id === selectedTemplateId,
  )
    ? selectedTemplateId
    : (availableTemplates[availableTemplates.length - 1]?.id ?? '');

  const validGroupCounts = getValidGroupCounts(draft.maxTeams);
  const validModes = getValidPlayingModes(draft.groupCount);

  const flowSteps = useMemo<TournamentStepId[]>(() => {
    if (activeTemplateName) {
      return ['templateConfirm', 'fields', 'review'];
    }
    return [
      'category',
      'strengthLevel',
      'name',
      'teams',
      ...(validGroupCounts.length > 1 ? (['groups'] as const) : []),
      'fields',
      'mode',
      'playTime',
      'review',
    ];
  }, [activeTemplateName, validGroupCounts.length]);

  const currentFlowIndex = Math.max(0, flowSteps.indexOf(currentStepId));

  const defaultDisplayName = getAutoNameFor(
    draft.sfvCategory,
    draft.strengthLevels,
  );
  const resolvedDisplayName = draft.customName.trim() || defaultDisplayName;

  const preview = useWizardPreview(draft);
  const setFormat = (format: PlayingFormat) =>
    dispatch({ type: 'format', format });
  const updateDraft = (...change: FieldChange) =>
    dispatch({ type: 'field', change });
  const handleCategoryChange = (cat: SfvCategory, applyFullDefaults: boolean) =>
    dispatch({
      type: 'category',
      cat,
      applyFullDefaults,
      availableTemplates,
      autoName: getAutoNameFor,
    });
  const handleToggleStrength = (level: StrengthLevel) =>
    dispatch({ type: 'strength', level, autoName: getAutoNameFor });
  const handleNameInputChange = (value: string) =>
    dispatch({ type: 'name', value, autoName: getAutoNameFor });
  const applyTemplate = (template: TournamentTemplateSource) =>
    dispatch({ type: 'apply', template, autoName: getAutoNameFor });
  const resetFromTemplate = () =>
    dispatch({
      type: 'reset',
      draft: makeFreshDraft(defaultEntryFeeChf, availableTemplates.at(-1)),
    });
  const canProceedCurrent = (() => {
    if (currentStepId === 'category') return selectedCategory !== null;
    if (currentStepId === 'strengthLevel') {
      return draft.strengthLevels.length > 0;
    }
    if (currentStepId === 'name') {
      return isValidEventTitle(draft.customName);
    }
    if (currentStepId === 'teams') {
      return draft.maxTeams >= 2 && draft.maxTeams <= 16;
    }
    if (currentStepId === 'groups') {
      return validGroupCounts.includes(draft.groupCount);
    }
    if (currentStepId === 'mode') {
      return validModes.includes(draft.playingMode);
    }
    if (currentStepId === 'playTime') {
      return draft.playTimeMinutes >= 5 && draft.playTimeMinutes <= 45;
    }
    if (currentStepId === 'templateConfirm') {
      return (
        draft.strengthLevels.length > 0 && isValidEventTitle(draft.customName)
      );
    }
    return true;
  })();

  const canSave =
    draft.strengthLevels.length > 0 &&
    isValidEventTitle(draft.customName) &&
    draft.maxTeams >= 2 &&
    draft.maxTeams <= 16 &&
    validGroupCounts.includes(draft.groupCount) &&
    validModes.includes(draft.playingMode) &&
    draft.fieldCount >= 1 &&
    draft.playTimeMinutes >= 5 &&
    draft.playTimeMinutes <= 45 &&
    draft.pauseMinutes >= 0 &&
    draft.maxSquadSize >= 1;

  const goNext = () => {
    if (currentFlowIndex + 1 < flowSteps.length) {
      setCurrentStepId(flowSteps[currentFlowIndex + 1]);
    }
  };

  const goBack = () => {
    if (currentFlowIndex > 0) {
      setCurrentStepId(flowSteps[currentFlowIndex - 1]);
    }
  };

  const buildFinalTournament = (): CreateTournamentInput => ({
    ...draft,
    customName: resolvedDisplayName,
    date: '',
    startTime: '',
  });

  const handleSaveAndAnother = () => {
    const finalized = buildFinalTournament();
    const nextSessionId = `session-${addedInSessionCount + 1}`;
    onSaveAndAddAnother(finalized, () => dispatch({
      type: 'another',
      template: { ...finalized, id: nextSessionId },
      draft: makeFreshDraft(defaultEntryFeeChf, finalized),
    }));
  };
  const handleSaveAndPlanner = () => {
    onSaveAndFinish(buildFinalTournament());
  };

  const formatDistribution = (teams: number, groups: number): string => {
    const base = Math.floor(teams / groups);
    const rem = teams % groups;
    if (rem === 0) {
      return `${groups} × ${base} ${w.teamsCountUnit}`;
    }
    return `${rem} × ${base + 1}, ${groups - rem} × ${base} ${w.teamsCountUnit}`;
  };

  return {
    draft,
    currentStepId,
    selectedCategory,
    activeTemplateName,
    availableTemplates,
    effectiveTemplateId,
    setSelectedTemplateId,
    applyTemplate,
    resetFromTemplate,
    handleCategoryChange,
    handleToggleStrength,
    handleNameInputChange,
    defaultDisplayName,
    canProceedCurrent,
    goNext,
    goBack,
    updateDraft,
    validGroupCounts,
    validModes,
    preview,
    formatDistribution,
    pendingAction,
    saveError,
    canSave,
    handleSaveAndAnother,
    handleSaveAndPlanner,
    setFormat,
    schedulePreviewOpen,
    setSchedulePreviewOpen,
    currentFlowIndex,
    flowSteps,
    setCurrentStepId,
    addedInSessionCount,
  };
}
export type WizardModel = ReturnType<typeof useTournamentWizard>;
