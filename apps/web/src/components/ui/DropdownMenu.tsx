import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Spinner } from './Spinner';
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
  ariaLabel?: string;
  items: DropdownMenuItem[];
  align?: 'left' | 'right';
  tone?: 'light' | 'dark';
  fixed?: boolean;
}

export function DropdownMenu({
  label,
  ariaLabel,
  items,
  align = 'right',
  tone = 'dark',
  fixed = false,
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open || !fixed) return;

    function updatePosition() {
      const trigger = rootRef.current?.querySelector('button');
      const menu = menuRef.current;
      if (!trigger || !menu) return;

      const triggerRect = trigger.getBoundingClientRect();
      const menuRect = menu.getBoundingClientRect();
      const menuWidth = menuRect.width || 224;
      const menuHeight = menuRect.height;
      const below = triggerRect.bottom + 8;
      const maxTop = Math.max(8, window.innerHeight - menuHeight - 8);
      const top = Math.min(
        triggerRect.top > menuHeight + 16 && below + menuHeight > window.innerHeight - 8
          ? triggerRect.top - menuHeight - 8
          : below,
        maxTop,
      );
      const desiredLeft = align === 'right'
        ? triggerRect.right - menuWidth
        : triggerRect.left;
      const left = Math.max(8, Math.min(desiredLeft, window.innerWidth - menuWidth - 8));
      setPosition({ top, left });
    }

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [align, fixed, open]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !menuRef.current?.contains(target)) {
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
        aria-label={ariaLabel}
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
          ref={menuRef}
          role="menu"
          className={`${styles.menu} ${fixed ? styles.menuFixed : align === 'left' ? styles.alignLeft : styles.alignRight}`}
          style={fixed ? { top: position?.top ?? 0, left: position?.left ?? 0, visibility: position ? 'visible' : 'hidden' } : undefined}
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
                {item.loading && <Spinner />}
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
