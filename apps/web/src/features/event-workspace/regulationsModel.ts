import {
  FIELD_MAX_LENGTH,
  hasNoControlOrEmoji,
} from '@pitcheetah/shared/domain/validation';
import type {
  EventRegulations,
  EventRuleEntry,
} from '@pitcheetah/shared/domain/types';

export function createCustomEventEntry(): EventRuleEntry {
  return {
    id: `evt_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: '',
    explanation: '',
    enabled: true,
  };
}

export function areRegulationsEqual(
  a: EventRegulations,
  b: EventRegulations,
): boolean {
  if (
    (a.cancellationAddendum ?? '').trim() !==
    (b.cancellationAddendum ?? '').trim()
  ) {
    return false;
  }
  const entriesA = a.entries ?? [];
  const entriesB = b.entries ?? [];
  if (entriesA.length !== entriesB.length) return false;
  return entriesA.every((entry, idx) => {
    const other = entriesB[idx];
    return (
      other !== undefined &&
      entry.id === other.id &&
      entry.enabled === other.enabled &&
      entry.title.trim() === other.title.trim() &&
      entry.explanation.trim() === other.explanation.trim()
    );
  });
}

export function isRegulationsValid(regs: EventRegulations): boolean {
  const addendum = regs.cancellationAddendum ?? '';
  const entries = regs.entries ?? [];
  return (
    hasNoControlOrEmoji(addendum, FIELD_MAX_LENGTH.regulationText) &&
    entries.every(
      (entry) =>
        entry.title.trim().length > 0 &&
        entry.explanation.trim().length > 0 &&
        hasNoControlOrEmoji(entry.title, 140) &&
        hasNoControlOrEmoji(entry.explanation, 4000),
    )
  );
}

export function cleanRegulations(regs: EventRegulations): EventRegulations {
  const addendum = (regs.cancellationAddendum ?? '').trim();
  return {
    ...(addendum ? { cancellationAddendum: addendum } : {}),
    entries: (regs.entries ?? []).map((entry) => ({
      ...entry,
      title: entry.title.trim(),
      explanation: entry.explanation.trim(),
    })),
  };
}
