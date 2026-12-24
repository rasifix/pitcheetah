import styles from './WizardProgress.module.css';

export interface WizardProgressStep {
  id: string;
  label: string;
}

export interface WizardProgressProps {
  steps: WizardProgressStep[];
  currentIndex: number;
  stepCounterText: string;
  onJumpTo?: (index: number) => void;
}

export function WizardProgress({
  steps,
  currentIndex,
  stepCounterText,
  onJumpTo,
}: WizardProgressProps) {
  const currentStep = steps[currentIndex];

  return (
    <div className={styles.root} role="region" aria-label={stepCounterText}>
      <div className={styles.header}>
        <span className={styles.counter}>{stepCounterText}</span>
        {currentStep && (
          <span className={styles.title}>{currentStep.label}</span>
        )}
      </div>

      <div
        className={styles.segments}
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const canClick = Boolean(onJumpTo && isDone);
          const classes = [
            styles.segment,
            isDone ? styles.segmentDone : '',
            isCurrent ? styles.segmentCurrent : '',
            canClick ? styles.segmentClickable : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={step.id}
              type="button"
              className={classes}
              disabled={!canClick}
              title={step.label}
              aria-label={`${idx + 1}. ${step.label}`}
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => canClick && onJumpTo?.(idx)}
            />
          );
        })}
      </div>
    </div>
  );
}
