import { useState } from 'react';
import type { VolunteerBoardShift } from '@pitcheetah/shared';
import { useI18n } from '../../i18n/I18nContext';
import {
  Accordion,
  AccordionItem,
  Badge,
  Checkbox,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import { formatDateCH, type BoardTaskGroup } from './volunteerHelpers';
import styles from './Volunteers.module.css';

interface VolunteerBoardTaskListProps {
  taskGroups: BoardTaskGroup[];
  selectedShiftIds: string[];
  onToggleShift: (shiftId: string, disabled: boolean) => void;
}

function summarizeBoardTask(
  shifts: VolunteerBoardShift[],
  selectedIds: string[],
): { remaining: number; total: number; selectedCount: number } {
  let remaining = 0;
  let total = 0;
  let selectedCount = 0;
  for (const s of shifts) {
    remaining += s.remainingSpots;
    total += s.headcountNeeded;
    if (selectedIds.includes(s.id)) selectedCount += 1;
  }
  return { remaining, total, selectedCount };
}

export function VolunteerBoardTaskList({
  taskGroups,
  selectedShiftIds,
  onToggleShift,
}: VolunteerBoardTaskListProps) {
  const { t } = useI18n();
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);

  return (
    <Accordion>
      {taskGroups.map(({ task, shifts }) => {
        const isOpen = openTaskId === task.id;
        const contactLine = task.contact
          ? `${t.shifts.contactPrefix}: ${[task.contact.name, task.contact.phone, task.contact.email].filter(Boolean).join(' · ')}`
          : null;
        const metaLine = [task.location, contactLine].filter(Boolean).join(' · ');
        const { remaining, total, selectedCount } = summarizeBoardTask(
          shifts,
          selectedShiftIds,
        );

        return (
          <AccordionItem
            key={task.id}
            open={isOpen}
            onToggle={() =>
              setOpenTaskId((prev) => (prev === task.id ? null : task.id))
            }
            data-testid={`board-task-${task.id}`}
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
                <Badge tone={remaining > 0 ? 'success' : 'neutral'}>
                  {remaining > 0
                    ? t.shifts.board.spotsLeft
                        .replace('{remaining}', String(remaining))
                        .replace('{total}', String(total))
                    : t.shifts.board.fullBadge}
                </Badge>
                {selectedCount > 0 && (
                  <Badge tone="primary">
                    {`${selectedCount} ${t.shifts.board.selectedBadge}`}
                  </Badge>
                )}
              </>
            }
          >
            <Stack gap={3}>
              {(metaLine || task.instructions) && (
                <Stack gap={1}>
                  {metaLine && (
                    <Text size="xs" tone="muted">
                      {metaLine}
                    </Text>
                  )}
                  {task.instructions && (
                    <Text size="xs" tone="subtle">
                      {task.instructions}
                    </Text>
                  )}
                </Stack>
              )}

              <div className={styles.slotList}>
                {shifts.map((shift) => {
                  const isFull = shift.remainingSpots <= 0;
                  const selected = selectedShiftIds.includes(shift.id);
                  return (
                    <div
                      key={shift.id}
                      className={`${styles.slotRow} ${selected ? styles.slotRowSelected : ''} ${isFull ? styles.slotRowFull : ''}`}
                    >
                      <Inline gap={3} align="center" wrap>
                        <Checkbox
                          label={`${formatDateCH(shift.date)} · ${shift.startTime}–${shift.endTime}`}
                          description={shift.note}
                          checked={selected}
                          disabled={isFull}
                          onChange={() => onToggleShift(shift.id, isFull)}
                        />
                        <span className={styles.arrivalBadge}>
                          {`${t.shifts.arrivalPrefix} ${shift.arrivalTime}`}
                        </span>
                      </Inline>
                      <Badge tone={isFull ? 'neutral' : 'success'}>
                        {isFull
                          ? t.shifts.board.fullBadge
                          : t.shifts.board.spotsLeft
                              .replace('{remaining}', String(shift.remainingSpots))
                              .replace('{total}', String(shift.headcountNeeded))}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </Stack>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
