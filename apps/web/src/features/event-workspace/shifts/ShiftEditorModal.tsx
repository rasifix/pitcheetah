import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  computeShiftArrivalTime,
  generateShiftTimeBlockSeries,
} from '@pitcheetah/shared';
import type { OrganizerShift, ShiftTask } from '@pitcheetah/shared';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { useCreateShifts, useUpdateShift } from '../../../api/queries';
import { formatTournamentLabel } from '../../../components/domain/formatHelpers';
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
  useToast,
} from '../../../components/ui';
import { formatDateCH } from './shiftPlanSelectors';
import { ShiftSeriesFields, type ShiftSeriesValues } from './ShiftSeriesFields';
import styles from './ShiftPlanTab.module.css';

export type ShiftEditorMode =
  | { kind: 'single'; task: ShiftTask }
  | { kind: 'series'; task: ShiftTask }
  | { kind: 'edit'; task: ShiftTask; shift: OrganizerShift };

interface ShiftEditorModalProps {
  event: OrganizerEventDetailDto;
  mode: ShiftEditorMode | null;
  onClose: () => void;
}

export function ShiftEditorModal({ event, mode, onClose }: ShiftEditorModalProps) {
  const { t } = useI18n();
  const toast = useToast();
  const createShifts = useCreateShifts(event.id);
  const updateShift = useUpdateShift(event.id);

  const editShift = mode?.kind === 'edit' ? mode.shift : null;
  const task = mode?.task ?? null;
  const defaultOffset = task?.defaultArrivalOffsetMinutes ?? 15;

  const [date, setDate] = useState(
    editShift?.date ?? event.tournamentDays[0] ?? event.startDate,
  );
  const [startTime, setStartTime] = useState(editShift?.startTime ?? '09:00');
  const [endTime, setEndTime] = useState(editShift?.endTime ?? '12:00');
  const [arrivalTime, setArrivalTime] = useState(
    editShift?.arrivalTime ?? computeShiftArrivalTime('09:00', defaultOffset),
  );
  const [seriesValues, setSeriesValues] = useState<ShiftSeriesValues>({
    fromTime: event.dayStartTime || '08:00',
    toTime: event.dayEndTime || '17:00',
    blockMinutes: '180',
  });
  const [headcount, setHeadcount] = useState(
    String(editShift?.headcountNeeded ?? 2),
  );
  const [tournamentId, setTournamentId] = useState(editShift?.tournamentId ?? '');
  const [note, setNote] = useState(editShift?.note ?? '');
  const [notifyVolunteers, setNotifyVolunteers] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const generatedBlocks = useMemo(() => {
    if (mode?.kind !== 'series') return [];
    return generateShiftTimeBlockSeries({
      date,
      fromTime: seriesValues.fromTime,
      toTime: seriesValues.toTime,
      blockDurationMinutes: Number(seriesValues.blockMinutes) || 180,
      arrivalOffsetMinutes: defaultOffset,
      headcountNeeded: Math.max(1, Number(headcount) || 1),
      ...(tournamentId ? { tournamentId } : {}),
      ...(note.trim() ? { note: note.trim() } : {}),
    });
  }, [mode?.kind, date, seriesValues, defaultOffset, headcount, tournamentId, note]);

  if (!mode || !task) return null;

  const isPending = createShifts.isPending || updateShift.isPending;

  const handleStartChange = (nextStart: string) => {
    setStartTime(nextStart);
    if (mode.kind === 'single') {
      setArrivalTime(computeShiftArrivalTime(nextStart, defaultOffset));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const needed = Math.max(1, Math.min(50, Number(headcount) || 1));

    if (mode.kind === 'edit') {
      updateShift.mutate(
        {
          shiftId: mode.shift.id,
          body: {
            date,
            startTime,
            endTime,
            arrivalTime,
            headcountNeeded: needed,
            tournamentId: tournamentId || null,
            note: note.trim() || null,
            notifyVolunteers,
          },
        },
        {
          onSuccess: () => {
            toast.notifySuccess(t.shifts.shiftUpdated);
            onClose();
          },
          onError: (err) => setErrorMessage(err.message),
        },
      );
      return;
    }

    const shiftsPayload =
      mode.kind === 'series'
        ? generatedBlocks
        : [
            {
              date,
              startTime,
              endTime,
              arrivalTime,
              headcountNeeded: needed,
              ...(tournamentId ? { tournamentId } : {}),
              ...(note.trim() ? { note: note.trim() } : {}),
            },
          ];

    if (shiftsPayload.length === 0) {
      setErrorMessage(t.shifts.seriesNoBlocks);
      return;
    }

    createShifts.mutate(
      { taskId: task.id, shifts: shiftsPayload },
      {
        onSuccess: () => {
          toast.notifySuccess(t.shifts.shiftsCreated);
          onClose();
        },
        onError: (err) => setErrorMessage(err.message),
      },
    );
  };

  const modalTitle =
    mode.kind === 'series'
      ? `${t.shifts.seriesModalTitle} — ${task.title}`
      : mode.kind === 'edit'
        ? `${t.shifts.shiftModalEditTitle} — ${task.title}`
        : `${t.shifts.shiftModalCreateTitle} — ${task.title}`;

  return (
    <Modal open size="lg" title={modalTitle} onClose={onClose} closeLabel={t.actions.close}>
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}

          <Stack gap={2}>
            <Input
              label={t.shifts.shiftDateLabel}
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
            {event.tournamentDays.length > 0 && (
              <div className={styles.presetRow}>
                {event.tournamentDays.map((day) => (
                  <button
                    key={day}
                    type="button"
                    className={styles.presetBtn}
                    onClick={() => setDate(day)}
                  >
                    {formatDateCH(day)}
                  </button>
                ))}
              </div>
            )}
          </Stack>

          {mode.kind === 'series' ? (
            <ShiftSeriesFields
              values={seriesValues}
              blocks={generatedBlocks}
              onChange={setSeriesValues}
            />
          ) : (
            <div className={styles.fieldRowCompact}>
              <Input
                label={t.shifts.shiftArrivalLabel}
                type="time"
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                required
              />
              <Input
                label={t.shifts.shiftStartLabel}
                type="time"
                value={startTime}
                onChange={(e) => handleStartChange(e.target.value)}
                required
              />
              <Input
                label={t.shifts.shiftEndLabel}
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          )}

          <div className={styles.fieldRow}>
            <Input
              label={t.shifts.shiftHeadcountLabel}
              type="number"
              min={1}
              max={50}
              value={headcount}
              onChange={(e) => setHeadcount(e.target.value)}
              required
            />
            <Select
              label={t.shifts.shiftTournamentLabel}
              value={tournamentId}
              onChange={(e) => setTournamentId(e.target.value)}
            >
              <option value="">{t.shifts.shiftTournamentNone}</option>
              {event.tournaments.map((tour) => (
                <option key={tour.id} value={tour.id}>
                  {formatTournamentLabel(tour, t)}
                </option>
              ))}
            </Select>
          </div>

          <Input
            label={t.shifts.shiftNoteLabel}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t.shifts.shiftNotePlaceholder}
          />

          {mode.kind === 'edit' && mode.shift.assignments.length > 0 && (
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
              {mode.kind === 'series'
                ? t.shifts.seriesCreateBtn.replace(
                    '{count}',
                    String(generatedBlocks.length),
                  )
                : t.actions.save}
            </Button>
          </Inline>
        </Stack>
      </form>
    </Modal>
  );
}
