import type { GeneratedShiftBlock } from '@pitcheetah/shared';
import { useI18n } from '../../../i18n/I18nContext';
import { Input, Select, Text } from '../../../components/ui';
import styles from './ShiftPlanTab.module.css';

export interface ShiftSeriesValues {
  fromTime: string;
  toTime: string;
  blockMinutes: string;
}

interface ShiftSeriesFieldsProps {
  values: ShiftSeriesValues;
  blocks: GeneratedShiftBlock[];
  onChange: (next: ShiftSeriesValues) => void;
}

export function ShiftSeriesFields({
  values,
  blocks,
  onChange,
}: ShiftSeriesFieldsProps) {
  const { t } = useI18n();

  return (
    <>
      <div className={styles.fieldRowCompact}>
        <Input
          label={t.shifts.seriesFromLabel}
          type="time"
          value={values.fromTime}
          onChange={(e) => onChange({ ...values, fromTime: e.target.value })}
          required
        />
        <Input
          label={t.shifts.seriesToLabel}
          type="time"
          value={values.toTime}
          onChange={(e) => onChange({ ...values, toTime: e.target.value })}
          required
        />
        <Select
          label={t.shifts.seriesDurationLabel}
          value={values.blockMinutes}
          onChange={(e) => onChange({ ...values, blockMinutes: e.target.value })}
        >
          <option value="60">1 h</option>
          <option value="90">1.5 h</option>
          <option value="120">2 h</option>
          <option value="150">2.5 h</option>
          <option value="180">3 h</option>
          <option value="240">4 h</option>
        </Select>
      </div>

      <div className={styles.seriesPreview}>
        <Text size="xs" weight="semibold">
          {t.shifts.seriesPreviewTitle.replace('{count}', String(blocks.length))}
        </Text>
        {blocks.length === 0 ? (
          <Text size="xs" tone="muted">
            {t.shifts.seriesNoBlocks}
          </Text>
        ) : (
          blocks.map((b) => (
            <Text key={`${b.startTime}-${b.endTime}`} size="xs" tone="muted">
              {`${b.startTime}–${b.endTime} (${t.shifts.arrivalPrefix} ${b.arrivalTime})`}
            </Text>
          ))
        )}
      </div>
    </>
  );
}
