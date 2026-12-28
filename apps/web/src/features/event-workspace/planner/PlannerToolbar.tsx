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
import type { PlannerDraftItem, PlannerWindowConfig } from './types';

export interface PlannerToolbarSchedule {
  items: PlannerDraftItem[];
  days: string[];
  dayStartTime: string;
  dayEndTime: string;
  scheduledCount: number;
  anyDayHasIssues: boolean;
}

export function PlannerToolbar({
  schedule,
  onChangeDayWindow,
  onChangeDays,
  onAddAnother,
}: {
  schedule: PlannerToolbarSchedule;
  onChangeDayWindow?: PlannerWindowConfig['onChangeDayWindow'];
  onChangeDays?: PlannerWindowConfig['onChangeDays'];
  onAddAnother?: () => void;
}) {
  const {
    items,
    days,
    dayStartTime,
    dayEndTime,
    scheduledCount,
    anyDayHasIssues,
  } = schedule;
  const { t } = useI18n();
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
                    label={t.organizer.dayStartTime}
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
                    label={t.organizer.dayEndTime}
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
                  {t.organizer.planner.dailyWindowLabel}:{' '}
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
                {t.organizer.planner.scheduledCount
                  .replace('{scheduled}', String(scheduledCount))
                  .replace('{total}', String(items.length))}
              </Badge>
            </Inline>

            {onAddAnother && (
              <Button variant="secondary" size="sm" onClick={onAddAnother}>
                {t.organizer.wizard.addAnotherTournamentBtn}
              </Button>
            )}
          </Inline>
          {onChangeDays && (
            <div className={styles.daysEditorSection}>
              <Stack gap={2}>
                <Text size="xs" weight="bold" tone="muted">
                  {t.organizer.tournamentDaysLabel} ({days.length})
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
      {anyDayHasIssues && <Alert tone="danger">{t.organizer.planner.fitWarningBanner}</Alert>}
      {items.length > 0 && allScheduled && !anyDayHasIssues && (
        <Alert tone="success">{t.organizer.planner.allFitBanner}</Alert>
      )}
    </>
  );
}
