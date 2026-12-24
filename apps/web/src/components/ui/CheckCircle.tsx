import styles from './CheckCircle.module.css';

export interface CheckCircleProps {
  /** Accessible label & hover tooltip (e.g. "SFV OK") */
  label: string;
}

export function CheckCircle({ label }: CheckCircleProps) {
  return (
    <span
      className={styles.circle}
      role="img"
      aria-label={label}
      title={label}
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2.5 6.2L5 8.7L9.5 3.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
