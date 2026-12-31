import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { VolunteerPersonalShiftsView } from '@pitcheetah/shared';
import { HttpApiError } from '../../api/client';
import {
  useConfirmMyShift,
  useConfirmVolunteerPersonalShift,
  useCurrentUser,
  useMyShifts,
  useVolunteerPersonalShifts,
} from '../../api/queries';
import { failedRead, QueryFailure, QueryLoading } from '../query-feedback';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Container,
  EmptyState,
  Inline,
  PageHeader,
  Stack,
  Text,
  useToast,
} from '../../components/ui';
import { PersonalShiftCard } from './PersonalShiftCard';
import { downloadVolunteerIcs, formatEventDateRange } from './volunteerHelpers';
import styles from './Volunteers.module.css';

interface VolunteerPersonalViewProps {
  token: string;
}

export function VolunteerPersonalView({ token }: VolunteerPersonalViewProps) {
  const { t } = useI18n();
  const toast = useToast();
  const hasToken = token.length >= 16;

  const tokenQuery = useVolunteerPersonalShifts(hasToken ? token : '');
  const sessionQuery = useCurrentUser();
  const verifiedAccount = !hasToken && Boolean(sessionQuery.data?.emailVerified);
  const myShiftsQuery = useMyShifts(verifiedAccount);

  const confirmByToken = useConfirmVolunteerPersonalShift();
  const confirmByAccount = useConfirmMyShift();
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleConfirm = (assignmentId: string) => {
    setActionError(null);
    setConfirmingId(assignmentId);
    if (hasToken) {
      confirmByToken.mutate(
        { token, assignmentId },
        {
          onSuccess: () => {
            setConfirmingId(null);
            toast.notifySuccess(t.shifts.personal.confirmedToast);
          },
          onError: (err) => {
            setConfirmingId(null);
            setActionError(err.message);
          },
        },
      );
      return;
    }
    confirmByAccount.mutate(assignmentId, {
      onSuccess: () => {
        setConfirmingId(null);
        toast.notifySuccess(t.shifts.personal.confirmedToast);
      },
      onError: (err) => {
        setConfirmingId(null);
        setActionError(err.message);
      },
    });
  };

  if (hasToken) {
    if (tokenQuery.isLoading) {
      return (
        <Container size="md">
          <QueryLoading />
        </Container>
      );
    }
    if (
      tokenQuery.isError &&
      tokenQuery.error instanceof HttpApiError &&
      tokenQuery.error.status === 404
    ) {
      return (
        <Container size="md">
          <EmptyState
            title={t.shifts.personal.invalidTitle}
            description={t.shifts.personal.invalidDescription}
          />
        </Container>
      );
    }
    if (failedRead(tokenQuery)) {
      return (
        <Container size="md">
          <QueryFailure query={tokenQuery} />
        </Container>
      );
    }
    if (!tokenQuery.data) return null;

    const view = tokenQuery.data;
    const contactFallback = view.event.contactEmail ?? view.event.clubName;

    return (
      <>
        <PageHeader
          variant="banner"
          containerSize="md"
          eyebrow={t.shifts.personal.eyebrow}
          title={view.event.name}
          subtitle={[
            view.volunteerName,
            view.event.venue,
            formatEventDateRange(view.event),
          ]
            .filter(Boolean)
            .join(' · ')}
          actions={
            view.shifts.length > 0 ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => downloadVolunteerIcs(view.event, view.shifts, token)}
              >
                {t.shifts.personal.downloadAllIcsBtn}
              </Button>
            ) : undefined
          }
        />
        <Container size="md">
          <Stack gap={4}>
            {actionError && <Alert tone="danger">{actionError}</Alert>}
            {view.shifts.length === 0 ? (
              <EmptyState
                title={t.shifts.personal.emptyTitle}
                description={t.shifts.personal.emptyDescription}
              />
            ) : (
              view.shifts.map((shift) => (
                <PersonalShiftCard
                  key={shift.assignmentId}
                  event={view.event}
                  shift={shift}
                  confirming={confirmingId === shift.assignmentId}
                  onConfirm={handleConfirm}
                  onDownloadIcs={(item) =>
                    downloadVolunteerIcs(view.event, [item], token)
                  }
                />
              ))
            )}
            <div className={styles.noticeBox}>
              <Stack gap={1}>
                <Text size="xs" tone="muted">
                  {t.shifts.personal.changeNotice.replace(
                    '{contact}',
                    contactFallback,
                  )}
                </Text>
                <Text size="xs" tone="subtle">
                  {t.shifts.personal.bookmarkHint}
                </Text>
              </Stack>
            </div>
          </Stack>
        </Container>
      </>
    );
  }

  // Signed-in verified account view across all Events
  if (sessionQuery.isLoading || (verifiedAccount && myShiftsQuery.isLoading)) {
    return (
      <Container size="md">
        <QueryLoading />
      </Container>
    );
  }

  if (!sessionQuery.data) {
    return (
      <Container size="md">
        <EmptyState
          title={t.shifts.personal.title}
          description={t.shifts.personal.signInHint}
          action={
            <Link to="/login?redirect=%2Fmy-shifts">
              <Button variant="primary">{t.actions.signIn}</Button>
            </Link>
          }
        />
      </Container>
    );
  }

  if (failedRead(myShiftsQuery)) {
    return (
      <Container size="md">
        <QueryFailure query={myShiftsQuery} />
      </Container>
    );
  }

  const views: VolunteerPersonalShiftsView[] = myShiftsQuery.data ?? [];

  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="md"
        eyebrow={t.shifts.personal.eyebrow}
        title={t.shifts.personal.title}
        subtitle={sessionQuery.data.email}
      />
      <Container size="md">
        <Stack gap={5}>
          {actionError && <Alert tone="danger">{actionError}</Alert>}
          {views.length === 0 ? (
            <EmptyState
              title={t.shifts.personal.emptyTitle}
              description={t.shifts.personal.emptyDescription}
            />
          ) : (
            views.map((view) => (
              <Stack key={view.event.id} gap={3}>
                <Inline justify="between" align="center" wrap gap={2}>
                  <Stack gap={1}>
                    <Text as="h2" size="lg" weight="bold">
                      {view.event.name}
                    </Text>
                    <Text size="xs" tone="muted">
                      {`${view.event.venue} · ${formatEventDateRange(view.event)}`}
                    </Text>
                  </Stack>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => downloadVolunteerIcs(view.event, view.shifts)}
                  >
                    {t.shifts.personal.downloadAllIcsBtn}
                  </Button>
                </Inline>
                {view.shifts.map((shift) => (
                  <PersonalShiftCard
                    key={shift.assignmentId}
                    event={view.event}
                    shift={shift}
                    confirming={confirmingId === shift.assignmentId}
                    onConfirm={handleConfirm}
                    onDownloadIcs={(item) =>
                      downloadVolunteerIcs(view.event, [item])
                    }
                  />
                ))}
                <div className={styles.noticeBox}>
                  <Text size="xs" tone="muted">
                    {t.shifts.personal.changeNotice.replace(
                      '{contact}',
                      view.event.contactEmail ?? view.event.clubName,
                    )}
                  </Text>
                </div>
              </Stack>
            ))
          )}
        </Stack>
      </Container>
    </>
  );
}
