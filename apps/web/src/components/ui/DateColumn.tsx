import styles from './DateColumn.module.css';

const MONTHS_SHORT = {
  de: [
    'JAN',
    'FEB',
    'MÄR',
    'APR',
    'MAI',
    'JUN',
    'JUL',
    'AUG',
    'SEP',
    'OKT',
    'NOV',
    'DEZ',
  ],
  fr: [
    'JAN',
    'FÉV',
    'MAR',
    'AVR',
    'MAI',
    'JUN',
    'JUL',
    'AOÛ',
    'SEP',
    'OCT',
    'NOV',
    'DÉC',
  ],
  en: [
    'JAN',
    'FEB',
    'MAR',
    'APR',
    'MAY',
    'JUN',
    'JUL',
    'AUG',
    'SEP',
    'OCT',
    'NOV',
    'DEC',
  ],
};

export interface DateColumnProps {
  /** ISO date string YYYY-MM-DD */
  date?: string;
  locale?: keyof typeof MONTHS_SHORT;
  tone?: 'default' | 'live' | 'muted' | 'danger';
}

export function DateColumn({
  date,
  locale = 'de',
  tone = 'default',
}: DateColumnProps) {
  let dayLabel = '—';
  let monthLabel = 'TBD';

  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const monthIdx = Number.parseInt(date.slice(5, 7), 10) - 1;
    const months = MONTHS_SHORT[locale] ?? MONTHS_SHORT.de;
    if (monthIdx >= 0 && monthIdx < 12) {
      dayLabel = date.slice(8, 10);
      monthLabel = months[monthIdx];
    }
  }

  const toneClass =
    tone === 'live'
      ? styles.toneLive
      : tone === 'muted'
        ? styles.toneMuted
        : tone === 'danger'
          ? styles.toneDanger
          : '';

  return (
    <div
      className={`${styles.column} ${toneClass}`}
      aria-label={date || 'TBD'}
      data-testid="date-column"
    >
      <div className={styles.body}>
        <span className={styles.day}>{dayLabel}</span>
        <span className={styles.month}>{monthLabel}</span>
      </div>
    </div>
  );
}
