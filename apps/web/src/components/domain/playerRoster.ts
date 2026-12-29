import {
  FIELD_MAX_LENGTH,
  isValidIsoDate,
  isValidPersonName,
} from '@pitcheetah/shared/domain/validation';

export interface EditablePlayerRow {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  jerseyNumber: number;
}

export interface PlayerRowPatch {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  jerseyNumber: number;
}

export function findDuplicateJerseyNumbers(
  players: ReadonlyArray<{ jerseyNumber: number }>,
): number[] {
  const counts = new Map<number, number>();
  for (const player of players) {
    if (!Number.isInteger(player.jerseyNumber) || player.jerseyNumber < 1) {
      continue;
    }
    counts.set(player.jerseyNumber, (counts.get(player.jerseyNumber) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .filter(([, count]) => count > 1)
    .map(([jersey]) => jersey)
    .sort((a, b) => a - b);
}

export function isValidJerseyInput(raw: string, allowEmpty: boolean): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return allowEmpty;
  const parsed = Number.parseInt(trimmed, 10);
  return (
    /^\d+$/.test(trimmed) &&
    Number.isInteger(parsed) &&
    parsed >= 1 &&
    parsed <= 99
  );
}

export function isValidPlayerDraft(draft: {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  jerseyNumber: string;
  allowEmptyJersey?: boolean;
}): boolean {
  return (
    isValidPersonName(draft.firstName, FIELD_MAX_LENGTH.playerNamePart) &&
    isValidPersonName(draft.lastName, FIELD_MAX_LENGTH.playerNamePart) &&
    isValidIsoDate(draft.dateOfBirth) &&
    isValidJerseyInput(draft.jerseyNumber, Boolean(draft.allowEmptyJersey))
  );
}

export function parseJerseyNumber(raw: string, fallback: number): number {
  const parsed = Number.parseInt(raw.trim(), 10);
  if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 99) {
    return parsed;
  }
  return Math.min(99, Math.max(1, fallback));
}
