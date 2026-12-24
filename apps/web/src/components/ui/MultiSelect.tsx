import { useEffect, useMemo, useRef, useState } from 'react';
import styles from './MultiSelect.module.css';

export interface MultiSelectOption {
  value: string;
  label: string;
  group?: string;
}

export interface MultiSelectProps {
  options: MultiSelectOption[];
  selected: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  selectedSummary?: (count: number) => string;
  clearLabel?: string;
  ariaLabel?: string;
  testId?: string;
}

export function MultiSelect({
  options,
  selected,
  onChange,
  placeholder,
  selectedSummary,
  clearLabel = 'Clear',
  ariaLabel,
  testId,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const grouped = useMemo(() => {
    const map = new Map<string, MultiSelectOption[]>();
    for (const opt of options) {
      const key = opt.group ?? '';
      const list = map.get(key);
      if (list) list.push(opt);
      else map.set(key, [opt]);
    }
    return [...map.entries()];
  }, [options]);

  const toggleValue = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const triggerText = useMemo(() => {
    if (selected.length === 0) return placeholder;
    if (selected.length === 1) {
      return (
        options.find((o) => o.value === selected[0])?.label ?? selected[0]
      );
    }
    if (selectedSummary) {
      return selectedSummary(selected.length);
    }
    return `${selected.length} selected`;
  }, [selected, options, placeholder, selectedSummary]);

  return (
    <div className={styles.wrapper} ref={rootRef} data-testid={testId}>
      <button
        type="button"
        className={`${styles.trigger} ${open ? styles.triggerOpen : ''} ${selected.length > 0 ? styles.triggerActive : ''}`}
        aria-label={ariaLabel ?? placeholder}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span
          className={`${styles.triggerLabel} ${selected.length === 0 ? styles.placeholder : ''}`}
        >
          {triggerText}
        </span>
        <span className={styles.caret} aria-hidden="true">
          {open ? '▴' : '▾'}
        </span>
      </button>

      {open && (
        <div
          className={styles.popover}
          role="listbox"
          aria-multiselectable="true"
        >
          {grouped.map(([groupName, items]) => (
            <div key={groupName || '_default'} className={styles.group}>
              {groupName && (
                <div className={styles.groupLabel}>{groupName}</div>
              )}
              {items.map((opt) => {
                const checked = selected.includes(opt.value);
                return (
                  <label
                    key={opt.value}
                    className={`${styles.option} ${checked ? styles.optionChecked : ''}`}
                  >
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={checked}
                      onChange={() => toggleValue(opt.value)}
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          ))}

          {selected.length > 0 && (
            <div className={styles.footer}>
              <button
                type="button"
                className={styles.clearBtn}
                onClick={() => onChange([])}
              >
                {clearLabel}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
