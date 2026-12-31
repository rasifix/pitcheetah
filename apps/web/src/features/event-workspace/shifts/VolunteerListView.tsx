import { useMemo, useState } from 'react';
import type {
  ShiftAssignment,
  ShiftAssignmentStatus,
  ShiftTask,
} from '@pitcheetah/shared';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  Inline,
  Input,
  Stack,
  Text,
} from '../../../components/ui';
import type { BadgeTone } from '../../../components/ui';
import {
  filterVolunteerDirectory,
  formatDateCH,
  formatMinutesHoursLabel,
  type VolunteerDirectoryEntry,
} from './shiftPlanSelectors';
import styles from './ShiftPlanTab.module.css';

interface VolunteerListViewProps {
  volunteers: VolunteerDirectoryEntry[];
  tournamentLabels: Map<string, string>;
  onRemoveAssignment: (assignment: ShiftAssignment, task: ShiftTask) => void;
}

function statusBadgeTone(status: ShiftAssignmentStatus): BadgeTone {
  if (status === 'CONFIRMED') return 'success';
  if (status === 'ASSIGNED') return 'primary';
  return 'warning';
}

export function VolunteerListView({
  volunteers,
  tournamentLabels,
  onRemoveAssignment,
}: VolunteerListViewProps) {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(
    () => filterVolunteerDirectory(volunteers, searchQuery),
    [volunteers, searchQuery],
  );

  if (volunteers.length === 0) {
    return (
      <EmptyState
        title={t.shifts.volunteerListEmptyTitle}
        description={t.shifts.volunteerListEmptyDescription}
      />
    );
  }

  return (
    <Stack gap={4}>
      <Input
        label={t.shifts.volunteerListSearchLabel}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder={t.shifts.volunteerListSearchPlaceholder}
      />

      {filtered.length === 0 ? (
        <Card>
          <CardBody>
            <Text size="sm" tone="muted">
              {t.shifts.volunteerListNoMatches}
            </Text>
          </CardBody>
        </Card>
      ) : (
        <Stack gap={3}>
          {filtered.map((volunteer) => {
            const contactLine = [
              volunteer.email,
              volunteer.phone,
              volunteer.clubTeamAffiliation,
            ]
              .filter(Boolean)
              .join(' · ');
            const shiftCountLabel =
              volunteer.shifts.length === 1
                ? t.shifts.volunteerSingleShift
                : t.shifts.volunteerMultiShifts.replace(
                    '{count}',
                    String(volunteer.shifts.length),
                  );

            return (
              <Card
                key={volunteer.email}
                data-testid={`volunteer-card-${volunteer.email}`}
              >
                <CardBody>
                  <Stack gap={3}>
                    <Inline justify="between" align="start" wrap gap={2}>
                      <Stack gap={1}>
                        <Inline gap={2} align="center" wrap>
                          <Text as="h3" size="base" weight="bold">
                            {volunteer.name}
                          </Text>
                          <Badge tone="neutral">
                            {`${shiftCountLabel} · ${formatMinutesHoursLabel(volunteer.totalMinutes)}`}
                          </Badge>
                        </Inline>
                        <Text size="xs" tone="muted">
                          {contactLine}
                        </Text>
                      </Stack>

                      <Inline gap={1} wrap>
                        {volunteer.confirmedCount > 0 && (
                          <Badge tone="success">
                            {`${volunteer.confirmedCount} ${t.shifts.statuses.CONFIRMED}`}
                          </Badge>
                        )}
                        {volunteer.assignedCount > 0 && (
                          <Badge tone="primary">
                            {`${volunteer.assignedCount} ${t.shifts.statuses.ASSIGNED}`}
                          </Badge>
                        )}
                        {volunteer.pendingCount > 0 && (
                          <Badge tone="warning">
                            {`${volunteer.pendingCount} ${t.shifts.statuses.PENDING_VERIFICATION}`}
                          </Badge>
                        )}
                      </Inline>
                    </Inline>

                    <div className={styles.assignmentList}>
                      {volunteer.shifts.map(({ assignment, shift, task }) => {
                        const tournamentLabel = shift.tournamentId
                          ? tournamentLabels.get(shift.tournamentId)
                          : undefined;
                        return (
                          <div
                            key={assignment.id}
                            className={styles.volunteerShiftRow}
                          >
                            <Inline gap={2} align="center" wrap>
                              <Text size="sm" weight="semibold">
                                {task.title}
                              </Text>
                              <span className={styles.monoTime}>
                                {`${formatDateCH(shift.date)} · ${shift.startTime}–${shift.endTime}`}
                              </span>
                              <span className={styles.arrivalStamp}>
                                {`${t.shifts.arrivalPrefix} ${shift.arrivalTime}`}
                              </span>
                              {tournamentLabel && (
                                <Badge tone="category">{tournamentLabel}</Badge>
                              )}
                              <Badge tone={statusBadgeTone(assignment.status)}>
                                {t.shifts.statuses[assignment.status]}
                              </Badge>
                            </Inline>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onRemoveAssignment(assignment, task)}
                            >
                              {t.shifts.removeVolunteerBtn}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </Stack>
                </CardBody>
              </Card>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}
