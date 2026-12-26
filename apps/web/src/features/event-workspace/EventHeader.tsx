import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatEventDaysSummary } from '@pitcheetah/shared/domain/planner';
import { HttpApiError } from '../../api/client';
import { useDeleteEvent, useUnpublishEvent } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  ConfirmDialog,
  Inline,
  PageHeader,
  Text,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import { PublishEventModal } from './PublishEventModal';

function formatLocalDateTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso.replace('T', ' ').slice(0, 16);
  return dt.toLocaleString('de-CH', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function EventHeader({
  event,
  setActionError,
}: {
  event: OrganizerEventDetailDto;
  setActionError: (message: string | null) => void;
}) {
  const { locale, t, s2 } = useI18n();
  const navigate = useNavigate();
  const unpublishEvent = useUnpublishEvent(event.id);
  const deleteEvent = useDeleteEvent();
  const [publishOpen, setPublishOpen] = useState(false);
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const deadlinePassed = Boolean(
    event.registrationClosesAt &&
      Date.parse(event.registrationClosesAt) <= Date.now(),
  );
  const eventConcluded =
    Boolean(event.endDate) &&
    Date.parse(`${event.endDate}T23:59:59`) < Date.now();
  const knownRegistrations = event.tournaments.reduce(
    (sum, tour) =>
      sum +
      tour.confirmedTeamsCount +
      (tour.pendingRegistrationsCount ?? 0) +
      (tour.waitlistedRegistrationsCount ?? 0),
    0,
  );
  const canUnpublish = event.published && knownRegistrations === 0;

  return (
    <>
      <PageHeader
        backTo="/organizer"
        backLabel={s2.organizer.dashboardTitle}
        eyebrow={`${event.clubName} · ${event.regionalAssociation}`}
        title={event.name}
        subtitle={`${event.venue} · ${formatEventDaysSummary(event, locale)}`}
        meta={
          <>
            <Badge tone={event.published ? 'success' : 'warning'}>
              {event.published
                ? s2.organizer.publishedBadge
                : s2.organizer.privateBadge}
            </Badge>
            {!event.contactEmailVerified && (
              <Badge tone="warning">{s2.organizer.unverifiedContact}</Badge>
            )}
            {event.published && event.registrationOpensAt && (
              <Badge tone="neutral">
                {s2.organizer.regOpensLabel}:{' '}
                {formatLocalDateTime(event.registrationOpensAt)}
              </Badge>
            )}
            {event.published && event.registrationClosesAt ? (
              <Badge tone={deadlinePassed ? 'warning' : 'neutral'}>
                {s2.organizer.regClosesLabel}:{' '}
                {formatLocalDateTime(event.registrationClosesAt)}
              </Badge>
            ) : event.published ? (
              <Badge tone="warning">{s2.organizer.missingDeadlineBadge}</Badge>
            ) : null}
          </>
        }
        actions={
          <Inline gap={2} wrap>
            {event.published ? (
              <>
                {!eventConcluded && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPublishOpen(true)}
                  >
                    {deadlinePassed
                      ? s2.organizer.extendDeadlineBtn
                      : s2.organizer.editRegistrationWindowBtn}
                  </Button>
                )}
                {canUnpublish && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      unpublishEvent.reset();
                      setConfirmUnpublish(true);
                    }}
                  >
                    {s2.organizer.unpublishEventBtn}
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    deleteEvent.reset();
                    setConfirmDelete(true);
                  }}
                >
                  {s2.organizer.deleteEventBtn}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!event.contactEmailVerified}
                  title={
                    !event.contactEmailVerified
                      ? s2.organizer.verifyBeforePublish
                      : undefined
                  }
                  onClick={() => setPublishOpen(true)}
                >
                  {s2.organizer.publishEventBtn}
                </Button>
              </>
            )}
          </Inline>
        }
      />

      {publishOpen && (
        <PublishEventModal
          event={event}
          open={publishOpen}
          onClose={() => setPublishOpen(false)}
          setActionError={setActionError}
        />
      )}

      <ConfirmDialog
        open={confirmUnpublish}
        busy={unpublishEvent.isPending}
        title={s2.organizer.unpublishEventConfirmTitle}
        confirmLabel={s2.organizer.unpublishEventBtn}
        cancelLabel={t.common.cancel}
        error={
          unpublishEvent.error
            ? unpublishEvent.error instanceof HttpApiError
              ? unpublishEvent.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setConfirmUnpublish(false)}
        onConfirm={() => {
          unpublishEvent.mutate(undefined, {
            onSuccess: () => setConfirmUnpublish(false),
          });
        }}
      >
        <Text size="sm">
          {s2.organizer.unpublishEventConfirmBody.replace('{name}', event.name)}
        </Text>
      </ConfirmDialog>

      <ConfirmDialog
        open={confirmDelete}
        busy={deleteEvent.isPending}
        title={s2.organizer.deleteEventConfirmTitle}
        confirmLabel={s2.organizer.deleteEventBtn}
        cancelLabel={t.common.cancel}
        error={
          deleteEvent.error
            ? deleteEvent.error instanceof HttpApiError
              ? deleteEvent.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteEvent.mutate(event.id, {
            onSuccess: () => {
              setConfirmDelete(false);
              navigate('/organizer', { replace: true });
            },
          });
        }}
      >
        <Text size="sm">
          {s2.organizer.deleteEventConfirmBody.replace('{name}', event.name)}
        </Text>
      </ConfirmDialog>
    </>
  );
}
