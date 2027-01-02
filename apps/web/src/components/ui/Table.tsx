import { useEffect } from 'react';
import type { ReactNode } from 'react';
import styles from './Table.module.css';

export interface TableColumn<T> {
  key: string;
  header: string;
  mobileHeader?: string;
  numeric?: boolean;
  align?: 'left' | 'right';
  render: (row: T, index: number) => ReactNode;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  compact?: boolean;
  mobileCompact?: boolean;
  isRowHighlighted?: (row: T) => boolean;
  /** Spotlights the matching row above a full-page dimmed backdrop (e.g. inline edit focus) */
  isRowFocused?: (row: T) => boolean;
  /** Called when the user clicks the dimmed backdrop or presses Escape */
  onCancelFocus?: () => void;
}

export function Table<T>({
  columns,
  rows,
  rowKey,
  compact = false,
  mobileCompact = false,
  isRowHighlighted,
  isRowFocused,
  onCancelFocus,
}: TableProps<T>) {
  const hasFocusedRow = Boolean(isRowFocused && rows.some((r) => isRowFocused(r)));

  useEffect(() => {
    if (!hasFocusedRow || !onCancelFocus) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancelFocus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hasFocusedRow, onCancelFocus]);

  return (
    <div
      className={`${styles.wrapper} ${mobileCompact ? styles.mobileCompactWrapper : ''} ${hasFocusedRow ? styles.wrapperFocused : ''}`}
    >
      {hasFocusedRow && (
        <div
          className={styles.focusBackdrop}
          data-testid="table-focus-backdrop"
          aria-hidden="true"
          onClick={onCancelFocus}
        />
      )}
      <table className={`${styles.table} ${compact ? styles.compact : ''} ${mobileCompact ? styles.mobileCompact : ''}`}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={
                  col.numeric
                    ? styles.numeric
                    : col.align === 'right'
                      ? styles.alignRight
                      : undefined
                }
                data-column-key={col.key}
              >
                <span className={styles.headerDefault}>{col.header}</span>
                <span className={styles.headerMobile}>
                  {col.mobileHeader ?? col.header}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const focused = Boolean(isRowFocused?.(row));
            const highlighted = Boolean(isRowHighlighted?.(row));
            return (
              <tr
                key={rowKey(row)}
                data-focused={focused ? 'true' : undefined}
                data-highlighted={highlighted ? 'true' : undefined}
                className={
                  !focused && highlighted
                    ? styles.highlighted
                    : undefined
                }
              >
                {columns.map((col) => {
                  const classes = [
                    col.numeric
                      ? styles.numeric
                      : col.align === 'right'
                        ? styles.alignRight
                        : '',
                    focused ? styles.focusedCell : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <td
                      key={col.key}
                      className={classes || undefined}
                      data-column-key={col.key}
                    >
                      {col.render(row, index)}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
