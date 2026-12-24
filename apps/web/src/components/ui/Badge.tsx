import type { ReactNode } from 'react';
import styles from './Badge.module.css';

export type BadgeTone =
  | 'neutral'
  | 'primary'
  | 'live'
  | 'success'
  | 'warning'
  | 'danger'
  | 'field'
  | 'category';

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      {tone === 'live' && <span className={styles.pulseDot} aria-hidden="true" />}
      {children}
    </span>
  );
}
