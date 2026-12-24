import { useMemo } from 'react';
import {
  DEFAULT_DAY_END_TIME,
  DEFAULT_DAY_START_TIME,
  isTournamentScheduled,
} from '@pitcheetah/shared/domain/planner';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  Inline,
  Input,
  Stack,
  Text,
} from '../../../components/ui';
import { TournamentDaysEditor } from '../../../components/domain/TournamentDaysEditor';
import styles from './EventSchedulePlanner.module.css';
import type { EventSchedulePlannerProps } from './types';

export function PlannerToolbar({
  items,
  days,
  dayStartTime,
  dayEndTime,
  onChangeDayWindow,
  onChangeDays,
  onAddAnother,
  scheduledCount,
  anyDayHasIssues,
}: Pick<
  EventSchedulePlannerProps,
  'items' | 'onChangeDayWindow' | 'onChangeDays' | 'onAddAnother'
> & {
  days: string[];
  dayStartTime: string;
  dayEndTime: string;
  scheduledCount: number;
  anyDayHasIssues: boolean;
}) {
  const { s2 } = useI18n();
  const p = s2.organizer.planner;
  const w = s2.organizer.wizard;
  const lockedDates = useMemo(
    () =>
      Array.from(
        new Set(
          items
            .filter((item) => isTournamentScheduled(item))
            .map((item) => item.date),
        ),
      ),
    [items],
  );
  const allScheduled = scheduledCount === items.length;
  return (
    <>
      {' '}
      <Card>
        <CardBody compact>
          <Inline justify="between" wrap gap={3} align="end">
            <Inline gap={3} wrap align="end">
              {onChangeDayWindow ? (
                <>
                  <Input
                    size="sm"
                    label={s2.organizer.dayStartTime}
                    type="time"
                    value={dayStartTime}
                    onChange={(e) =>
                      onChangeDayWindow(
                        e.target.value || DEFAULT_DAY_START_TIME,
                        dayEndTime,
                      )
                    }
                  />
                  <Input
                    size="sm"
                    label={s2.organizer.dayEndTime}
                    type="time"
                    value={dayEndTime}
                    onChange={(e) =>
                      onChangeDayWindow(
                        dayStartTime,
                        e.target.value || DEFAULT_DAY_END_TIME,
                      )
                    }
                  />
                </>
              ) : (
                <Text size="sm" tone="muted" tabular>
                  {p.dailyWindowLabel}:{' '}
                  <strong>
                    {dayStartTime} – {dayEndTime}
                  </strong>
                </Text>
              )}
              <Badge
                tone={
                  anyDayHasIssues
                    ? 'danger'
                    : allScheduled
                      ? 'success'
                      : 'neutral'
                }
              >
                {p.scheduledCount
                  .replace('{scheduled}', String(scheduledCount))
                  .replace('{total}', String(items.length))}
              </Badge>
            </Inline>

            {onAddAnother && (
              <Button variant="secondary" size="sm" onClick={onAddAnother}>
                {w.addAnotherTournamentBtn}
              </Button>
            )}
          </Inline>
          {onChangeDays && (
            <div className={styles.daysEditorSection}>
              <Stack gap={2}>
                <Text size="xs" weight="bold" tone="muted">
                  {s2.organizer.tournamentDaysLabel} ({days.length})
                </Text>
                <TournamentDaysEditor
                  days={days}
                  lockedDates={lockedDates}
                  onChange={onChangeDays}
                  compact
                />
              </Stack>
            </div>
          )}
        </CardBody>
      </Card>
      {anyDayHasIssues && <Alert tone="danger">{p.fitWarningBanner}</Alert>}
      {items.length > 0 && allScheduled && !anyDayHasIssues && (
        <Alert tone="success">{p.allFitBanner}</Alert>
      )}
    </>
  );
}
