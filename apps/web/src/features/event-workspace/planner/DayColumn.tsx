import {
  type EvaluatedDaySchedule,
  formatTimeMinutes,
} from '@pitcheetah/shared/domain/planner';
import { useI18n } from '../../../i18n/I18nContext';
import { Badge, Inline, Text } from '../../../components/ui';
import type {
  PlannerDraftItem,
  PlannerActions,
  PlannerDragController,
} from './types';
import { PX_PER_MINUTE, trackLayout } from './timeline';
import { formatDayShortLabel } from './plannerItems';
import styles from './EventSchedulePlanner.module.css';
import { TournamentBlock } from './TournamentBlock';

export interface DayColumnSlot {
  eval: EvaluatedDaySchedule;
  startMin: number;
  endMin: number;
}

export function DayColumn({
  day,
  items,
  layout,
  drag,
  actions,
}: {
  day: DayColumnSlot;
  items: PlannerDraftItem[];
  layout: ReturnType<typeof trackLayout>;
  drag: PlannerDragController;
  actions: PlannerActions;
}) {
  const { eval: dayEval, startMin: dayStartMin, endMin: dayEndMin } = day;
  const { locale, t } = useI18n();
  const {
    dragging,
    dragPreview,
    setDragPreview,
    handleDayDragOver,
    handleDayDrop,
  } = drag;
  const { totalTrackHeightPx, hourTicks, overflowExtraMin, baseTrackHeightPx } =
    layout;
  const isDragTarget = dragPreview?.date === dayEval.date;
  const ghostOverflows =
    isDragTarget &&
    dragPreview.startMinutes + dragPreview.durationMinutes > dayEndMin;
  const ghostOverlaps =
    isDragTarget &&
    dayEval.placements.some(
      (pl) =>
        pl.id !== dragging?.id &&
        dragPreview.startMinutes < pl.endMinutes &&
        pl.startMinutes <
          dragPreview.startMinutes + dragPreview.durationMinutes,
    );

  return (
    <div
      data-testid={`planner-day-${dayEval.date}`}
      className={styles.dayColumn}
    >
      <div
        className={`${styles.dayHeader} ${
          dayEval.hasIssues ? styles.dayHeaderIssue : ''
        }`}
      >
        <Text as="h3" size="sm" weight="bold">
          {formatDayShortLabel(dayEval.date, locale)}
        </Text>
        {(dayEval.hasOverflow || dayEval.hasOverlap) && (
          <Inline gap={1} justify="center" wrap>
            {dayEval.hasOverflow ? (
              <Badge tone="danger">{t.organizer.planner.overflowBadge}</Badge>
            ) : (
              <Badge tone="danger">{t.organizer.planner.overlapBadge}</Badge>
            )}
          </Inline>
        )}
      </div>

      <div
        className={`${styles.dayTrack} ${
          isDragTarget ? styles.dayTrackDragOver : ''
        }`}
        style={{ height: `${totalTrackHeightPx}px` }}
        onDragOver={(e) => handleDayDragOver(e, dayEval.date)}
        onDragLeave={() => {
          if (dragPreview?.date === dayEval.date) {
            setDragPreview(null);
          }
        }}
        onDrop={(e) => handleDayDrop(e, dayEval.date)}
      >
        {/* Hour & half-hour grid lines */}
        {hourTicks.map((min) => {
          const topPx = Math.round((min - dayStartMin) * PX_PER_MINUTE);
          const halfTopPx = Math.round(
            (min + 30 - dayStartMin) * PX_PER_MINUTE,
          );
          return (
            <div key={min}>
              {topPx > 0 && (
                <div className={styles.hourLine} style={{ top: `${topPx}px` }} />
              )}
              {halfTopPx < totalTrackHeightPx && (
                <div
                  className={styles.halfHourLine}
                  style={{ top: `${halfTopPx}px` }}
                />
              )}
            </div>
          );
        })}

        {/* Day End Cutoff Line & Hatched Overflow Zone */}
        {overflowExtraMin > 0 && (
          <>
            <div
              className={styles.dayCutoffLine}
              style={{ top: `${baseTrackHeightPx}px` }}
            />
            <div
              className={styles.overflowZone}
              style={{ top: `${baseTrackHeightPx}px` }}
            />
          </>
        )}

        {/* Drag Ghost Indicator */}
        {isDragTarget && dragPreview && (
          <div
            className={`${styles.dropGhost} ${
              ghostOverflows || ghostOverlaps ? styles.dropGhostInvalid : ''
            }`}
            style={{
              top: `${Math.round(
                (dragPreview.startMinutes - dayStartMin) * PX_PER_MINUTE,
              )}px`,
              height: `${Math.max(
                36,
                Math.round(dragPreview.durationMinutes * PX_PER_MINUTE),
              )}px`,
            }}
          >
            <Text size="xs" weight="bold" tabular>
              {formatTimeMinutes(dragPreview.startMinutes)} –{' '}
              {formatTimeMinutes(
                dragPreview.startMinutes + dragPreview.durationMinutes,
              )}
            </Text>
            <Text size="xs" tone="muted">
              {t.organizer.planner.dropHereHint}
            </Text>
          </div>
        )}

        {/* Placed Proportional Tournament Blocks */}
        {dayEval.placements.map((pl) => {
          const item = items.find((i) => i.id === pl.id);
          if (!item) return null;

          return (
            <TournamentBlock
              key={item.id}
              item={item}
              pl={pl}
              dayStartMin={dayStartMin}
              drag={drag}
              actions={actions}
            />
          );
        })}
      </div>
    </div>
  );
}
