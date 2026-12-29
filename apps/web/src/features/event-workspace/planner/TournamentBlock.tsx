import { Link } from 'react-router-dom';
import {
  type EvaluatedPlacedTournament,
  formatTimeMinutes,
  PLANNER_SNAP_MINUTES,
} from '@pitcheetah/shared/domain/planner';
import { evaluateTournamentTimeGuidelines } from '@pitcheetah/shared/domain/schedule';
import { useI18n } from '../../../i18n/I18nContext';
import { Badge, Inline } from '../../../components/ui';
import { formatDurationHoursMinutes } from '../../../components/domain/formatHelpers';
import type {
  PlannerDraftItem,
  PlannerActions,
  PlannerDragController,
} from './types';
import { PX_PER_MINUTE } from './timeline';
import styles from './EventSchedulePlanner.module.css';

// Keep the compact action buttons inside the draggable timeline block.
export function TournamentBlock({
  item,
  pl,
  dayStartMin,
  drag,
  actions,
}: {
  item: PlannerDraftItem;
  pl: EvaluatedPlacedTournament;
  dayStartMin: number;
  drag: PlannerDragController;
  actions: PlannerActions;
}) {
  const { dragging, handleDragStartItem, handleDragEnd } = drag;
  const { getDisplayName, handleNudge, getTournamentHref, handleUnschedule } =
    actions;
  const tournamentHref = getTournamentHref?.(item.id);
  const { t } = useI18n();
  const guidelines = evaluateTournamentTimeGuidelines(item);
  const topPx = Math.max(
    0,
    Math.round((pl.startMinutes - dayStartMin) * PX_PER_MINUTE),
  );
  const heightPx = Math.max(48, Math.round(pl.durationMinutes * PX_PER_MINUTE));

  const blockClasses = [
    styles.placedBlock,
    item.locked ? styles.placedBlockLocked : '',
    !item.locked && pl.hasFitIssue
      ? styles.placedBlockIssue
      : !item.locked && guidelines.hasWarning
        ? styles.placedBlockWarning
        : '',
    dragging?.id === item.id ? styles.placedBlockDragging : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      data-testid={`placed-item-${item.id}`}
      data-duration-minutes={pl.durationMinutes}
      draggable={!item.locked}
      onDragStart={(e) => handleDragStartItem(e, item, true)}
      onDragEnd={handleDragEnd}
      className={blockClasses}
      style={{
        top: `${topPx}px`,
        height: `${heightPx}px`,
      }}
    >
      <div>
        <div className={styles.blockTopRow}>
          <span className={styles.blockTime}>
            {formatTimeMinutes(pl.startMinutes)} –{' '}
            {formatTimeMinutes(pl.endMinutes)}
          </span>
          <Inline gap={1}>
            <Badge tone={pl.hasFitIssue ? 'danger' : 'primary'}>
              {formatDurationHoursMinutes(pl.durationMinutes)}
            </Badge>
            {item.locked && <Badge tone="neutral">{t.organizer.planner.lockedBadge}</Badge>}
          </Inline>
        </div>

        <div className={styles.blockTitle}>{getDisplayName(item)}</div>

        {heightPx >= 82 && (
          <div className={styles.blockMeta}>
            {item.maxTeams} {t.fields.teams} · {item.groupCount}{' '}
            {t.organizer.planner.groupsShort} · {item.fieldCount} {t.organizer.planner.fieldsShort} ·{' '}
            {item.playTimeMinutes}+{item.pauseMinutes} min
          </div>
        )}

        {heightPx >= 104 && (pl.overflowsDayEnd || pl.hasOverlap) && (
          <Inline gap={1} wrap>
            {pl.overflowsDayEnd && (
              <Badge tone="danger">{t.organizer.planner.overflowBadge}</Badge>
            )}
            {pl.hasOverlap && <Badge tone="danger">{t.organizer.planner.overlapBadge}</Badge>}
          </Inline>
        )}
      </div>

      {(!item.locked || tournamentHref) && (
        <div
          className={styles.blockActions}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {!item.locked && (
            <>
              <button
                type="button"
                className={styles.miniBtn}
                onClick={() => handleNudge(item, -PLANNER_SNAP_MINUTES)}
                aria-label={t.organizer.planner.earlierBtn}
                title={t.organizer.planner.earlierBtn}
              >
                ↑
              </button>
              <button
                type="button"
                className={styles.miniBtn}
                onClick={() => handleNudge(item, PLANNER_SNAP_MINUTES)}
                aria-label={t.organizer.planner.laterBtn}
                title={t.organizer.planner.laterBtn}
              >
                ↓
              </button>
            </>
          )}
          {tournamentHref && (
            <Link to={tournamentHref} className={styles.miniBtn}>
              {t.organizer.planner.openTournamentLink}
            </Link>
          )}
          {!item.locked && (
            <button
              type="button"
              className={`${styles.miniBtn} ${styles.miniBtnDanger}`}
              onClick={() => handleUnschedule(item)}
              aria-label={t.actions.remove}
              title={t.actions.remove}
            >
              ×
            </button>
          )}
        </div>
      )}
    </div>
  );
}
