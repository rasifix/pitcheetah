import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
  createTournamentRulesFromTemplate,
} from '@pitcheetah/shared/domain/regulations';
import {
  getValidGroupCounts,
  getValidPlayingModes,
} from '@pitcheetah/shared/domain/sfv';
import type {
  PlayingFormat,
  TournamentRuleTemplate,
} from '@pitcheetah/shared/domain/types';
import type { TournamentDraft } from './tournamentFormTypes';

export function createDefaultTournamentDraft(
  defaultDate: string,
  defaultEntryFeeChf: number | undefined = 120,
): TournamentDraft {
  return {
    customName: 'Junioren D7 · 2. Stärkeklasse',
    sfvCategory: 'JUNIOREN_D7',
    strengthLevels: ['LEVEL_2'],
    date: defaultDate,
    startTime: '09:00',
    maxTeams: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: defaultEntryFeeChf,
    playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 11,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
  };
}

export function applyTournamentFieldChange<K extends keyof TournamentDraft>(
  value: TournamentDraft,
  key: K,
  val: TournamentDraft[K],
): TournamentDraft {
  const next = { ...value, [key]: val };
  if (key === 'maxTeams') {
    const allowedGroups = getValidGroupCounts(Number(val));
    if (!allowedGroups.includes(next.groupCount)) {
      next.groupCount = allowedGroups[allowedGroups.length - 1] ?? 1;
    }
  }
  if (key === 'groupCount' || key === 'maxTeams') {
    const modes = getValidPlayingModes(next.groupCount);
    if (!modes.includes(next.playingMode)) {
      next.playingMode = modes[0];
    }
  }
  return next;
}

export function applyPlayingFormatChange(
  value: TournamentDraft,
  fmt: PlayingFormat,
  templates: TournamentRuleTemplate[],
): TournamentDraft {
  const outdoorTpl = templates.find(
    (tpl) => tpl.id === BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR,
  );
  const nextRules =
    fmt === 'SFV' && value.rules.templateId !== BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR
      ? outdoorTpl
        ? createTournamentRulesFromTemplate(outdoorTpl, value.rules.customRules)
        : createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR)
      : value.rules;
  return { ...value, playersOnPitch: fmt, rules: nextRules };
}

export function applyRuleTemplateChange(
  value: TournamentDraft,
  templateId: string,
  templates: TournamentRuleTemplate[],
): TournamentDraft {
  const tpl = templates.find((item) => item.id === templateId);
  return {
    ...value,
    rules: tpl
      ? createTournamentRulesFromTemplate(tpl, value.rules.customRules)
      : createDefaultTournamentRules(templateId),
  };
}

export function buildEventDayOptions(
  eventDays: string[],
  selectedDate: string,
): Array<{ value: string; label: string }> {
  const uniqueDays = Array.from(
    new Set(
      selectedDate && !eventDays.includes(selectedDate)
        ? [...eventDays, selectedDate].sort()
        : eventDays,
    ),
  );
  return uniqueDays.map((d) => {
    const dt = new Date(`${d}T12:00:00Z`);
    const label = Number.isNaN(dt.getTime())
      ? d
      : new Intl.DateTimeFormat('de-CH', {
          weekday: 'short',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          timeZone: 'UTC',
        }).format(dt);
    return { value: d, label };
  });
}
