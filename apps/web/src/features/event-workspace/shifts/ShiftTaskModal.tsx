import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  SHIFT_TASK_CATEGORIES,
  SHIFT_TASK_PRESETS,
} from '@pitcheetah/shared';
import type {
  ShiftAssignmentMode,
  ShiftTask,
  ShiftTaskCategory,
} from '@pitcheetah/shared';
import { useCreateShiftTask, useUpdateShiftTask } from '../../../api/queries';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Alert,
  Button,
  Checkbox,
  Inline,
  Input,
  Modal,
  Select,
  Stack,
  Text,
  Textarea,
  useToast,
} from '../../../components/ui';
import styles from './ShiftPlanTab.module.css';

interface ShiftTaskModalProps {
  eventId: string;
  open: boolean;
  editingTask: ShiftTask | null;
  onClose: () => void;
}

export function ShiftTaskModal({
  eventId,
  open,
  editingTask,
  onClose,
}: ShiftTaskModalProps) {
  const { t } = useI18n();
  const toast = useToast();
  const createTask = useCreateShiftTask(eventId);
  const updateTask = useUpdateShiftTask(eventId);

  const [title, setTitle] = useState(editingTask?.title ?? '');
  const [category, setCategory] = useState<ShiftTaskCategory | ''>(
    editingTask?.category ?? '',
  );
  const [assignmentMode, setAssignmentMode] = useState<ShiftAssignmentMode>(
    editingTask?.assignmentMode ?? 'OPEN_SELF_SIGNUP',
  );
  const [location, setLocation] = useState(editingTask?.location ?? '');
  const [instructions, setInstructions] = useState(editingTask?.instructions ?? '');
  const [arrivalOffset, setArrivalOffset] = useState(
    String(editingTask?.defaultArrivalOffsetMinutes ?? 15),
  );
  const [contactName, setContactName] = useState(editingTask?.contact?.name ?? '');
  const [contactPhone, setContactPhone] = useState(editingTask?.contact?.phone ?? '');
  const [contactEmail, setContactEmail] = useState(editingTask?.contact?.email ?? '');
  const [notifyVolunteers, setNotifyVolunteers] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isPending = createTask.isPending || updateTask.isPending;

  const applyPreset = (preset: (typeof SHIFT_TASK_PRESETS)[number]) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setAssignmentMode(preset.assignmentMode);
    setArrivalOffset(String(preset.defaultArrivalOffsetMinutes));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 2) return;

    const offsetNum = Math.max(0, Math.min(120, Number(arrivalOffset) || 0));
    const trimmedContactName = contactName.trim();
    const contact = trimmedContactName
      ? {
          name: trimmedContactName,
          ...(contactPhone.trim() ? { phone: contactPhone.trim() } : {}),
          ...(contactEmail.trim() ? { email: contactEmail.trim() } : {}),
        }
      : undefined;

    if (editingTask) {
      updateTask.mutate(
        {
          taskId: editingTask.id,
          body: {
            title: trimmedTitle,
            category: category || null,
            assignmentMode,
            location: location.trim() || null,
            instructions: instructions.trim() || null,
            defaultArrivalOffsetMinutes: offsetNum,
            contact: contact ?? null,
            notifyVolunteers,
          },
        },
        {
          onSuccess: () => {
            toast.notifySuccess(t.shifts.taskUpdated);
            onClose();
          },
          onError: (err) => setErrorMessage(err.message),
        },
      );
      return;
    }

    createTask.mutate(
      {
        title: trimmedTitle,
        ...(category ? { category } : {}),
        assignmentMode,
        ...(location.trim() ? { location: location.trim() } : {}),
        ...(instructions.trim() ? { instructions: instructions.trim() } : {}),
        defaultArrivalOffsetMinutes: offsetNum,
        ...(contact ? { contact } : {}),
      },
      {
        onSuccess: () => {
          toast.notifySuccess(t.shifts.taskCreated);
          onClose();
        },
        onError: (err) => setErrorMessage(err.message),
      },
    );
  };

  return (
    <Modal
      open={open}
      size="lg"
      title={editingTask ? t.shifts.taskModalEditTitle : t.shifts.taskModalCreateTitle}
      onClose={onClose}
      closeLabel={t.actions.close}
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}

          {!editingTask && (
            <Stack gap={2}>
              <Text size="xs" weight="semibold" tone="muted">
                {t.shifts.presetsLabel}
              </Text>
              <div className={styles.presetRow}>
                {SHIFT_TASK_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={styles.presetBtn}
                    onClick={() => applyPreset(preset)}
                  >
                    {preset.title}
                  </button>
                ))}
              </div>
            </Stack>
          )}

          <Input
            label={t.shifts.taskTitleLabel}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.shifts.taskTitlePlaceholder}
            required
          />

          <div className={styles.fieldRow}>
            <Select
              label={t.shifts.taskCategoryLabel}
              value={category}
              onChange={(e) =>
                setCategory((e.target.value || '') as ShiftTaskCategory | '')
              }
            >
              <option value="">{t.shifts.taskCategoryNone}</option>
              {SHIFT_TASK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.shifts.categories[cat]}
                </option>
              ))}
            </Select>

            <Input
              label={t.shifts.taskArrivalOffsetLabel}
              type="number"
              min={0}
              max={120}
              value={arrivalOffset}
              onChange={(e) => setArrivalOffset(e.target.value)}
            />
          </div>

          <Stack gap={1}>
            <Select
              label={t.shifts.taskModeLabel}
              value={assignmentMode}
              onChange={(e) =>
                setAssignmentMode(e.target.value as ShiftAssignmentMode)
              }
            >
              <option value="OPEN_SELF_SIGNUP">
                {t.shifts.modes.OPEN_SELF_SIGNUP}
              </option>
              <option value="ORGANIZER_ASSIGNED_ONLY">
                {t.shifts.modes.ORGANIZER_ASSIGNED_ONLY}
              </option>
            </Select>
            <Text size="xs" tone="muted">
              {assignmentMode === 'OPEN_SELF_SIGNUP'
                ? t.shifts.taskModeOpenHint
                : t.shifts.taskModeOrgHint}
            </Text>
          </Stack>

          <Input
            label={t.shifts.taskLocationLabel}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t.shifts.taskLocationPlaceholder}
          />

          <Textarea
            label={t.shifts.taskInstructionsLabel}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder={t.shifts.taskInstructionsPlaceholder}
            rows={3}
          />

          <Stack gap={2}>
            <Text size="xs" weight="semibold" tone="muted">
              {t.shifts.taskContactHeading}
            </Text>
            <Input
              label={t.shifts.taskContactNameLabel}
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
            />
            <div className={styles.fieldRow}>
              <Input
                label={t.shifts.taskContactPhoneLabel}
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
              <Input
                label={t.shifts.taskContactEmailLabel}
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
          </Stack>

          {editingTask && (
            <Checkbox
              label={t.shifts.notifyAffectedLabel}
              checked={notifyVolunteers}
              onChange={(e) => setNotifyVolunteers(e.target.checked)}
            />
          )}

          <Inline justify="end" gap={2}>
            <Button type="button" variant="secondary" onClick={onClose}>
              {t.actions.cancel}
            </Button>
            <Button type="submit" variant="primary" loading={isPending}>
              {t.actions.save}
            </Button>
          </Inline>
        </Stack>
      </form>
    </Modal>
  );
}
