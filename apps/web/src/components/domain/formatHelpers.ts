import type {
  Group,
  Match,
  ResolvedMatch,
  SfvCategory,
  SlotSource,
  StrengthLevel,
} from '@pitcheetah/shared/domain/types';
import type { Dictionary } from '../../i18n';

function formatMatchRef(matchId: string, t: Dictionary): string {
  const qfMatch = /-m-qf(\d+)$/.exec(matchId);
  if (qfMatch) return `${t.stages.QUARTERFINAL} ${qfMatch[1]}`;

  const csfMatch = /-m-csf(\d+)$/.exec(matchId);
  if (csfMatch) return `${t.stages.CONSOLATION_SEMI} ${csfMatch[1]}`;

  const sfMatch = /-m-sf(\d+)$/.exec(matchId);
  if (sfMatch) return `${t.stages.SEMIFINAL} ${sfMatch[1]}`;

  return matchId;
}

export function formatSlotPlaceholder(
  slot: SlotSource,
  groups: Group[],
  t: Dictionary,
): string {
  if (slot.type === 'GROUP_RANK') {
    const groupName = groups.find((g) => g.id === slot.groupId)?.name ?? '?';
    return t.publicTournament.rankPlaceholder
      .replace('{rank}', String(slot.rank))
      .replace('{group}', groupName);
  }
  if (slot.type === 'BEST_GROUP_RANK') {
    const rankLabel = `${slot.rank}.`;
    return slot.order === 1
      ? `Best ${rankLabel}`
      : `${slot.order}. Best ${rankLabel}`;
  }
  if (slot.type === 'MATCH_WINNER') {
    return t.publicTournament.winnerOf.replace(
      '{match}',
      formatMatchRef(slot.matchId, t),
    );
  }
  if (slot.type === 'MATCH_LOSER') {
    return t.publicTournament.loserOf.replace(
      '{match}',
      formatMatchRef(slot.matchId, t),
    );
  }
  return 'TBD';
}

export function formatStageLabel(
  match: Match | ResolvedMatch,
  groups: Group[],
  t: Dictionary,
): string {
  if (match.stage === 'GROUP') {
    const groupName = groups.find((g) => g.id === match.groupId)?.name;
    return groupName ? `${t.fields.group} ${groupName}` : t.stages.GROUP;
  }
  if (match.stage === 'PLACEMENT' && match.placementRank) {
    return `${t.stages.PLACEMENT} (${match.placementRank}/${match.placementRank + 1})`;
  }
  return t.stages[match.stage];
}

export function formatScoreDisplay(
  match: Match | ResolvedMatch,
  t: Dictionary,
): string | null {
  if (!match.regularScore) return null;
  const base = `${match.regularScore.home} : ${match.regularScore.away}`;
  if (match.penaltyScore) {
    return `${base} (${match.penaltyScore.home}:${match.penaltyScore.away} ${t.common.pensShort})`;
  }
  return base;
}

export function formatEntryFeeChf(amount?: number): string | null {
  if (amount == null || Number.isNaN(amount) || amount <= 0) return null;
  return `CHF ${amount}.–`;
}

export function formatDurationHoursMinutes(totalMinutes: number): string {
  const mins = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} Min.`;
  if (m === 0) return `${h}h`;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function formatStrengthLevels(
  levels: StrengthLevel[],
  labels: Record<StrengthLevel, string>,
): string {
  if (!levels || levels.length === 0) return labels.OPEN;
  return levels.map((lvl) => labels[lvl]).join(' / ');
}

export function formatShortCategory(label: string): string {
  return label.replace(/^(Junioren|Juniorinnen|Juniors|Juniores|Girls)\s+/i, '');
}

export function formatTournamentLabel(
  tournament: { sfvCategory: SfvCategory; strengthLevels?: StrengthLevel[] },
  t: Pick<Dictionary, 'categories' | 'strengthLevels'>,
): string {
  const category = t.categories[tournament.sfvCategory];
  if (!tournament.strengthLevels || tournament.strengthLevels.length === 0) {
    return category;
  }
  return `${category} · ${formatStrengthLevels(tournament.strengthLevels, t.strengthLevels)}`;
}
