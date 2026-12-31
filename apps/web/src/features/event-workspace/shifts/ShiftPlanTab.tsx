import { useMemo, useState } from 'react';
import type { ShiftTask } from '@pitcheetah/shared';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { useOrganizerShiftPlan } from '../../../api/queries';
import { formatTournamentLabel } from '../../../components/domain/formatHelpers';
import { failedRead, QueryFailure, QueryLoading } from '../../query-feedback';
import { useI18n } from '../../../i18n/I18nContext';
import { Button, EmptyState, Inline, Stack, Text } from '../../../components/ui';
import { AssignVolunteerModal, type AssignShiftContext } from './AssignVolunteerModal';
import {
  ShiftDeleteConfirmModal,
  type ShiftDeleteTarget,
} from './ShiftDeleteConfirmModal';
import { ShiftEditorModal, type ShiftEditorMode } from './ShiftEditorModal';
import {
  ShiftPlanFilterBar,
  type ShiftPlanViewMode,
} from './ShiftPlanFilterBar';
import {
  ShiftPlanScheduleList,
  type ShiftScheduleListHandlers,
} from './ShiftPlanScheduleList';
import { ShiftShareBar } from './ShiftShareBar';
import { ShiftTaskModal } from './ShiftTaskModal';
import { TournamentShiftsModal } from './TournamentShiftsModal';
import { VolunteerListView } from './VolunteerListView';
import {
  buildVolunteerDirectory,
  collectShiftDates,
  downloadShiftPlanCsv,
  groupShiftsByDay,
  groupShiftsByTask,
  printShiftPlanPdf,
  type ShiftPlanFilters,
} from './shiftPlanSelectors';

interface ShiftPlanTabProps {
  event: OrganizerEventDetailDto;
  active: boolean;
}

