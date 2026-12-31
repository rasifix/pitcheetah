import { useState } from 'react';
import type { OrganizerShift, ShiftAssignment, ShiftTask } from '@pitcheetah/shared';
import {
  useDeleteShift,
  useDeleteShiftTask,
  useRemoveVolunteerAssignment,
} from '../../../api/queries';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Alert,
  Button,
  Checkbox,
  Inline,
  Modal,
  Stack,
  Text,
  useToast,
} from '../../../components/ui';
import { formatDateCH } from './shiftPlanSelectors';

export type ShiftDeleteTarget =
  | { kind: 'task'; task: ShiftTask }
  | { kind: 'shift'; shift: OrganizerShift; task: ShiftTask }
  | { kind: 'assignment'; assignment: ShiftAssignment; task: ShiftTask };

interface ShiftDeleteConfirmModalProps {
  eventId: string;
  target: ShiftDeleteTarget | null;
  onClose: () => void;
}

export function ShiftDeleteConfirmModal({
  eventId,
  target,
  onClose,
}: ShiftDeleteConfirmModalProps) {
  const { t } = useI18n();
  const toast = useToast();
  const deleteTask = useDeleteShiftTask(eventId);
  const deleteShift = useDeleteShift(eventId);
  const removeAssignment = useRemoveVolunteerAssignment(eventId);

  const [notify, setNotify] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!target) return null;

  const isPending =
    deleteTask.isPending || deleteShift.isPending || removeAssignment.isPending;

  const title =
    target.kind === 'task'
      ? t.shifts.deleteTaskConfirmTitle
      : target.kind === 'shift'
        ? t.shifts.deleteShiftConfirmTitle
        : t.shifts.removeAssignmentConfirmTitle;

  const description =
    target.kind === 'task'
      ? t.shifts.deleteTaskConfirmBody.replace('{title}', target.task.title)
      : target.kind === 'shift'
        ? t.shifts.deleteShiftConfirmBody
            .replace('{date}', formatDateCH(target.shift.date))
            .replace('{time}', `${target.shift.startTime}–${target.shift.endTime}`)
        : t.shifts.removeAssignmentConfirmBody.replace(
            '{name}',
            target.assignment.volunteerName,
          );

  const checkboxLabel =
    target.kind === 'assignment'
      ? t.shifts.notifyRemovedLabel
      : t.shifts.notifyDeletedLabel;

  const handleConfirm = () => {
    setErrorMessage(null);
    if (target.kind === 'task') {
      deleteTask.mutate(
        { taskId: target.task.id, notifyVolunteers: notify },
        {
          onSuccess: () => {
            toast.notifySuccess(t.shifts.taskDeleted);
            onClose();
          },
          onError: (err) => setErrorMessage(err.message),
        },
      );
      return;
    }
    if (target.kind === 'shift') {
      deleteShift.mutate(
        { shiftId: target.shift.id, notifyVolunteers: notify },
        {
          onSuccess: () => {
            toast.notifySuccess(t.shifts.shiftDeleted);
            onClose();
          },
          onError: (err) => setErrorMessage(err.message),
        },
      );
      return;
    }
    removeAssignment.mutate(
      { assignmentId: target.assignment.id, notifyVolunteer: notify },
      {
        onSuccess: () => {
          toast.notifySuccess(t.shifts.volunteerRemoved);
          onClose();
        },
        onError: (err) => setErrorMessage(err.message),
      },
    );
  };

  return (
    <Modal open title={title} onClose={onClose} closeLabel={t.actions.close}>
      <Stack gap={4}>
        {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}
        <Text size="sm" tone="muted">
          {description}
        </Text>
        <Checkbox
          label={checkboxLabel}
          checked={notify}
          onChange={(e) => setNotify(e.target.checked)}
        />
        <Inline justify="end" gap={2}>
          <Button type="button" variant="secondary" onClick={onClose}>
            {t.actions.cancel}
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={isPending}
            onClick={handleConfirm}
          >
            {target.kind === 'assignment'
              ? t.shifts.removeVolunteerBtn
              : t.actions.delete}
          </Button>
        </Inline>
      </Stack>
    </Modal>
  );
}
