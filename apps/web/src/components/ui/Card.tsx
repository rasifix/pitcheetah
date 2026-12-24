import type { ReactNode } from 'react';
import styles from './Card.module.css';

export interface CardProps {
  tone?: 'default' | 'subtle' | 'highlight' | 'live';
  interactive?: boolean;
  'data-testid'?: string;
  children: ReactNode;
}

export function Card({
  tone = 'default',
  interactive = false,
  'data-testid': testId,
  children,
}: CardProps) {
  const toneClass =
    tone === 'subtle'
      ? styles.toneSubtle
      : tone === 'highlight'
        ? styles.toneHighlight
        : tone === 'live'
          ? styles.toneLive
          : '';

  return (
    <section
      className={`${styles.card} ${toneClass} ${interactive ? styles.interactive : ''}`}
      data-testid={testId}
    >
      {children}
    </section>
  );
}

export function CardHeader({ children }: { children: ReactNode }) {
  return <div className={styles.header}>{children}</div>;
}

export function CardBody({
  compact = false,
  children,
}: {
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={compact ? styles.bodyCompact : styles.body}>{children}</div>
  );
}

export function CardFooter({ children }: { children: ReactNode }) {
  return <div className={styles.footer}>{children}</div>;
}
