import type { ReactNode } from 'react';
import styles from './Accordion.module.css';

export interface AccordionItemProps {
  open: boolean;
  onToggle: () => void;
  header: ReactNode;
  children: ReactNode;
  'data-testid'?: string;
}

export function Accordion({ children }: { children: ReactNode }) {
  return <div className={styles.list}>{children}</div>;
}

export function AccordionItem({
  open,
  onToggle,
  header,
  children,
  'data-testid': testId,
}: AccordionItemProps) {
  return (
    <section
      className={`${styles.item} ${open ? styles.itemOpen : ''}`}
      data-testid={testId}
    >
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        onClick={onToggle}
      >
        <span className={styles.triggerMain}>{header}</span>
        <span
          className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
          aria-hidden="true"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
          >
            <path
              d="M6 3.5L10.5 8L6 12.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
            />
          </svg>
        </span>
      </button>
      {open && <div className={styles.panel}>{children}</div>}
    </section>
  );
}
