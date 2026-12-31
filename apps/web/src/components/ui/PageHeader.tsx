import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Container } from './Layout';
import styles from './PageHeader.module.css';

export interface PageHeaderBreadcrumb {
  label: string;
  to?: string;
}

export interface PageHeaderProps {
  breadcrumbs?: PageHeaderBreadcrumb[];
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  variant?: 'default' | 'banner';
  containerSize?: 'sm' | 'md' | 'lg';
}

export function PageHeader({
  breadcrumbs,
  eyebrow,
  title,
  subtitle,
  meta,
  actions,
  variant = 'default',
  containerSize = 'lg',
}: PageHeaderProps) {
  const trail = (breadcrumbs ?? []).filter((item) => item.label.trim().length > 0);
  const normalizedEyebrow = eyebrow?.trim();
  const lastTrailLabel = trail[trail.length - 1]?.label.trim();
  const items: PageHeaderBreadcrumb[] =
    trail.length > 0 && normalizedEyebrow && normalizedEyebrow !== lastTrailLabel
      ? [...trail, { label: normalizedEyebrow }]
      : trail;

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
          {items.length > 0 ? (
            <nav className={styles.breadcrumbNav} aria-label="Breadcrumb">
              <ol className={styles.breadcrumbList}>
                {items.map((item, index) => {
                  const isLast = index === items.length - 1;
                  const isLink = Boolean(item.to);
                  return (
                    <li
                      key={`${item.to ?? 'current'}-${item.label}-${index}`}
                      className={
                        isLink
                          ? `${styles.breadcrumbItem} ${styles.breadcrumbItemLink}`
                          : styles.breadcrumbItem
                      }
                    >
                      {index > 0 && (
                        <span className={styles.eyebrowSep} aria-hidden="true">
                          /
                        </span>
                      )}
                      {item.to ? (
                        <Link to={item.to} className={styles.breadcrumbLink}>
                          {item.label}
                        </Link>
                      ) : (
                        <span
                          className={styles.breadcrumbCurrent}
                          aria-current={isLast ? 'page' : undefined}
                        >
                          {item.label}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          ) : (
            normalizedEyebrow && (
              <div className={styles.eyebrow}>{normalizedEyebrow}</div>
            )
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
