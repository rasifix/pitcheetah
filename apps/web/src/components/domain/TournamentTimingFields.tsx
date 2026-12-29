import { useI18n } from '../../i18n/I18nContext';
import { Alert, Grid, Input, Select } from '../ui';
import { buildEventDayOptions } from './tournamentFormModel';
import type {
  TournamentDraft,
  TournamentScheduleContext,
} from './tournamentFormTypes';

type TimingFieldKey = 'date' | 'startTime' | 'entryFeeChf';

export function TournamentTimingFields({
  value,
  scheduleContext,
  overlaps,
  disabled = false,
  onFieldChange,
}: {
  value: Pick<TournamentDraft, TimingFieldKey>;
  scheduleContext?: TournamentScheduleContext;
  overlaps: boolean;
  disabled?: boolean;
  onFieldChange: <K extends TimingFieldKey>(
    key: K,
    val: TournamentDraft[K],
  ) => void;
}) {
  const { t } = useI18n();
  const {
    eventDays,
    minDate,
    maxDate,
    hideScheduleTiming = false,
  } = scheduleContext ?? {};
  const dayOptions =
    eventDays && eventDays.length > 0
      ? buildEventDayOptions(eventDays, value.date)
      : null;

  return (
    <>
      <Grid columns={3} gap={3}>
        {!hideScheduleTiming &&
          (dayOptions ? (
            <Select
              label={t.fields.date}
              value={value.date}
              disabled={disabled}
              onChange={(e) => onFieldChange('date', e.target.value)}
            >
              <option value="">{t.organizer.dateUnscheduledOption}</option>
              {dayOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          ) : (
            <Input
              label={t.fields.date}
              type="date"
              min={minDate}
              max={maxDate}
              value={value.date}
              disabled={disabled}
              onChange={(e) => onFieldChange('date', e.target.value)}
            />
          ))}
        {!hideScheduleTiming && (
          <Input
            label={t.fields.startTime}
            type="time"
            value={value.startTime}
            disabled={disabled}
            onChange={(e) => onFieldChange('startTime', e.target.value)}
          />
        )}
        <Input
          label={t.fields.entryFee}
          type="number"
          min={0}
          max={200}
          step={5}
          value={value.entryFeeChf ?? ''}
          disabled={disabled}
          onChange={(e) => {
            const raw = e.target.value;
            onFieldChange(
              'entryFeeChf',
              raw === '' ? undefined : Math.max(0, Number.parseInt(raw, 10) || 0),
            );
          }}
          placeholder="120"
        />
      </Grid>
      {overlaps && <Alert tone="warning">{t.organizer.overlapWarning}</Alert>}
    </>
  );
}
