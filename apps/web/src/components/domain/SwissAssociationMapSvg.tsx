import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  SWISS_MAP_VIEWBOX,
  SWISS_REGIONAL_MAP_SHAPES,
} from '@pitcheetah/shared/domain/swissMap';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { joinClassNames } from './swissAssociationMapModel';
import styles from './SwissAssociationMapFilter.module.css';

type MapRegionShape = (typeof SWISS_REGIONAL_MAP_SHAPES)[number];

export function SwissAssociationMapSvg({
  orderedShapes,
  selection,
  onToggle,
  onHover,
}: {
  orderedShapes: readonly MapRegionShape[];
  selection: {
    selected: SfvRegionalAssociation[];
    hovered: SfvRegionalAssociation | null;
    counts: Partial<Record<SfvRegionalAssociation, number>>;
  };
  onToggle: (assoc: SfvRegionalAssociation) => void;
  onHover: (assoc: SfvRegionalAssociation | null) => void;
}) {
  const { t } = useI18n();
  const { selected, hovered, counts } = selection;

  const handleRegionKeyDown = (
    e: ReactKeyboardEvent<SVGGElement>,
    assoc: SfvRegionalAssociation,
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggle(assoc);
    }
  };

  return (
    <div className={styles.mapFrame}>
      <svg
        className={styles.svg}
        viewBox={SWISS_MAP_VIEWBOX}
        role="img"
        aria-label={t.fields.regionalAssociation}
        data-testid="swiss-association-map-svg"
      >
        {/* 1. Interactive SFV Regional Associations (outer association boundaries only, no inner canton borders) */}
        {orderedShapes.map((region) => {
          const isSelected = selected.includes(region.id);
          const isHovered = hovered === region.id;
          const count = counts[region.id] ?? 0;
          const isEmpty = count === 0;
          const fullName = t.regionalAssociations[region.id];

          const groupClasses = joinClassNames(
            styles.regionGroup,
            isEmpty && styles.regionEmpty,
            isHovered && styles.regionHovered,
            isSelected && styles.regionSelected,
          );

          return (
            <g
              key={region.id}
              className={groupClasses}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`${fullName} (${count})`}
              data-testid={`swiss-map-region-${region.id}`}
              onClick={() => onToggle(region.id)}
              onKeyDown={(e) => handleRegionKeyDown(e, region.id)}
              onMouseEnter={() => onHover(region.id)}
              onMouseLeave={() => onHover(hovered === region.id ? null : hovered)}
              onFocus={() => onHover(region.id)}
              onBlur={() => onHover(hovered === region.id ? null : hovered)}
            >
              <title>
                {fullName} ({count} {t.fields.tournaments})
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
              region.anchorX !== undefined && region.anchorY !== undefined;
            const labelClasses = joinClassNames(
              styles.labelGroup,
              isEmpty && styles.labelEmpty,
              isSelected && !hasLeader && styles.labelSelected,
              isSelected && hasLeader && styles.labelSelectedLeader,
            );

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
                  y={count > 0 && !hasLeader ? region.labelY - 7 : region.labelY}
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
  );
}
