import {
  FIELD_MAX_LENGTH,
  hasNoControlOrEmoji,
} from '@pitcheetah/shared/domain/validation';
import type {
  EventRegulations,
  EventRuleEntry,
} from '@pitcheetah/shared/domain/types';

export function createCustomEventEntry(
  title: string,
  explanation: string,
): EventRuleEntry {
  return {
    id: `evt_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: title.trim(),
    explanation: explanation.trim(),
    enabled: true,
  };
}

export function isValidAddendum(addendum: string): boolean {
  return hasNoControlOrEmoji(addendum, FIELD_MAX_LENGTH.regulationText);
}

export function isValidEventRuleEntry(
  title: string,
  explanation: string,
): boolean {
  return (
    title.trim().length > 0 &&
    explanation.trim().length > 0 &&
    hasNoControlOrEmoji(title, 140) &&
    hasNoControlOrEmoji(explanation, 4000)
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
