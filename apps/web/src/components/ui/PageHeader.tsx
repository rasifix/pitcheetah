import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Container } from './Layout';
import styles from './PageHeader.module.css';

export interface PageHeaderBackLink {
  to: string;
  label: string;
}

export interface PageHeaderProps {
  back?: PageHeaderBackLink;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  variant?: 'default' | 'banner';
  containerSize?: 'sm' | 'md' | 'lg';
}

export function PageHeader({
  back,
  eyebrow,
  title,
  subtitle,
  meta,
  actions,
  variant = 'default',
  containerSize = 'lg',
}: PageHeaderProps) {
  const header = (
    <header
      className={
        variant === 'banner'
          ? `${styles.header} ${styles.headerBanner}`
          : styles.header
      }
    >
      {back && (
        <div>
          <Link to={back.to} className={styles.backLink}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M10 3.5L5.5 8L10 12.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
              />
            </svg>
            <span>{back.label}</span>
          </Link>
        </div>
      )}
      <div className={styles.row}>
        <div>
          {eyebrow && <div className={styles.eyebrow}>{eyebrow}</div>}
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          {meta && <div className={styles.meta}>{meta}</div>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </header>
  );

  if (variant === 'banner') {
    return (
      <div className={styles.banner}>
        <Container size={containerSize}>{header}</Container>
      </div>
    );
  }

  return header;
}
