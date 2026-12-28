import { getDefaultFieldCountForCategory } from '@pitcheetah/shared/domain/sfv';
import type { PlayingFormat } from '@pitcheetah/shared/domain/types';
import type { CreateTournamentInput } from '../../api/types';
import { createDefaultTournamentDraft } from '../../components/domain/TournamentFormFields';
import type { TournamentTemplateSource } from './wizardTypes';
export const DEFAULT_SQUAD_BY_FORMAT: Record<PlayingFormat, number> = {
  '4v4': 7,
  '5v5': 9,
  '6v6': 10,
  '7v7': 11,
  '9v9': 13,
  '11v11': 16,
  SFV: 11,
};
export function makeFreshDraft(
  defaultEntryFeeChf?: number,
  seedFrom?: Pick<
    CreateTournamentInput,
    | 'playersOnPitch'
    | 'maxSquadSize'
    | 'playTimeMinutes'
    | 'rules'
    | 'entryFeeChf'
  >,
): CreateTournamentInput {
  const base = createDefaultTournamentDraft('', defaultEntryFeeChf);
  return {
    ...base,
    customName: '',
    strengthLevels: [],
    date: '',
    startTime: '',
    fieldCount: getDefaultFieldCountForCategory(base.sfvCategory),
    playersOnPitch: seedFrom?.playersOnPitch ?? base.playersOnPitch,
    maxSquadSize: seedFrom?.maxSquadSize ?? base.maxSquadSize,
    withReferee: true,
    playTimeMinutes: seedFrom?.playTimeMinutes ?? 10,
    pauseMinutes: 2,
    showScoresPublicly: true,
    playerListRequired: true,
    rules: seedFrom ? { ...seedFrom.rules } : base.rules,
    entryFeeChf: seedFrom?.entryFeeChf ?? defaultEntryFeeChf,
  };
}

export function buildDraftFromTemplate(
  template: TournamentTemplateSource,
  autoName: string,
): CreateTournamentInput {
  return {
    customName: autoName,
    sfvCategory: template.sfvCategory,
    strengthLevels: [...template.strengthLevels],
    date: '',
    startTime: '',
    maxTeams: template.maxTeams,
    groupCount: template.groupCount,
    fieldCount: template.fieldCount,
    playersOnPitch: template.playersOnPitch,
    maxSquadSize: template.maxSquadSize,
    withReferee: template.withReferee,
    entryFeeChf: template.entryFeeChf,
    playingMode: template.playingMode,
    includeLowerPlacementGames: template.includeLowerPlacementGames,
    playTimeMinutes: template.playTimeMinutes,
    pauseMinutes: template.pauseMinutes,
    tiebreakers: [...template.tiebreakers],
    showScoresPublicly: template.showScoresPublicly,
    playerListRequired: template.playerListRequired,
    rules: { ...template.rules },
  };
}
