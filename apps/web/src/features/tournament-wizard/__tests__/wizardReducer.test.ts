import { describe, expect, it } from 'vitest';
import { makeFreshDraft } from '../draftDefaults';
import { initialState, wizardReducer } from '../wizardReducer';

describe('tournament wizard transitions', () => {
  it('replaces an incompatible knockout mode when the team count drops', () => {
    const state = initialState({
      ...makeFreshDraft(),
      maxTeams: 8,
      groupCount: 2,
      playingMode: 'GROUP_AND_KNOCKOUT',
    });
    const next = wizardReducer(state, {
      type: 'field',
      change: ['maxTeams', 5],
    });
    expect(next.draft).toMatchObject({
      groupCount: 1,
      playingMode: 'GROUP_ONLY',
    });
    expect(state.draft.groupCount).toBe(2);
  });

  it('changes the squad size and rules together when switching to outdoor SFV', () => {
    const state = initialState(makeFreshDraft());
    const next = wizardReducer(state, { type: 'format', format: 'SFV' });
    expect(next.draft).toMatchObject({
      playersOnPitch: 'SFV',
      maxSquadSize: 11,
      rules: { presetId: 'SFV_OUTDOOR' },
    });
  });

  it('selects Futsal back-pass rules automatically for category C and above', () => {
    const state = initialState(makeFreshDraft());
    const catC = wizardReducer(state, {
      type: 'category',
      cat: 'JUNIOREN_C',
      applyFullDefaults: true,
      availableTemplates: [],
      autoName: () => 'Junioren C',
    });
    expect(catC.draft.rules).toMatchObject({
      presetId: 'SFV_INDOOR_FUTSAL',
      backPassRule: true,
      backPassMode: 'FUTSAL',
      cornerKick: 'INDIRECT_KICK',
    });
    const catE = wizardReducer(catC, {
      type: 'category',
      cat: 'JUNIOREN_E',
      applyFullDefaults: false,
      availableTemplates: [],
      autoName: () => 'Junioren E',
    });
    expect(catE.draft.rules).toMatchObject({
      backPassRule: true,
      backPassMode: 'STANDARD',
    });
  });

  it('retains the session template when starting over after duplication', () => {
    const state = initialState(makeFreshDraft());
    const template = {
      ...state.draft,
      id: 'session-1',
      customName: 'Wintercup',
    };
    const another = wizardReducer(state, {
      type: 'another',
      draft: makeFreshDraft(),
      template,
    });
    const copy = wizardReducer(another, {
      type: 'apply',
      template,
      autoName: () => 'Default',
    });
    expect(copy.currentStepId).toBe('templateConfirm');
    expect(copy.draft).toMatchObject({
      customName: 'Wintercup',
      date: '',
      startTime: '',
    });
    const reset = wizardReducer(copy, {
      type: 'reset',
      draft: makeFreshDraft(),
    });
    expect(reset).toMatchObject({
      currentStepId: 'category',
      selectedCategory: null,
      activeTemplateName: null,
      nameManuallyEdited: false,
      sessionTemplates: [template],
      selectedTemplateId: template.id,
    });
  });
});
