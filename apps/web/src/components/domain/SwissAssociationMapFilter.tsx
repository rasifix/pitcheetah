import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { SFV_REGIONAL_ASSOCIATIONS } from '@pitcheetah/shared/domain/sfv';
import {
  SWISS_MAP_VIEWBOX,
  SWISS_REGIONAL_MAP_SHAPES,
} from '@pitcheetah/shared/domain/swissMap';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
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
    if (selected.includes(assoc)) {
      onChange(selected.filter((a) => a !== assoc));
    } else {
      const next = [...selected, assoc];
      onChange(SFV_REGIONAL_ASSOCIATIONS.filter((a) => next.includes(a)));
    }
  };

  const handleRegionKeyDown = (
    e: ReactKeyboardEvent<SVGGElement>,
    assoc: SfvRegionalAssociation,
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleAssociation(assoc);
    }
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
  const orderedShapes = useMemo(() => {
    return [...SWISS_REGIONAL_MAP_SHAPES].sort((a, b) => {
      const rank = (id: SfvRegionalAssociation) =>
        id === hovered ? 2 : selected.includes(id) ? 1 : 0;
      return rank(a.id) - rank(b.id);
    });
  }, [hovered, selected]);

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
          aria-label={t.common.regionalAssociation}
          data-testid="swiss-association-map-popover"
        >
          <div className={styles.header}>
            <span className={styles.statusText}>
              {hovered ? (
                <>
                  <span className={styles.statusStrong}>
                    {t.regionalAssociations[hovered]}
                  </span>{' '}
                  · {hoveredCount} {t.directory.tournamentsShort}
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

          <div className={styles.mapFrame}>
            <svg
              className={styles.svg}
              viewBox={SWISS_MAP_VIEWBOX}
              role="img"
              aria-label={t.common.regionalAssociation}
              data-testid="swiss-association-map-svg"
            >
              {/* 1. Interactive SFV Regional Associations (outer association boundaries only, no inner canton borders) */}
              {orderedShapes.map((region) => {
                const isSelected = selected.includes(region.id);
                const isHovered = hovered === region.id;
                const count = counts[region.id] ?? 0;
                const isEmpty = count === 0;
                const fullName = t.regionalAssociations[region.id];

                const groupClasses = [
                  styles.regionGroup,
                  isEmpty ? styles.regionEmpty : '',
                  isHovered ? styles.regionHovered : '',
                  isSelected ? styles.regionSelected : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <g
                    key={region.id}
                    className={groupClasses}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`${fullName} (${count})`}
                    data-testid={`swiss-map-region-${region.id}`}
                    onClick={() => toggleAssociation(region.id)}
                    onKeyDown={(e) => handleRegionKeyDown(e, region.id)}
                    onMouseEnter={() => setHovered(region.id)}
                    onMouseLeave={() =>
                      setHovered((prev) => (prev === region.id ? null : prev))
                    }
                    onFocus={() => setHovered(region.id)}
                    onBlur={() =>
                      setHovered((prev) => (prev === region.id ? null : prev))
                    }
                  >
                    <title>
                      {fullName} ({count} {t.directory.tournamentsShort})
                    </title>
                    {/* Pass 1: Outer association outline (inner half will be covered by Pass 2) */}
                    {region.cantonPaths.map((canton) => (
                      <path
                        key={`outline-${canton.code}`}
                        className={styles.regionOutline}
                        d={canton.path}
                        fill="none"
                      />
                    ))}
                    {/* Pass 2: Seamless fill across all cantons of this SFV association */}
                    {region.cantonPaths.map((canton) => (
                      <path
                        key={`fill-${canton.code}`}
                        className={styles.regionFill}
                        d={canton.path}
                        fillRule="evenodd"
                      />
                    ))}
                  </g>
                );
              })}

              {/* 2. Top-most regional labels, leader lines & tournament counts */}
              <g className={styles.labelsLayer} aria-hidden="true">
                {SWISS_REGIONAL_MAP_SHAPES.map((region) => {
                  const isSelected = selected.includes(region.id);
                  const count = counts[region.id] ?? 0;
                  const isEmpty = count === 0;
                  const hasLeader =
                    region.anchorX !== undefined &&
                    region.anchorY !== undefined;
                  const labelClasses = [
                    styles.labelGroup,
                    isEmpty ? styles.labelEmpty : '',
                    isSelected && !hasLeader ? styles.labelSelected : '',
                    isSelected && hasLeader ? styles.labelSelectedLeader : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  const leaderEndY =
                    hasLeader && region.anchorY !== undefined
                      ? region.labelY > region.anchorY
                        ? region.labelY - 12
                        : region.labelY + 12
                      : region.labelY;

                  return (
                    <g key={region.id} className={labelClasses}>
                      {hasLeader && (
                        <>
                          <line
                            className={styles.leaderLine}
                            x1={region.anchorX}
                            y1={region.anchorY}
                            x2={region.labelX}
                            y2={leaderEndY}
                          />
                          <circle
                            className={styles.leaderDot}
                            cx={region.anchorX}
                            cy={region.anchorY}
                            r={3.2}
                          />
                        </>
                      )}
                      <text
                        className={styles.regionLabel}
                        x={region.labelX}
                        y={
                          count > 0 && !hasLeader
                            ? region.labelY - 7
                            : region.labelY
                        }
                      >
                        {region.id}
                      </text>
                      {count > 0 && !hasLeader && (
                        <text
                          className={styles.regionCount}
                          x={region.labelX}
                          y={region.labelY + 11}
                        >
                          {count}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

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
