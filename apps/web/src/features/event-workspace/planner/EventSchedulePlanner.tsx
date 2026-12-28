import { useMemo, useState } from 'react';
import {
  calculateTournamentDurationMinutes,
  DEFAULT_DAY_END_TIME,
  DEFAULT_DAY_START_TIME,
  evaluateDaySchedule,
  findNextAvailableSlotOnDay,
  formatTimeMinutes,
  getEventDays,
  isTournamentScheduled,
  parseTimeMinutes,
} from '@pitcheetah/shared/domain/planner';
import { useI18n } from '../../../i18n/I18nContext';
import type { CreateTournamentInput } from '../../../api/types';
import { Stack } from '../../../components/ui';
import { PlannerToolbar } from './PlannerToolbar';
import { TimeRuler } from './TimeRuler';
import { formatTournamentLabel } from '../../../components/domain/formatHelpers';
import type { PlannerDraftItem, EventSchedulePlannerProps } from './types';
import { clampStart, trackLayout } from './timeline';
import { tournamentFields } from './plannerItems';
import { usePlannerDrag } from './usePlannerDrag';
import styles from './EventSchedulePlanner.module.css';
import { UnscheduledTray } from './UnscheduledTray';
import { DayColumn } from './DayColumn';
import { PlannerEditModal } from './PlannerEditModal';

export function EventSchedulePlanner({
  scheduleWindow,
  items,
  onUpdateItem,
  onAddAnother,
  ruleTemplates,
}: EventSchedulePlannerProps) {
  const {
    startDate,
    endDate,
    days: explicitDays,
    onChangeDays,
    dayStartTime = DEFAULT_DAY_START_TIME,
    dayEndTime = DEFAULT_DAY_END_TIME,
    onChangeDayWindow,
  } = scheduleWindow;
  const { t } = useI18n();
  const [editingId, setEditingId] = useState<string | null>(null);
  const days = useMemo(
    () =>
      explicitDays && explicitDays.length > 0
        ? explicitDays
        : getEventDays(startDate, endDate),
    [explicitDays, startDate, endDate],
  );

  const dayStartMin = parseTimeMinutes(dayStartTime);
  const dayEndMin = Math.max(dayStartMin + 60, parseTimeMinutes(dayEndTime));
  const baseAvailableMin = dayEndMin - dayStartMin;

  const unscheduledItems = useMemo(
    () => items.filter((item) => !isTournamentScheduled(item)),
    [items],
  );
  const scheduledCount = items.length - unscheduledItems.length;

  const dayEvaluations = useMemo(
    () =>
      days.map((date) =>
        evaluateDaySchedule(date, items, dayStartTime, dayEndTime),
      ),
    [days, items, dayStartTime, dayEndTime],
  );

  const anyDayHasIssues = dayEvaluations.some((d) => d.hasIssues);
  const getDisplayName = (item: CreateTournamentInput): string =>
    formatTournamentLabel(item, t);

  const openEditModal = (item: PlannerDraftItem) => {
    if (!item.locked) setEditingId(item.id);
  };
  const editingItem = items.find(
    (item) => item.id === editingId && !item.locked,
  );
  // Latch lock/removal during render (React prop-reset pattern) so a later unlock does not reopen a discarded editor.
  if (editingId !== null && !editingItem) setEditingId(null);
  const handlePlaceOnDay = (item: PlannerDraftItem, date: string) => {
    if (item.locked) return;
    const dur = calculateTournamentDurationMinutes(item);
    const slot = findNextAvailableSlotOnDay(
      date,
      dur,
      items,
      dayStartTime,
      dayEndTime,
      item.id,
    );
    const rest = tournamentFields(item);
    onUpdateItem(item.id, { ...rest, date, startTime: slot });
  };

  const handleUnschedule = (item: PlannerDraftItem) => {
    if (item.locked) return;
    const rest = tournamentFields(item);
    onUpdateItem(item.id, { ...rest, date: '', startTime: '' });
  };

  const handleNudge = (item: PlannerDraftItem, deltaMinutes: number) => {
    if (item.locked || !isTournamentScheduled(item)) return;
    const current = parseTimeMinutes(item.startTime);

    onUpdateItem(item.id, {
      ...tournamentFields(item),
      startTime: formatTimeMinutes(
        clampStart(current + deltaMinutes, dayStartMin),
      ),
    });
  };
  const actions = {
    getDisplayName,
    openEditModal,
    handleUnschedule,
    handleNudge,
    handlePlaceOnDay,
  };
  const drag = usePlannerDrag(
    items,
    dayStartMin,
    onUpdateItem,
    handleUnschedule,
  );
  const layout = trackLayout(
    dayEvaluations,
    dayStartMin,
    dayEndMin,
    drag.dragPreview,
  );

  return (
    <Stack gap={4}>
      <PlannerToolbar
        schedule={{
          items,
          days,
          dayStartTime,
          dayEndTime,
          scheduledCount,
          anyDayHasIssues,
        }}
        onChangeDays={onChangeDays}
        onChangeDayWindow={onChangeDayWindow}
        onAddAnother={onAddAnother}
      />
      <div className={styles.workspace}>
        <UnscheduledTray
          days={days}
          unscheduledItems={unscheduledItems}
          baseAvailableMin={baseAvailableMin}
          actions={actions}
          drag={drag}
        />
        {/* Right: Multi-Day Proportional Timeline */}
        <div className={styles.timelineScroll}>
          <div
            className={styles.timelineGrid}
            style={{
              gridTemplateColumns: `58px repeat(${Math.max(1, days.length)}, minmax(220px, 1fr))`,
            }}
          >
            <TimeRuler dayStartMin={dayStartMin} layout={layout} />{' '}
            {dayEvaluations.map((dayEval) => (
              <DayColumn
                key={dayEval.date}
                day={{
                  eval: dayEval,
                  startMin: dayStartMin,
                  endMin: dayEndMin,
                }}
                items={items}
                layout={layout}
                drag={drag}
                actions={actions}
              />
            ))}
          </div>
        </div>
      </div>

      {editingItem && (
        <PlannerEditModal
          key={editingItem.id}
          item={editingItem}
          schedule={{ items, days, startDate, endDate }}
          ruleTemplates={ruleTemplates}
          actions={{
            getDisplayName,
            onUpdateItem,
            onClose: () => setEditingId(null),
          }}
        />
      )}
    </Stack>
  );
}
