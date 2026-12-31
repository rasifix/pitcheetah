import { useState } from 'react';
import type { OrganizerShift, ShiftTask } from '@pitcheetah/shared';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Accordion,
  AccordionItem,
  Badge,
  Button,
  Card,
  CardBody,
  Inline,
  Stack,
  Text,
} from '../../../components/ui';
import { ShiftRowCard, type ShiftRowActions } from './ShiftRowCard';
import {
  formatDateCH,
  type DayShiftGroup,
  type TaskShiftGroup,
} from './shiftPlanSelectors';
import styles from './ShiftPlanTab.module.css';

export interface ShiftScheduleListHandlers {
  rowActions: ShiftRowActions;
  onAddSingleShift: (task: ShiftTask) => void;
  onAddSeries: (task: ShiftTask) => void;
  onAddForTournaments?: (task: ShiftTask) => void;
  onEditTask: (task: ShiftTask) => void;
  onDeleteTask: (task: ShiftTask) => void;
}

interface ShiftPlanScheduleListProps {
  viewMode: 'BY_TASK' | 'BY_DAY';
  taskGroups: TaskShiftGroup[];
  dayGroups: DayShiftGroup[];
  tournamentLabels: Map<string, string>;
  handlers: ShiftScheduleListHandlers;
}

function formatTaskMeta(task: ShiftTask, contactPrefix: string): string {
  const contactText = task.contact
    ? `${contactPrefix}: ${[task.contact.name, task.contact.phone, task.contact.email].filter(Boolean).join(' · ')}`
    : null;
  return [task.location, contactText].filter(Boolean).join(' · ');
}

function computeTaskSlotTotals(shifts: OrganizerShift[]): {
  filled: number;
  total: number;
} {
  let filled = 0;
  let total = 0;
  for (const s of shifts) {
    filled += s.assignments.length;
    total += s.headcountNeeded;
  }
  return { filled, total };
}

export function ShiftPlanScheduleList({
  viewMode,
  taskGroups,
  dayGroups,
  tournamentLabels,
  handlers,
}: ShiftPlanScheduleListProps) {
  const { t } = useI18n();
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);

  if (viewMode === 'BY_DAY') {
    if (dayGroups.length === 0) {
      return (
        <Card>
          <CardBody>
            <Text size="sm" tone="muted">
              {t.shifts.noMatchingShifts}
            </Text>
          </CardBody>
        </Card>
      );
    }

    return (
      <Stack gap={4}>
        {dayGroups.map(({ date, entries }) => (
          <Stack key={date} gap={2}>
            <Text as="h3" size="lg" weight="bold">
              <span className={styles.dayHeading}>{formatDateCH(date)}</span>
            </Text>
            <Card>
              {entries.map(({ shift, task }) => (
                <ShiftRowCard
                  key={shift.id}
                  shift={shift}
                  task={task}
                  tournamentLabel={
                    shift.tournamentId
                      ? tournamentLabels.get(shift.tournamentId)
                      : undefined
                  }
                  showTaskHeading
                  actions={handlers.rowActions}
                />
              ))}
            </Card>
          </Stack>
        ))}
      </Stack>
    );
  }

  if (taskGroups.length === 0) {
    return (
      <Card>
        <CardBody>
          <Text size="sm" tone="muted">
            {t.shifts.noMatchingShifts}
          </Text>
        </CardBody>
      </Card>
    );
  }

  return (
    <Accordion>
      {taskGroups.map(({ task, shifts }) => {
        const isOpen = openTaskId === task.id;
        const meta = formatTaskMeta(task, t.shifts.contactPrefix);
        const { filled, total } = computeTaskSlotTotals(shifts);
        const coverageTone =
          total === 0 ? 'neutral' : filled >= total ? 'success' : 'warning';

        return (
          <AccordionItem
            key={task.id}
            open={isOpen}
            onToggle={() =>
              setOpenTaskId((prev) => (prev === task.id ? null : task.id))
            }
            data-testid={`shift-task-${task.id}`}
            header={
              <>
                <Text as="span" size="base" weight="bold">
                  {task.title}
                </Text>
                {task.category && (
                  <Badge tone="neutral">
                    {t.shifts.categories[task.category]}
                  </Badge>
                )}
                <Badge
                  tone={
                    task.assignmentMode === 'OPEN_SELF_SIGNUP'
                      ? 'success'
                      : 'category'
                  }
                >
                  {t.shifts.modes[task.assignmentMode]}
                </Badge>
                <Badge tone={coverageTone}>
                  {t.shifts.slotsBadge
                    .replace('{filled}', String(filled))
                    .replace('{total}', String(total))}
                </Badge>
              </>
            }
          >
            <Stack gap={4}>
              <Inline justify="between" align="start" wrap gap={3}>
                <Stack gap={1}>
                  {meta && (
                    <Text size="xs" tone="muted">
                      {meta}
                    </Text>
                  )}
                  {task.instructions && (
                    <Text size="xs" tone="subtle">
                      {task.instructions}
                    </Text>
                  )}
                </Stack>

                <Inline gap={2} wrap>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handlers.onAddSingleShift(task)}
                  >
                    {t.shifts.addShiftBtn}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handlers.onAddSeries(task)}
                  >
                    {t.shifts.addSeriesBtn}
                  </Button>
                  {handlers.onAddForTournaments && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handlers.onAddForTournaments?.(task)}
                    >
                      {t.shifts.addForTournamentsBtn}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handlers.onEditTask(task)}
                  >
                    {t.shifts.editShiftBtn}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handlers.onDeleteTask(task)}
                  >
                    {t.shifts.deleteShiftBtn}
                  </Button>
                </Inline>
              </Inline>

              {shifts.length === 0 ? (
                <Text size="sm" tone="muted">
                  {t.shifts.noShiftsForTask}
                </Text>
              ) : (
                <div>
                  {shifts.map((shift) => (
                    <ShiftRowCard
                      key={shift.id}
                      shift={shift}
                      task={task}
                      tournamentLabel={
                        shift.tournamentId
                          ? tournamentLabels.get(shift.tournamentId)
                          : undefined
                      }
                      actions={handlers.rowActions}
                    />
                  ))}
                </div>
              )}
            </Stack>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
