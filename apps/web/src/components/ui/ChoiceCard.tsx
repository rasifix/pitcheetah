import styles from './ChoiceCard.module.css';

export interface ChoiceCardProps {
  title: string;
  description?: string;
  meta?: string;
  selected: boolean;
  compact?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export function ChoiceCard({
  title,
  description,
  meta,
  selected,
  compact = false,
  disabled = false,
  onClick,
}: ChoiceCardProps) {
  const classes = [
    styles.card,
    compact ? styles.compact : '',
    selected ? styles.selected : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
    >
      <span className={styles.topRow}>
        <span className={styles.title}>{title}</span>
        {selected && !compact && (
          <span className={styles.check} aria-hidden="true">
            ✓
          </span>
        )}
      </span>
      {description && <span className={styles.description}>{description}</span>}
      {meta && <span className={styles.meta}>{meta}</span>}
    </button>
  );
}
