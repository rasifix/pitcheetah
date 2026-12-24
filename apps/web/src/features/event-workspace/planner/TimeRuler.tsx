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
  const { s2 } = useI18n();
  const p = s2.organizer.planner;
  const { totalTrackHeightPx, hourTicks } = layout;
  return (
    <div className={styles.rulerColumn}>
      <div className={styles.rulerHeader}>
        <Text size="xs" tone="subtle" weight="bold">
          {p.timeLabel}
        </Text>
      </div>
      <div
        className={styles.rulerTrack}
        style={{ height: `${totalTrackHeightPx}px` }}
      >
        {hourTicks.map((min) => (
          <div
            key={min}
            className={styles.rulerTick}
            style={{
              top: `${Math.round((min - dayStartMin) * PX_PER_MINUTE)}px`,
            }}
          >
            {formatTimeMinutes(min)}
          </div>
        ))}
      </div>
    </div>
  );
}
