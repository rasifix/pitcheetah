import { calculateTournamentDurationMinutes } from '@pitcheetah/shared/domain/planner';
import { evaluateTournamentTimeGuidelines } from '@pitcheetah/shared/domain/schedule';
import { useI18n } from '../../../i18n/I18nContext';
import { Badge, Inline, Text } from '../../../components/ui';
import { formatDurationHoursMinutes } from '../../../components/domain/formatHelpers';
import type { PlannerDraftItem, PlannerActions } from './types';
import { formatDayShortLabel } from './plannerItems';
import type { PlannerDrag } from './usePlannerDrag';
import styles from './EventSchedulePlanner.module.css';

// Compact native controls provide a keyboard alternative to dragging.
export function UnscheduledTray({
  days,
  unscheduledItems,
  baseAvailableMin,
  drag,
  actions,
}: {
  days: string[];
  unscheduledItems: PlannerDraftItem[];
  baseAvailableMin: number;
  drag: PlannerDrag;
  actions: PlannerActions;
}) {
  const {
    trayDragOver,
    setTrayDragOver,
    handleTrayDragOver,
    handleTrayDrop,
    handleDragStartItem,
    handleDragEnd,
  } = drag;
  const { getDisplayName, handlePlaceOnDay, openEditModal } = actions;
  const { locale, t, s2 } = useI18n();
  const p = s2.organizer.planner;
  const w = s2.organizer.wizard;
  return (
    <div
      data-testid="planner-unscheduled-tray"
      className={`${styles.tray} ${trayDragOver ? styles.trayDropActive : ''}`}
      onDragOver={handleTrayDragOver}
      onDragLeave={() => setTrayDragOver(false)}
      onDrop={handleTrayDrop}
    >
      <div className={styles.trayHeader}>
        <Text as="h3" size="sm" weight="bold">
          {p.unscheduledHeading}
        </Text>
        <Badge tone={unscheduledItems.length > 0 ? 'warning' : 'success'}>
          {unscheduledItems.length}
        </Badge>
      </div>
      <div className={styles.trayBody}>
        <Text size="xs" tone="muted">
          {unscheduledItems.length > 0 ? p.dragHint : p.unscheduledEmpty}
        </Text>

        {unscheduledItems.map((item) => {
          const durationMin = calculateTournamentDurationMinutes(item);
          const guidelines = evaluateTournamentTimeGuidelines(item);
          const fillPercent = Math.min(
            100,
            Math.max(10, Math.round((durationMin / baseAvailableMin) * 100)),
          );
          return (
            <div
              key={item.id}
              data-testid={`unscheduled-item-${item.id}`}
              draggable={!item.locked}
              onDragStart={(e) => handleDragStartItem(e, item, false)}
              onDragEnd={handleDragEnd}
              className={`${styles.unscheduledCard} ${
                guidelines.hasWarning ? styles.unscheduledCardWarning : ''
              }`}
            >
              <Inline justify="between" gap={2} align="center">
                <Text size="sm" weight="bold">
                  {getDisplayName(item)}
                </Text>
                <Badge tone="primary">
                  {formatDurationHoursMinutes(durationMin)}
                </Badge>
              </Inline>

              <div className={styles.durationBarTrack}>
                <div
                  className={`${styles.durationBarFill} ${
                    guidelines.hasWarning ? styles.durationBarFillWarning : ''
                  }`}
                  style={{ width: `${fillPercent}%` }}
                />
              </div>

              <Text size="xs" tone="muted" tabular>
                {item.maxTeams} {w.teamsCountUnit} · {item.groupCount}{' '}
                {item.groupCount === 1 ? t.common.group : w.groupsCountUnit} ·{' '}
                {item.fieldCount}{' '}
                {item.fieldCount === 1 ? t.common.field : w.fieldsCountUnit} ·{' '}
                {item.playTimeMinutes}+{item.pauseMinutes} min
              </Text>

              {guidelines.hasWarning && (
                <Inline gap={1} wrap>
                  {guidelines.isPlayTimeTooShort && (
                    <Badge tone="warning">
                      {s2.organizer.timeGuidelines.minPlayTimeShortBadge.replace(
                        '{min}',
                        String(guidelines.minPlayTimeMinutes),
                      )}
                    </Badge>
                  )}
                  {guidelines.isPresenceTimeTooLong && (
                    <Badge tone="warning">
                      {s2.organizer.timeGuidelines.maxPresenceLongBadge.replace(
                        '{presence}',
                        formatDurationHoursMinutes(
                          guidelines.maxPresenceMinutes,
                        ),
                      )}
                    </Badge>
                  )}
                </Inline>
              )}

              <div className={styles.quickPlaceRow}>
                {days.map((d) => (
                  <button
                    key={d}
                    type="button"
                    disabled={item.locked}
                    className={styles.miniBtn}
                    onClick={() => handlePlaceOnDay(item, d)}
                    title={`${p.placeOnDayLabel} ${d}`}
                  >
                    + {formatDayShortLabel(d, locale)}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={item.locked}
                  className={styles.miniBtn}
                  onClick={() => openEditModal(item)}
                >
                  {p.editBtn}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
