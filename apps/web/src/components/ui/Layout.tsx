import type { ReactNode } from 'react';
import styles from './Layout.module.css';

export type SpaceScale = 1 | 2 | 3 | 4 | 5 | 6 | 8;

const gapMap: Record<SpaceScale, string> = {
  1: styles.gap1,
  2: styles.gap2,
  3: styles.gap3,
  4: styles.gap4,
  5: styles.gap5,
  6: styles.gap6,
  8: styles.gap8,
};

const alignMap = {
  start: styles.alignStart,
  end: styles.alignEnd,
  center: styles.alignCenter,
  stretch: styles.alignStretch,
  baseline: styles.alignBaseline,
};

const justifyMap = {
  start: styles.justifyStart,
  between: styles.justifyBetween,
  end: styles.justifyEnd,
  center: styles.justifyCenter,
};

export interface ContainerProps {
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

export function Container({ size = 'md', children }: ContainerProps) {
  const sizeClass =
    size === 'sm' ? styles.sizeSm : size === 'lg' ? styles.sizeLg : styles.sizeMd;
  return <div className={`${styles.container} ${sizeClass}`}>{children}</div>;
}

export interface StackProps {
  gap?: SpaceScale;
  align?: keyof typeof alignMap;
  children: ReactNode;
}

export function Stack({ gap = 4, align = 'stretch', children }: StackProps) {
  return (
    <div className={`${styles.stack} ${gapMap[gap]} ${alignMap[align]}`}>
      {children}
    </div>
  );
}

export interface InlineProps {
  gap?: SpaceScale;
  align?: keyof typeof alignMap;
  justify?: keyof typeof justifyMap;
  wrap?: boolean;
  children: ReactNode;
}

export function Inline({
  gap = 3,
  align = 'center',
  justify = 'start',
  wrap = false,
  children,
}: InlineProps) {
  return (
    <div
      className={`${styles.inline} ${gapMap[gap]} ${alignMap[align]} ${justifyMap[justify]} ${wrap ? styles.wrap : ''}`}
    >
      {children}
    </div>
  );
}

export interface GridProps {
  columns?: 1 | 2 | 3 | 4 | 'auto';
  gap?: SpaceScale;
  children: ReactNode;
}

export function Grid({ columns = 2, gap = 4, children }: GridProps) {
  const colClass =
    columns === 1
      ? styles.cols1
      : columns === 3
        ? styles.cols3
        : columns === 4
          ? styles.cols4
          : columns === 'auto'
            ? styles.colsAuto
            : styles.cols2;
  return <div className={`${styles.grid} ${colClass} ${gapMap[gap]}`}>{children}</div>;
}
