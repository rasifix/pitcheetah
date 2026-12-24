import { useEffect, useRef, useState } from 'react';
import buttonStyles from './Button.module.css';
import styles from './DropdownMenu.module.css';

export interface DropdownMenuItem {
  id: string;
  label: string;
  active?: boolean;
  loading?: boolean;
  closeOnSelect?: boolean;
  danger?: boolean;
  dividerBefore?: boolean;
  onSelect: () => void;
}

export interface DropdownMenuProps {
  label: string;
  items: DropdownMenuItem[];
  align?: 'left' | 'right';
  tone?: 'light' | 'dark';
}

export function DropdownMenu({
  label,
  items,
  align = 'right',
  tone = 'dark',
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        className={`${styles.trigger} ${tone === 'light' ? styles.triggerLight : styles.triggerDark}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span>{label}</span>
        <span className={styles.caret} aria-hidden="true">
          ▼
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className={`${styles.menu} ${align === 'left' ? styles.alignLeft : styles.alignRight}`}
        >
          {items.map((item) => (
            <div key={item.id}>
              {item.dividerBefore && <div className={styles.divider} />}
              <button
                type="button"
                role="menuitem"
                disabled={item.loading}
                aria-busy={item.loading || undefined}
                className={`${styles.item} ${item.active ? styles.itemActive : ''} ${item.danger ? styles.itemDanger : ''}`}
                onClick={() => {
                  item.onSelect();
                  if (item.closeOnSelect !== false) setOpen(false);
                }}
              >
                {item.loading && <span aria-hidden="true" className={buttonStyles.spinner} />}
                <span>{item.label}</span>
                {item.active && <span aria-hidden="true">✓</span>}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
