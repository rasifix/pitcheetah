import { useEffect, useMemo, useRef, useState } from 'react';
import { SFV_REGIONAL_ASSOCIATIONS } from '@pitcheetah/shared/domain/sfv';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  orderAssociationShapes,
  toggleAssociationSelection,
} from './swissAssociationMapModel';
import { SwissAssociationMapSvg } from './SwissAssociationMapSvg';
import styles from './SwissAssociationMapFilter.module.css';

export interface SwissAssociationMapFilterProps {
  selected: SfvRegionalAssociation[];
  onChange: (next: SfvRegionalAssociation[]) => void;
  counts?: Partial<Record<SfvRegionalAssociation, number>>;
  testId?: string;
}

export function SwissAssociationMapFilter({
  selected,
  onChange,
  counts = {},
  testId = 'directory-association-map-filter',
}: SwissAssociationMapFilterProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<SfvRegionalAssociation | null>(null);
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

  const toggleAssociation = (assoc: SfvRegionalAssociation) => {
    onChange(toggleAssociationSelection(selected, assoc));
  };

  const triggerText = useMemo(() => {
    if (selected.length === 0) return t.common.allAssociations;
    if (selected.length === 1) {
      return t.regionalAssociations[selected[0]];
    }
    return t.directory.associationsSelectedCount.replace(
      '{count}',
      String(selected.length),
    );
  }, [
    selected,
    t.common.allAssociations,
    t.regionalAssociations,
    t.directory.associationsSelectedCount,
  ]);

  // Draw selected and hovered regions last so their outer association border sits cleanly on top
  const orderedShapes = useMemo(
    () => orderAssociationShapes(selected, hovered),
    [hovered, selected],
  );

  const hoveredCount = hovered ? (counts[hovered] ?? 0) : 0;

  return (
    <div className={styles.wrapper} ref={rootRef} data-testid={testId}>
      <button
        type="button"
        className={`${styles.trigger} ${open ? styles.triggerOpen : ''} ${selected.length > 0 ? styles.triggerActive : ''}`}
        aria-label={t.common.allAssociations}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={styles.triggerMain}>
          <svg
            className={styles.mapIcon}
            viewBox="0 0 24 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 10.5L5.5 7.5L9.5 3.5L14 2.5L19 4L22.5 7.5L21 11L17.5 10.5L15 14L12.5 11.5L7.5 13L4 12L2 10.5Z"
              fill="currentColor"
              fillOpacity="0.2"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
          <span
            className={`${styles.triggerLabel} ${selected.length === 0 ? styles.placeholder : ''}`}
          >
            {triggerText}
          </span>
        </span>
        <span className={styles.caret} aria-hidden="true">
          {open ? '▴' : '▾'}
        </span>
      </button>

      {open && (
        <div
          className={styles.popover}
          role="dialog"
          aria-label={t.fields.regionalAssociation}
          data-testid="swiss-association-map-popover"
        >
          <div className={styles.header}>
            <span className={styles.statusText}>
              {hovered ? (
                <>
                  <span className={styles.statusStrong}>
                    {t.regionalAssociations[hovered]}
                  </span>{' '}
                  · {hoveredCount} {t.fields.tournaments}
                </>
              ) : (
                t.directory.mapFilterHint
              )}
            </span>
            {selected.length > 0 && (
              <button
                type="button"
                className={styles.clearBtn}
                onClick={() => onChange([])}
              >
                {t.directory.showAllAssociations}
              </button>
            )}
          </div>

          <SwissAssociationMapSvg
            orderedShapes={orderedShapes}
            selection={{ selected, hovered, counts }}
            onToggle={toggleAssociation}
            onHover={setHovered}
          />

          <div className={styles.pillGrid}>
            {SFV_REGIONAL_ASSOCIATIONS.map((assoc) => {
              const isSelected = selected.includes(assoc);
              const count = counts[assoc] ?? 0;
              return (
                <button
                  key={assoc}
                  type="button"
                  className={`${styles.pill} ${isSelected ? styles.pillSelected : ''}`}
                  aria-pressed={isSelected}
                  title={t.regionalAssociations[assoc]}
                  onMouseEnter={() => setHovered(assoc)}
                  onMouseLeave={() =>
                    setHovered((prev) => (prev === assoc ? null : prev))
                  }
                  onClick={() => toggleAssociation(assoc)}
                >
                  <span>{assoc}</span>
                  {count > 0 && (
                    <span className={styles.pillCount}>{count}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
