import type { TournamentRuleTemplate } from '@pitcheetah/shared/domain/types';
import type { OrganizerTournamentDto } from '../../api/types';
import type { Dictionary } from '../../i18n';
import {
  formatEntryFeeChf,
  formatStrengthLevels,
  formatTournamentLabel,
} from '../../components/domain/formatHelpers';
import type { TournamentDraft } from '../../components/domain/TournamentFormFields';
import type { TournamentPatch } from './types';

export interface FormatSummaryItem {
  label: string;
  value: string;
}

export function findRuleTemplate(
  ruleTemplates: TournamentRuleTemplate[] | undefined,
  templateId: string,
): TournamentRuleTemplate | undefined {
  return ruleTemplates?.find((tpl) => tpl.id === templateId);
}

export function resolveRuleTemplateName(
  ruleTemplates: TournamentRuleTemplate[] | undefined,
  templateId: string,
  fallbackNames: Record<string, string>,
): string {
  return (
    findRuleTemplate(ruleTemplates, templateId)?.name ??
    fallbackNames[templateId] ??
    templateId
  );
}

export function tournamentToFormatDraft(
  tournament: OrganizerTournamentDto,
  t: Pick<Dictionary, 'categories' | 'strengthLevels'>,
): TournamentDraft {
  return {
    customName: formatTournamentLabel(tournament, t),
    sfvCategory: tournament.sfvCategory,
    strengthLevels: [...tournament.strengthLevels],
    date: tournament.date,
    startTime: tournament.startTime,
    maxTeams: tournament.maxTeams,
    groupCount: tournament.groupCount,
    fieldCount: tournament.fieldCount,
    playersOnPitch: tournament.playersOnPitch,
    maxSquadSize: tournament.maxSquadSize,
    withReferee: tournament.withReferee,
    entryFeeChf: tournament.entryFeeChf,
    playingMode: tournament.playingMode,
    includeLowerPlacementGames: tournament.includeLowerPlacementGames,
    playTimeMinutes: tournament.playTimeMinutes,
    pauseMinutes: tournament.pauseMinutes,
    tiebreakers: [...tournament.tiebreakers],
    showScoresPublicly: tournament.showScoresPublicly,
    playerListRequired: tournament.playerListRequired,
    rules: tournament.rules,
  };
}

export function buildFormatPatch(
  draft: TournamentDraft,
  t: Pick<Dictionary, 'categories' | 'strengthLevels'>,
): TournamentPatch {
  const {
    sfvCategory: _fixedCategory,
    date: _date,
    startTime: _startTime,
    entryFeeChf,
    ...rest
  } = draft;
  return {
    ...rest,
    entryFeeChf: entryFeeChf ?? null,
    customName: formatTournamentLabel(draft, t),
  };
}

export function isFormatDraftValid(draft: TournamentDraft): boolean {
  return (
    draft.strengthLevels.length > 0 &&
    draft.maxTeams >= 3 &&
    draft.maxTeams <= 32 &&
    draft.fieldCount >= 1 &&
    draft.fieldCount <= 8 &&
    draft.maxSquadSize >= 4 &&
    draft.maxSquadSize <= 25 &&
    draft.playTimeMinutes >= 5 &&
    draft.playTimeMinutes <= 45 &&
    draft.pauseMinutes >= 0 &&
    draft.pauseMinutes <= 15 &&
    (draft.entryFeeChf === undefined ||
      (Number.isFinite(draft.entryFeeChf) &&
        draft.entryFeeChf >= 0 &&
        draft.entryFeeChf <= 200))
  );
}

function sameStrengthLevels(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((lvl) => setB.has(lvl));
}

export function isFormatDraftDirty(
  draft: TournamentDraft,
  baseline: TournamentDraft,
): boolean {
  return (
    !sameStrengthLevels(draft.strengthLevels, baseline.strengthLevels) ||
    draft.entryFeeChf !== baseline.entryFeeChf ||
    draft.maxTeams !== baseline.maxTeams ||
    draft.groupCount !== baseline.groupCount ||
    draft.fieldCount !== baseline.fieldCount ||
    draft.playersOnPitch !== baseline.playersOnPitch ||
    draft.maxSquadSize !== baseline.maxSquadSize ||
    draft.withReferee !== baseline.withReferee ||
    draft.playingMode !== baseline.playingMode ||
    draft.includeLowerPlacementGames !== baseline.includeLowerPlacementGames ||
    draft.playTimeMinutes !== baseline.playTimeMinutes ||
    draft.pauseMinutes !== baseline.pauseMinutes ||
    draft.showScoresPublicly !== baseline.showScoresPublicly ||
    draft.playerListRequired !== baseline.playerListRequired ||
    draft.rules.templateId !== baseline.rules.templateId
  );
}

export function buildFormatSummaryItems(
  tournament: OrganizerTournamentDto,
  activeTemplateName: string,
  includePublicScores: boolean,
  t: Dictionary,
): FormatSummaryItem[] {
  const items: FormatSummaryItem[] = [
    {
      label: t.fields.sfvCategory,
      value: t.categories[tournament.sfvCategory],
    },
    {
      label: t.fields.strengthLevel,
      value: formatStrengthLevels(tournament.strengthLevels, t.strengthLevels),
    },
    {
      label: t.fields.entryFee,
      value: formatEntryFeeChf(tournament.entryFeeChf) ?? '—',
    },
    { label: t.fields.maxTeams, value: String(tournament.maxTeams) },
    { label: t.fields.groupCount, value: String(tournament.groupCount) },
    { label: t.fields.fieldCount, value: String(tournament.fieldCount) },
    {
      label: t.fields.playingMode,
      value: t.playingModes[tournament.playingMode],
    },
    {
      label: t.fields.playTimeMinutes,
      value: String(tournament.playTimeMinutes),
    },
    {
      label: t.fields.pauseMinutes,
      value: String(tournament.pauseMinutes),
    },
    {
      label: t.fields.playersOnPitch,
      value:
        tournament.playersOnPitch === 'SFV'
          ? t.regulations.sfvFormatDesc
          : tournament.playersOnPitch,
    },
    { label: t.fields.maxSquadSize, value: String(tournament.maxSquadSize) },
    { label: t.organizer.rulesEditor.templateLabel, value: activeTemplateName },
    {
      label: t.organizer.withRefereeLabel,
      value: tournament.withReferee ? t.common.yes : t.common.no,
    },
    {
      label: t.fields.playerList,
      value: tournament.playerListRequired ? t.common.yes : t.common.no,
    },
  ];

  if (
    tournament.groupCount === 2 &&
    tournament.playingMode === 'GROUP_AND_KNOCKOUT'
  ) {
    items.push({
      label: t.organizer.includeLowerPlacement,
      value: tournament.includeLowerPlacementGames ? t.common.yes : t.common.no,
    });
  }

  if (includePublicScores) {
    items.push({
      label: t.fields.showScoresPublicly,
      value: tournament.showScoresPublicly ? t.common.yes : t.common.no,
    });
  }

  return items;
}
