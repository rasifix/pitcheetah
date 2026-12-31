import { formatTimeMinutes } from '@pitcheetah/shared/domain/planner';
import { Text } from '../../../components/ui';
import { PX_PER_MINUTE, type trackLayout } from './timeline';
import { useI18n } from '../../../i18n/I18nContext';
import styles from './EventSchedulePlanner.module.css';

export function TimeRuler({
  dayStartMin,
  layout,
}: {
  dayStartMin: number;
  layout: ReturnType<typeof trackLayout>;
}) {
  const { t } = useI18n();
  const { totalTrackHeightPx, hourTicks } = layout;
  return (
    <div className={styles.rulerColumn}>
      <div className={styles.rulerHeader}>
        <Text size="xs" tone="subtle" weight="bold">
          {t.organizer.planner.timeLabel}
        </Text>
      </div>
      <div
        className={styles.rulerTrack}
        style={{ height: `${totalTrackHeightPx}px` }}
      >
        {hourTicks.map((min) => {
          const topPx = Math.round((min - dayStartMin) * PX_PER_MINUTE);
          const edgeClass =
            topPx <= 6
              ? styles.rulerTickTop
              : topPx >= totalTrackHeightPx - 6
                ? styles.rulerTickBottom
                : '';
          return (
            <div
              key={min}
              className={`${styles.rulerTick} ${edgeClass}`}
              style={{ top: `${topPx}px` }}
            >
              {formatTimeMinutes(min)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
