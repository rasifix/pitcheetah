import { useState } from 'react';
import {
  addDaysIso,
  getNextWeekendDates,
  normalizeTournamentDays,
} from '@pitcheetah/shared/domain/planner';
import { useI18n } from '../../i18n/I18nContext';
import { Button, Input, Stack, Text } from '../ui';
import buttonStyles from '../ui/Button.module.css';
import styles from './TournamentDaysEditor.module.css';

export interface TournamentDaysEditorProps {
  days: string[];
  onChange: (nextDays: string[]) => void | Promise<boolean>;
  /** Dates that currently have at least one scheduled tournament (cannot be removed) */
  lockedDates?: string[];
  /** Minimum number of days required before the remove button disables (default: 1) */
  minDays?: number;
  compact?: boolean;
}

function formatDayChipLabel(
  isoDate: string,
  locale: string,
): {
  weekday: string;
  dateStr: string;
} {
  const dt = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(dt.getTime())) {
    return { weekday: '', dateStr: isoDate };
  }
  const intlLocale =
    locale === 'fr' ? 'fr-CH' : locale === 'en' ? 'en-GB' : 'de-CH';
  const weekday = new Intl.DateTimeFormat(intlLocale, {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(dt);
  const dateStr = `${isoDate.slice(8, 10)}.${isoDate.slice(5, 7)}.${isoDate.slice(0, 4)}`;
  return { weekday, dateStr };
}

function formatWeekendShortRange(satIso: string, sunIso: string): string {
  const satDay = satIso.slice(8, 10);
  const satMonth = satIso.slice(5, 7);
  const sunDay = sunIso.slice(8, 10);
  const sunMonth = sunIso.slice(5, 7);
  if (satMonth === sunMonth) {
    return `${satDay}./${sunDay}.${sunMonth}.`;
  }
  return `${satDay}.${satMonth}./${sunDay}.${sunMonth}.`;
}

export function TournamentDaysEditor({
  days,
  onChange,
  lockedDates = [],
  minDays = 1,
  compact = false,
}: TournamentDaysEditorProps) {
  const { locale, s2 } = useI18n();
  const normalized = normalizeTournamentDays(days);
  const lastDay = normalized[normalized.length - 1];

  const [draftDate, setDraftDate] = useState(() =>
    lastDay ? addDaysIso(lastDay, 1) : '',
  );
  const lockedSet = new Set(lockedDates);

  const [pending, setPending] = useState<string | null>(null);
  const handleAddDates = async (datesToAdd: string[], action: string) => {
    const cleaned = datesToAdd.map((d) => d.trim()).filter(Boolean);
    if (cleaned.length === 0) return;
    const next = normalizeTournamentDays([...normalized, ...cleaned]);
    const result = onChange(next);
    if (result) {
      setPending(action);
      const saved = await result;
      setPending(null);
      if (!saved) return;
    }
    const nextLast = next[next.length - 1];
    if (nextLast) {
      setDraftDate(addDaysIso(nextLast, 1));
    }
  };

  const handleRemoveDate = async (dateToRemove: string) => {
    if (normalized.length <= minDays || lockedSet.has(dateToRemove)) return;
    const next = normalized.filter((d) => d !== dateToRemove);
    const result = onChange(next);
    if (result) {
      setPending(dateToRemove);
      await result;
      setPending(null);
    }
  };

  const nextDay = lastDay ? addDaysIso(lastDay, 1) : null;
  const nextWeekend = lastDay ? getNextWeekendDates(lastDay) : null;

  return (
    <div className={styles.root} data-testid="tournament-days-editor">
      {!compact && (
        <Stack gap={1}>
          <Text size="sm" weight="semibold">
            {s2.organizer.tournamentDaysLabel} ({normalized.length})
          </Text>
          <Text size="xs" tone="muted">
            {s2.organizer.tournamentDaysHint}
          </Text>
        </Stack>
      )}

      {normalized.length > 0 ? (
        <div className={styles.chips} data-testid="tournament-days-list">
          {normalized.map((iso) => {
            const { weekday, dateStr } = formatDayChipLabel(iso, locale);
            const isLocked = lockedSet.has(iso);
            const disableRemove = normalized.length <= minDays || isLocked;
            const title = isLocked
              ? s2.organizer.dayHasTournamentsHint
              : normalized.length <= minDays
                ? s2.organizer.atLeastOneDayHint
                : s2.organizer.removeDayAria;
            return (
              <span
                key={iso}
                data-testid={`tournament-day-chip-${iso}`}
                className={`${styles.chip} ${isLocked ? styles.chipLocked : ''}`}
              >
                <span className={styles.weekday}>{weekday}</span>
                <span className={styles.dateText}>{dateStr}</span>
                <button
                  type="button"
                  className={styles.removeBtn}
                  disabled={disableRemove || Boolean(pending)}
                  aria-busy={pending === iso || undefined}
                  aria-label={`${s2.organizer.removeDayAria} ${iso}`}
                  title={title}
                  onClick={() => handleRemoveDate(iso)}
                >
                  {pending === iso ? <span aria-hidden="true" className={buttonStyles.spinner} /> : '×'}
                </button>
              </span>
            );
          })}
        </div>
      ) : (
        <Text size="xs" tone="subtle">
          {s2.organizer.atLeastOneDayHint}
        </Text>
      )}

      <div className={styles.addRow}>
        <div className={styles.dateInputWrap}>
          <Input
            size={compact ? 'sm' : 'md'}
            label={compact ? undefined : s2.organizer.addDayInputLabel}
            aria-label={s2.organizer.addDayInputLabel}
            type="date"
            value={draftDate}
            onChange={(e) => setDraftDate(e.target.value)}
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          size={compact ? 'sm' : 'md'}
          loading={pending === 'date'}
          disabled={!draftDate || Boolean(pending)}
          onClick={() => handleAddDates([draftDate], 'date')}
        >
          {s2.organizer.addDayBtn}
        </Button>
      </div>

      {lastDay && nextDay && nextWeekend && (
        <div className={styles.quickRow}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            loading={pending === 'next'}
            disabled={Boolean(pending)}
            onClick={() => handleAddDates([nextDay], 'next')}
          >
            {s2.organizer.addNextDayBtn} ({nextDay.slice(8, 10)}.
            {nextDay.slice(5, 7)}.)
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            loading={pending === 'weekend'}
            disabled={Boolean(pending)}
            onClick={() => handleAddDates(nextWeekend, 'weekend')}
          >
            {s2.organizer.addNextWeekendBtn} (
            {formatWeekendShortRange(nextWeekend[0], nextWeekend[1])})
          </Button>
        </div>
      )}
    </div>
  );
}
