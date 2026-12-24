import type { ReactNode } from 'react';
import styles from './Alert.module.css';

export interface AlertProps {
  tone?: 'info' | 'warning' | 'success' | 'danger';
  title?: string;
  'data-testid'?: string;
  children: ReactNode;
}

export function Alert({
  tone = 'info',
  title,
  'data-testid': testId,
  children,
}: AlertProps) {
  return (
    <div
      role="status"
      className={`${styles.alert} ${styles[tone]}`}
      data-testid={testId}
    >
      {title && <div className={styles.title}>{title}</div>}
      <div>{children}</div>
    </div>
  );
}
