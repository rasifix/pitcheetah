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
  const normalizedEyebrow = eyebrow?.trim();
  const normalizedBack = back?.label.trim();
  const showEyebrowAfterBack = Boolean(
    normalizedEyebrow && normalizedEyebrow !== normalizedBack,
  );
  const hasEyebrowLine = Boolean(back || normalizedEyebrow);

  const header = (
    <header
      className={
        variant === 'banner'
          ? `${styles.header} ${styles.headerBanner}`
          : styles.header
      }
    >
      <div className={styles.row}>
        <div>
          {hasEyebrowLine && (
            <div className={styles.eyebrow}>
              {back && (
                <Link to={back.to} className={styles.backLink}>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M10 3.5L5.5 8L10 12.5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="square"
                    />
                  </svg>
                  <span>{back.label}</span>
                </Link>
              )}
              {back && showEyebrowAfterBack && (
                <span className={styles.eyebrowSep} aria-hidden="true">
                  /
                </span>
              )}
              {(!back || showEyebrowAfterBack) && normalizedEyebrow && (
                <span>{normalizedEyebrow}</span>
              )}
            </div>
          )}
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
