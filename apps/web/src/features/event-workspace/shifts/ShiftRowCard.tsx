import type {
  OrganizerShift,
  ShiftAssignment,
  ShiftAssignmentStatus,
  ShiftTask,
} from '@pitcheetah/shared';
import { useI18n } from '../../../i18n/I18nContext';
import { Badge, Button, Inline, Stack, Text } from '../../../components/ui';
import type { BadgeTone } from '../../../components/ui';
import { formatDateCH } from './shiftPlanSelectors';
import styles from './ShiftPlanTab.module.css';

export interface ShiftRowActions {
  onAssign: (shift: OrganizerShift, task: ShiftTask) => void;
  onEditShift: (shift: OrganizerShift, task: ShiftTask) => void;
  onDeleteShift: (shift: OrganizerShift, task: ShiftTask) => void;
  onRemoveAssignment: (assignment: ShiftAssignment, task: ShiftTask) => void;
}

interface ShiftRowCardProps {
  shift: OrganizerShift;
  task: ShiftTask;
  tournamentLabel?: string;
  showTaskHeading?: boolean;
  actions: ShiftRowActions;
}

function assignmentStatusTone(status: ShiftAssignmentStatus): BadgeTone {
  if (status === 'CONFIRMED') return 'success';
  if (status === 'ASSIGNED') return 'primary';
  return 'warning';
}

export function ShiftRowCard({
  shift,
  task,
  tournamentLabel,
  showTaskHeading = false,
  actions,
}: ShiftRowCardProps) {
  const { t } = useI18n();
  const filledCount = shift.assignments.length;
  const openCount = Math.max(0, shift.headcountNeeded - filledCount);
  const isFull = openCount === 0;

  return (
    <div className={styles.shiftRow} data-testid={`shift-row-${shift.id}`}>
      <div className={styles.shiftTop}>
        <Stack gap={1}>
          <div className={styles.timeCluster}>
            {showTaskHeading && (
              <Text size="sm" weight="bold">
                {task.title}
              </Text>
            )}
            <span className={styles.monoTime}>
              {`${formatDateCH(shift.date)} · ${shift.startTime}–${shift.endTime}`}
            </span>
            <span className={styles.arrivalStamp}>
              {`${t.shifts.arrivalPrefix} ${shift.arrivalTime}`}
            </span>
            <Badge tone={isFull ? 'success' : 'warning'}>
              {t.shifts.slotsBadge
                .replace('{filled}', String(filledCount))
                .replace('{total}', String(shift.headcountNeeded))}
            </Badge>
            {tournamentLabel && <Badge tone="category">{tournamentLabel}</Badge>}
          </div>
          {shift.note && (
            <Text size="xs" tone="muted">
              {shift.note}
            </Text>
          )}
        </Stack>

        <Inline gap={2} wrap>
          {!isFull && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => actions.onAssign(shift, task)}
            >
              {t.shifts.assignVolunteerBtn}
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => actions.onEditShift(shift, task)}
          >
            {t.shifts.editShiftBtn}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => actions.onDeleteShift(shift, task)}
          >
            {t.shifts.deleteShiftBtn}
          </Button>
        </Inline>
      </div>

      <div className={styles.assignmentList}>
        {shift.assignments.map((assignment) => {
          const metaParts = [
            assignment.volunteerEmail,
            assignment.volunteerPhone,
            assignment.clubTeamAffiliation,
            t.shifts.sources[assignment.source],
          ].filter(Boolean);

          return (
            <div key={assignment.id} className={styles.assignmentRow}>
              <Stack gap={1}>
                <Inline gap={2} align="center" wrap>
                  <Text size="sm" weight="semibold">
                    {assignment.volunteerName}
                  </Text>
                  <Badge tone={assignmentStatusTone(assignment.status)}>
                    {t.shifts.statuses[assignment.status]}
                  </Badge>
                </Inline>
                <Text size="xs" tone="muted">
                  {metaParts.join(' · ')}
                </Text>
              </Stack>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => actions.onRemoveAssignment(assignment, task)}
              >
                {t.shifts.removeVolunteerBtn}
              </Button>
            </div>
          );
        })}

        {openCount > 0 && (
          <div className={styles.openSlotRow}>
            {`${openCount}× ${t.shifts.emptySlotText}`}
          </div>
        )}
      </div>
    </div>
  );
}