export function ShiftPlanTab({ event, active }: ShiftPlanTabProps) {
  const { t } = useI18n();
  const planQuery = useOrganizerShiftPlan(event.id, active);

  const [viewMode, setViewMode] = useState<ShiftPlanViewMode>('BY_TASK');
  const [filters, setFilters] = useState<ShiftPlanFilters>({
    date: 'ALL',
    category: 'ALL',
    unfilledOnly: false,
  });

  const [taskModalState, setTaskModalState] = useState<{
    open: boolean;
    editing: ShiftTask | null;
  }>({ open: false, editing: null });
  const [shiftEditorMode, setShiftEditorMode] = useState<ShiftEditorMode | null>(
    null,
  );
  const [tournamentShiftsTask, setTournamentShiftsTask] =
    useState<ShiftTask | null>(null);
  const [assignContext, setAssignContext] = useState<AssignShiftContext | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<ShiftDeleteTarget | null>(null);

  const tournamentLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const tour of event.tournaments) {
      map.set(tour.id, formatTournamentLabel(tour, t));
    }
    return map;
  }, [event.tournaments, t]);

  const plan = planQuery.data;
  const availableDates = useMemo(
    () => (plan ? collectShiftDates(event.tournamentDays, plan.shifts) : []),
    [event.tournamentDays, plan],
  );
  const taskGroups = useMemo(
    () => (plan ? groupShiftsByTask(plan, filters) : []),
    [plan, filters],
  );
  const dayGroups = useMemo(
    () => (plan ? groupShiftsByDay(plan, filters) : []),
    [plan, filters],
  );
  const allVolunteers = useMemo(
    () => (plan ? buildVolunteerDirectory(plan) : []),
    [plan],
  );
  const filteredVolunteers = useMemo(
    () =>
      plan
        ? buildVolunteerDirectory(plan, {
            date: filters.date,
            category: filters.category,
          })
        : [],
    [plan, filters.date, filters.category],
  );

  if (!active) return null;
  if (failedRead(planQuery)) return <QueryFailure query={planQuery} />;
  if (planQuery.isLoading || !plan) return <QueryLoading />;

  const isPurged = Boolean(plan.config.volunteersPurgedAt);

  const scheduleHandlers: ShiftScheduleListHandlers = {
    rowActions: {
      onAssign: (shift, task) => {
        if (isPurged) return;
        setAssignContext({ shift, taskTitle: task.title });
      },
      onEditShift: (shift, task) =>
        setShiftEditorMode({ kind: 'edit', task, shift }),
      onDeleteShift: (shift, task) =>
        setDeleteTarget({ kind: 'shift', shift, task }),
      onRemoveAssignment: (assignment, task) =>
        setDeleteTarget({ kind: 'assignment', assignment, task }),
    },
    onAddSingleShift: (task) => setShiftEditorMode({ kind: 'single', task }),
    onAddSeries: (task) => setShiftEditorMode({ kind: 'series', task }),
    ...(event.tournaments.length > 0
      ? { onAddForTournaments: (task: ShiftTask) => setTournamentShiftsTask(task) }
      : {}),
    onEditTask: (task) => setTaskModalState({ open: true, editing: task }),
    onDeleteTask: (task) => setDeleteTarget({ kind: 'task', task }),
  };

  return (
    <Stack gap={5}>
      <Inline justify="between" align="center" wrap gap={3}>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {t.shifts.title}
          </Text>
          <Text size="sm" tone="muted">
            {t.shifts.subtitle}
          </Text>
        </Stack>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setTaskModalState({ open: true, editing: null })}
        >
          {t.shifts.createTaskBtn}
        </Button>
      </Inline>

      <ShiftShareBar
        eventId={event.id}
        config={plan.config}
        summary={plan.summary}
        onExportCsv={() => downloadShiftPlanCsv(event, plan, t)}
        onPrintPdf={() => printShiftPlanPdf(event, plan, t)}
      />

      {plan.tasks.length === 0 ? (
        <EmptyState
          title={t.shifts.emptyTitle}
          description={t.shifts.emptyDescription}
          action={
            <Button
              variant="primary"
              onClick={() => setTaskModalState({ open: true, editing: null })}
            >
              {t.shifts.createTaskBtn}
            </Button>
          }
        />
      ) : (
        <>
          <ShiftPlanFilterBar
            viewMode={viewMode}
            volunteerCount={allVolunteers.length}
            availableDates={availableDates}
            filters={filters}
            onChange={(next) => {
              if (next.viewMode) setViewMode(next.viewMode);
              if (next.filters) setFilters(next.filters);
            }}
          />

          {viewMode === 'BY_VOLUNTEER' ? (
            <VolunteerListView
              volunteers={filteredVolunteers}
              tournamentLabels={tournamentLabelMap}
              onRemoveAssignment={(assignment, task) =>
                setDeleteTarget({ kind: 'assignment', assignment, task })
              }
            />
          ) : (
            <ShiftPlanScheduleList
              viewMode={viewMode}
              taskGroups={taskGroups}
              dayGroups={dayGroups}
              tournamentLabels={tournamentLabelMap}
              handlers={scheduleHandlers}
            />
          )}
        </>
      )}

      {taskModalState.open && (
        <ShiftTaskModal
          key={taskModalState.editing?.id ?? 'new-task'}
          eventId={event.id}
          open
          editingTask={taskModalState.editing}
          onClose={() => setTaskModalState({ open: false, editing: null })}
        />
      )}

      {shiftEditorMode && (
        <ShiftEditorModal
          key={
            shiftEditorMode.kind === 'edit'
              ? `edit-${shiftEditorMode.shift.id}`
              : `${shiftEditorMode.kind}-${shiftEditorMode.task.id}`
          }
          event={event}
          mode={shiftEditorMode}
          onClose={() => setShiftEditorMode(null)}
        />
      )}

      {tournamentShiftsTask && (
        <TournamentShiftsModal
          key={tournamentShiftsTask.id}
          event={event}
          task={tournamentShiftsTask}
          existingTournamentIds={plan.shifts
            .filter(
              (s) => s.taskId === tournamentShiftsTask.id && Boolean(s.tournamentId),
            )
            .map((s) => s.tournamentId!)}
          onClose={() => setTournamentShiftsTask(null)}
        />
      )}

      <AssignVolunteerModal
        key={assignContext?.shift.id ?? 'assign-closed'}
        eventId={event.id}
        context={assignContext}
        existingVolunteers={allVolunteers}
        onClose={() => setAssignContext(null)}
      />

      <ShiftDeleteConfirmModal
        key={
          deleteTarget
            ? deleteTarget.kind === 'task'
              ? `task-${deleteTarget.task.id}`
              : deleteTarget.kind === 'shift'
                ? `shift-${deleteTarget.shift.id}`
                : `asg-${deleteTarget.assignment.id}`
            : 'del-closed'
        }
        eventId={event.id}
        target={deleteTarget}
        onClose={() => setDeleteTarget(null)}
      />
    </Stack>
  );
}
