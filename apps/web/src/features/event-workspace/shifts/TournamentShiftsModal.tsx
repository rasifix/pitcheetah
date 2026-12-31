import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  generateShiftsForTournaments,
  isTournamentScheduled,
} from '@pitcheetah/shared';
import type { ShiftTask } from '@pitcheetah/shared';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { useCreateShifts } from '../../../api/queries';
import { formatTournamentLabel } from '../../../components/domain/formatHelpers';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Inline,
  Input,
  Modal,
  Stack,
  Text,
  useToast,
} from '../../../components/ui';
import { formatDateCH } from './shiftPlanSelectors';
import styles from './ShiftPlanTab.module.css';

interface TournamentShiftsModalProps {
  event: OrganizerEventDetailDto;
  task: ShiftTask;
  existingTournamentIds: string[];
  onClose: () => void;
}

function isRefereeLikeTask(title: string): boolean {
  const lower = title.toLowerCase();
  return lower.includes('schiedsrichter') || lower.includes('referee') || lower.includes('sr');
}

function defaultHeadcountForTask(title: string): number {
  const lower = title.toLowerCase();
  if (lower.includes('speaker') || lower.includes('turnierleitung')) return 1;
  return 2;
}

export function TournamentShiftsModal({
  event,
  task,
  existingTournamentIds,
  onClose,
}: TournamentShiftsModalProps) {
  const { t } = useI18n();
  const toast = useToast();
  const createShifts = useCreateShifts(event.id);

  const existingSet = useMemo(
    () => new Set(existingTournamentIds),
    [existingTournamentIds],
  );
  const refereeTask = isRefereeLikeTask(task.title);

  const scheduledTournaments = useMemo(
    () =>
      event.tournaments
        .filter((tour) => isTournamentScheduled(tour))
        .sort(
          (a, b) =>
            a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime),
        ),
    [event.tournaments],
  );
  const unscheduledCount = event.tournaments.length - scheduledTournaments.length;

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    scheduledTournaments
      .filter(
        (tour) =>
          !existingSet.has(tour.id) && (!refereeTask || tour.withReferee),
      )
      .map((tour) => tour.id),
  );
  const [headcount, setHeadcount] = useState(
    String(defaultHeadcountForTask(task.title)),
  );
  const [scaleByFields, setScaleByFields] = useState(false);
  const [arrivalOffset, setArrivalOffset] = useState(
    String(task.defaultArrivalOffsetMinutes),
  );
  const [endBuffer, setEndBuffer] = useState('0');
  const [note, setNote] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const previewByTournamentId = useMemo(() => {
    const blocks = generateShiftsForTournaments({
      tournaments: scheduledTournaments,
      headcountPerTournament: Number(headcount) || 1,
      scaleByFieldCount: scaleByFields,
      arrivalOffsetMinutes: Math.max(0, Number(arrivalOffset) || 0),
      endBufferMinutes: Math.max(0, Number(endBuffer) || 0),
      note,
    });
    return new Map(blocks.map((b) => [b.tournamentId!, b]));
  }, [scheduledTournaments, headcount, scaleByFields, arrivalOffset, endBuffer, note]);

  const toggleTournament = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const chosenBlocks = scheduledTournaments
      .filter((tour) => selectedIds.includes(tour.id))
      .map((tour) => previewByTournamentId.get(tour.id))
      .filter((b): b is NonNullable<typeof b> => Boolean(b));

    if (chosenBlocks.length === 0) return;

    try {
      for (let i = 0; i < chosenBlocks.length; i += 24) {
        await createShifts.mutateAsync({
          taskId: task.id,
          shifts: chosenBlocks.slice(i, i + 24),
        });
      }
      toast.notifySuccess(t.shifts.shiftsCreated);
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  return (
    <Modal
      open
      size="lg"
      title={`${t.shifts.tournamentsModalTitle} — ${task.title}`}
      onClose={onClose}
      closeLabel={t.actions.close}
    >
      <form onSubmit={(e) => void handleSubmit(e)}>
        <Stack gap={4}>
          <Text size="xs" tone="muted">
            {t.shifts.tournamentsModalHint}
          </Text>

          {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}

          {unscheduledCount > 0 && (
            <Alert tone="warning">
              {t.shifts.tournamentsUnscheduledWarning.replace(
                '{count}',
                String(unscheduledCount),
              )}
            </Alert>
          )}

          {scheduledTournaments.length === 0 ? (
            <Alert tone="info">{t.shifts.tournamentsNoneScheduled}</Alert>
          ) : (
            <>
              <div className={styles.fieldRowCompact}>
                <Input
                  label={t.shifts.tournamentsHeadcountLabel}
                  type="number"
                  min={1}
                  max={50}
                  value={headcount}
                  onChange={(e) => setHeadcount(e.target.value)}
                  required
                />
                <Input
                  label={t.shifts.tournamentsArrivalOffsetLabel}
                  type="number"
                  min={0}
                  max={120}
                  value={arrivalOffset}
                  onChange={(e) => setArrivalOffset(e.target.value)}
                />
                <Input
                  label={t.shifts.tournamentsEndBufferLabel}
                  type="number"
                  min={0}
                  max={120}
                  value={endBuffer}
                  onChange={(e) => setEndBuffer(e.target.value)}
                />
              </div>

              <Checkbox
                label={t.shifts.tournamentsScaleByFieldsLabel}
                checked={scaleByFields}
                onChange={(e) => setScaleByFields(e.target.checked)}
              />

              <Input
                label={t.shifts.shiftNoteLabel}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t.shifts.shiftNotePlaceholder}
              />

              <Stack gap={2}>
                <Inline justify="between" align="center" wrap gap={2}>
                  <Text size="xs" weight="semibold">
                    {t.shifts.tournamentsSelectHeading
                      .replace('{selected}', String(selectedIds.length))
                      .replace('{total}', String(scheduledTournaments.length))}
                  </Text>
                  <Inline gap={2}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setSelectedIds(scheduledTournaments.map((tour) => tour.id))
                      }
                    >
                      {t.shifts.tournamentsSelectAll}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedIds([])}
                    >
                      {t.shifts.tournamentsSelectNone}
                    </Button>
                  </Inline>
                </Inline>

                <div className={styles.tournamentPickList}>
                  {scheduledTournaments.map((tour) => {
                    const block = previewByTournamentId.get(tour.id);
                    const label = formatTournamentLabel(tour, t);
                    const description = block
                      ? t.shifts.tournamentsPreviewMeta
                          .replace('{date}', formatDateCH(block.date))
                          .replace('{start}', block.startTime)
                          .replace('{end}', block.endTime)
                          .replace('{arrival}', block.arrivalTime)
                          .replace('{count}', String(block.headcountNeeded))
                      : undefined;

                    return (
                      <div key={tour.id} className={styles.tournamentPickRow}>
                        <Checkbox
                          label={label}
                          description={description}
                          checked={selectedIds.includes(tour.id)}
                          onChange={() => toggleTournament(tour.id)}
                        />
                        <Inline gap={1} wrap>
                          {existingSet.has(tour.id) && (
                            <Badge tone="neutral">
                              {t.shifts.tournamentsAlreadyLinkedBadge}
                            </Badge>
                          )}
                          {!tour.withReferee && (
                            <Badge tone="warning">
                              {t.shifts.tournamentsWithoutRefereeBadge}
                            </Badge>
                          )}
                        </Inline>
                      </div>
                    );
                  })}
                </div>
              </Stack>
            </>
          )}

          <Inline justify="end" gap={2}>
            <Button type="button" variant="secondary" onClick={onClose}>
              {t.actions.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={selectedIds.length === 0}
              loading={createShifts.isPending}
            >
              {t.shifts.tournamentsCreateBtn.replace(
                '{count}',
                String(selectedIds.length),
              )}
            </Button>
          </Inline>
        </Stack>
      </form>
    </Modal>
  );
}
