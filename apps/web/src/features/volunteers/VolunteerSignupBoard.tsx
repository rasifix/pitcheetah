import { useMemo, useState } from 'react';
import { SHIFT_TASK_CATEGORIES } from '@pitcheetah/shared';
import type { ShiftTaskCategory, VolunteerSignupResult } from '@pitcheetah/shared';
import { HttpApiError } from '../../api/client';
import { useVolunteerShiftBoard } from '../../api/queries';
import { failedRead, QueryFailure, QueryLoading } from '../query-feedback';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Container,
  EmptyState,
  PageHeader,
  Select,
  Stack,
} from '../../components/ui';
import { VolunteerBoardTaskList } from './VolunteerBoardTaskList';
import {
  VolunteerSignupDoneCard,
  VolunteerSignupFormCard,
} from './VolunteerSignupFormCard';
import {
  collectBoardDates,
  detectSelectedBoardOverlaps,
  filterBoardTasks,
  formatDateCH,
  formatEventDateRange,
} from './volunteerHelpers';
import styles from './Volunteers.module.css';

interface VolunteerSignupBoardProps {
  token: string;
}

export function VolunteerSignupBoard({ token }: VolunteerSignupBoardProps) {
  const { t } = useI18n();
  const boardQuery = useVolunteerShiftBoard(token);

  const [dateFilter, setDateFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState<ShiftTaskCategory | 'ALL'>(
    'ALL',
  );
  const [selectedShiftIds, setSelectedShiftIds] = useState<string[]>([]);
  const [completed, setCompleted] = useState<{
    result: VolunteerSignupResult;
    email: string;
  } | null>(null);

  const board = boardQuery.data;
  const dates = useMemo(() => (board ? collectBoardDates(board) : []), [board]);
  const taskGroups = useMemo(
    () => (board ? filterBoardTasks(board, dateFilter, categoryFilter) : []),
    [board, dateFilter, categoryFilter],
  );
  const intraOverlaps = useMemo(
    () => (board ? detectSelectedBoardOverlaps(board.shifts, selectedShiftIds) : []),
    [board, selectedShiftIds],
  );

  if (!token || token.length < 16) {
    return (
      <Container size="md">
        <EmptyState
          title={t.shifts.board.invalidTitle}
          description={t.shifts.board.invalidDescription}
        />
      </Container>
    );
  }

  if (boardQuery.isLoading) {
    return (
      <Container size="md">
        <QueryLoading />
      </Container>
    );
  }

  if (
    boardQuery.isError &&
    boardQuery.error instanceof HttpApiError &&
    boardQuery.error.status === 404
  ) {
    return (
      <Container size="md">
        <EmptyState
          title={t.shifts.board.invalidTitle}
          description={t.shifts.board.invalidDescription}
        />
      </Container>
    );
  }

  if (failedRead(boardQuery)) {
    return (
      <Container size="md">
        <QueryFailure query={boardQuery} />
      </Container>
    );
  }

  if (!board) return null;

  const toggleShift = (shiftId: string, disabled: boolean) => {
    if (disabled) return;
    setSelectedShiftIds((prev) =>
      prev.includes(shiftId)
        ? prev.filter((id) => id !== shiftId)
        : [...prev, shiftId],
    );
  };

  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="md"
        eyebrow={t.shifts.board.eyebrow}
        title={`${t.shifts.board.title} — ${board.event.name}`}
        subtitle={[
          board.event.clubName,
          board.event.venue,
          formatEventDateRange(board.event),
          board.event.contactEmail,
        ]
          .filter(Boolean)
          .join(' · ')}
      />

      <Container size="md">
        <Stack gap={5}>
          {completed ? (
            <VolunteerSignupDoneCard
              event={board.event}
              result={completed.result}
              email={completed.email}
            />
          ) : board.state === 'CLOSED' ? (
            <EmptyState
              title={t.shifts.board.closedTitle}
              description={t.shifts.board.closedDescription.replace(
                '{event}',
                board.event.name,
              )}
            />
          ) : board.tasks.length === 0 || board.shifts.length === 0 ? (
            <EmptyState
              title={t.shifts.board.noOpenTasksTitle}
              description={t.shifts.board.noOpenTasksDescription}
            />
          ) : (
            <>
              {board.signedInUser && (
                <Alert tone="success">
                  {t.shifts.board.signedInInstantNotice.replace(
                    '{email}',
                    board.signedInUser.email,
                  )}
                </Alert>
              )}

              <div className={styles.filterBar}>
                <div className={styles.filterControl}>
                  <Select
                    aria-label={t.shifts.shiftDateLabel}
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                  >
                    <option value="ALL">{t.shifts.filterAllDates}</option>
                    {dates.map((d) => (
                      <option key={d} value={d}>
                        {formatDateCH(d)}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className={styles.filterControl}>
                  <Select
                    aria-label={t.shifts.taskCategoryLabel}
                    value={categoryFilter}
                    onChange={(e) =>
                      setCategoryFilter(
                        (e.target.value || 'ALL') as ShiftTaskCategory | 'ALL',
                      )
                    }
                  >
                    <option value="ALL">{t.shifts.filterAllCategories}</option>
                    {SHIFT_TASK_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {t.shifts.categories[cat]}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <VolunteerBoardTaskList
                taskGroups={taskGroups}
                selectedShiftIds={selectedShiftIds}
                onToggleShift={toggleShift}
              />

              {selectedShiftIds.length > 0 && (
                <VolunteerSignupFormCard
                  token={token}
                  selectedShiftIds={selectedShiftIds}
                  hasIntraOverlaps={intraOverlaps.length > 0}
                  defaults={board.signedInUser}
                  onCompleted={(result, email) => setCompleted({ result, email })}
                />
              )}
            </>
          )}
        </Stack>
      </Container>
    </>
  );
}
