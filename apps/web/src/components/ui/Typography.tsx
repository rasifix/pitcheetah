import type { ReactNode } from 'react';
import styles from './Typography.module.css';

export interface TextProps {
  as?: 'p' | 'span' | 'div' | 'h2' | 'h3' | 'h4';
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl';
  tone?: 'default' | 'muted' | 'subtle' | 'primary' | 'danger';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  tabular?: boolean;
  children: ReactNode;
}

export function Text({
  as = 'p',
  size = 'sm',
  tone = 'default',
  weight = 'regular',
  tabular = false,
  children,
}: TextProps) {
  const Tag = as;
  return (
    <Tag
      className={`${styles[size]} ${styles[tone]} ${styles[weight]} ${tabular ? styles.tabular : ''}`}
    >
      {children}
    </Tag>
  );
}
