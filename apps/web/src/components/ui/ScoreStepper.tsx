import buttonStyles from './Button.module.css';
import styles from './ScoreStepper.module.css';

export interface ScoreStepperProps {
  value: number;
  onChange: (next: number) => void;
  ariaLabel: string;
  disabled?: boolean;
  pendingValue?: number;
  min?: number;
}

export function ScoreStepper({
  value,
  onChange,
  ariaLabel,
  disabled = false,
  pendingValue,
  min = 0,
}: ScoreStepperProps) {
  const increasing = pendingValue !== undefined && pendingValue > value;
  const decreasing = pendingValue !== undefined && pendingValue < value;
  return (
    <div className={styles.stepper}>
      <button
        type="button"
        className={styles.stepButton}
        aria-label={`${ariaLabel} -1`}
        aria-busy={decreasing || undefined}
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        {decreasing ? <span aria-hidden="true" className={buttonStyles.spinner} /> : '−'}
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={99}
        aria-label={ariaLabel}
        className={styles.valueInput}
        disabled={disabled}
        value={value}
        onChange={(event) => {
          const parsed = Number.parseInt(event.target.value, 10);
          if (!Number.isNaN(parsed) && parsed >= min && parsed <= 99) {
            onChange(parsed);
          } else if (event.target.value === '') {
            onChange(min);
          }
        }}
      />
      <button
        type="button"
        className={styles.stepButton}
        aria-label={`${ariaLabel} +1`}
        aria-busy={increasing || undefined}
        disabled={disabled || value >= 99}
        onClick={() => onChange(Math.min(99, value + 1))}
      >
        {increasing ? <span aria-hidden="true" className={buttonStyles.spinner} /> : '+'}
      </button>
    </div>
  );
}
