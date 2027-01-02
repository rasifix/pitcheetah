import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLocationDot } from '@fortawesome/free-solid-svg-icons';
import { formatEventDaysSummary } from '@pitcheetah/shared/domain/planner';
import { canCancelEvent } from '@pitcheetah/shared/domain/sfv';
import { HttpApiError } from '../../api/client';
import {
  useCancelEvent,
  useDeleteEvent,
  useUnpublishEvent,
} from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { CancellationConfirmDialog } from '../../components/domain/CancellationConfirmDialog';
import {
  Badge,
  Button,
  ConfirmDialog,
  Inline,
  PageHeader,
  Text,
  useToast,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import { PublishEventModal } from './PublishEventModal';
import styles from './EventHeader.module.css';

export function EventHeader({
  event,
  setActionError,
}: {
  event: OrganizerEventDetailDto;
  setActionError: (message: string | null) => void;
}) {
  const { locale, t } = useI18n();
  const { notifySuccess } = useToast();
  const navigate = useNavigate();
  const unpublishEvent = useUnpublishEvent(event.id);
  const deleteEvent = useDeleteEvent();
  const cancelEvent = useCancelEvent(event.id);
  const [publishOpen, setPublishOpen] = useState(false);
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const nonFinishedTournaments = event.tournaments.filter(
    (tour) =>
      !tour.cancelled &&
      tour.registrationStatus !== 'CANCELLED' &&
      tour.registrationStatus !== 'FINISHED',
  );
  const knownRegistrations = event.tournaments.reduce(
    (sum, tour) =>
      sum +
      tour.confirmedTeamsCount +
      (tour.pendingRegistrationsCount ?? 0) +
      (tour.waitlistedRegistrationsCount ?? 0),
    0,
  );
  const cancellableRegistrations = nonFinishedTournaments.reduce(
    (sum, tour) =>
      sum +
      tour.confirmedTeamsCount +
      (tour.pendingRegistrationsCount ?? 0) +
      (tour.waitlistedRegistrationsCount ?? 0),
    0,
  );
  const canUnpublish =
    !event.cancelled && event.published && knownRegistrations === 0;
  const showCancelEventBtn =
    event.published && canCancelEvent(event, event.tournaments);

  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="lg"
        title={event.name}
        subtitle={
          <span className={styles.metaLine}>
            <span className={styles.venue}>
              <FontAwesomeIcon icon={faLocationDot} aria-hidden="true" />
              <span>{event.venue}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{event.clubName}</span>
            <span aria-hidden="true">·</span>
            <span>{formatEventDaysSummary(event, locale)}</span>
          </span>
        }
        actions={
          <div className={styles.headerSide}>
            <Inline gap={2} wrap align="center">
              {event.cancelled ? (
                <Badge tone="danger">{t.common.cancelled}</Badge>
              ) : (
                <Badge tone={event.published ? 'success' : 'warning'}>
                  {event.published
                    ? t.organizer.publishedBadge
                    : t.organizer.privateBadge}
                </Badge>
              )}
              {!event.cancelled && !event.contactEmailVerified && (
                <Badge tone="warning">{t.organizer.unverifiedContact}</Badge>
              )}
            </Inline>
            {!event.cancelled && (
              <Inline gap={2} wrap>
                {event.published ? (
                  <>
                    {canUnpublish && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          unpublishEvent.reset();
                          setConfirmUnpublish(true);
                        }}
                      >
                        {t.organizer.unpublishEventBtn}
                      </Button>
                    )}
                    {showCancelEventBtn && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          cancelEvent.reset();
                          setConfirmCancel(true);
                        }}
                      >
                        {t.organizer.cancelEventBtn}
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
                      {t.organizer.deleteEventBtn}
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!event.contactEmailVerified}
                      title={
                        !event.contactEmailVerified
                          ? t.organizer.verifyBeforePublish
                          : undefined
                      }
                      onClick={() => setPublishOpen(true)}
                    >
                      {t.organizer.publishEventBtn}
                    </Button>
                  </>
                )}
              </Inline>
            )}
          </div>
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
        title={t.organizer.unpublishEventConfirmTitle}
        confirm={{
          label: t.organizer.unpublishEventBtn,
          onConfirm: () => {
            unpublishEvent.mutate(undefined, {
              onSuccess: () => {
                setConfirmUnpublish(false);
                notifySuccess(t.common.changesSaved);
              },
            });
          },
        }}
        cancelLabel={t.actions.cancel}
        error={
          unpublishEvent.error
            ? unpublishEvent.error instanceof HttpApiError
              ? unpublishEvent.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setConfirmUnpublish(false)}
      >
        <Text size="sm">
          {t.organizer.unpublishEventConfirmBody.replace('{name}', event.name)}
        </Text>
      </ConfirmDialog>

      <ConfirmDialog
        open={confirmDelete}
        busy={deleteEvent.isPending}
        title={t.organizer.deleteEventConfirmTitle}
        confirm={{
          label: t.organizer.deleteEventBtn,
          onConfirm: () => {
            deleteEvent.mutate(event.id, {
              onSuccess: () => {
                setConfirmDelete(false);
                notifySuccess(t.common.changesSaved);
                navigate('/organizer', { replace: true });
              },
            });
          },
        }}
        cancelLabel={t.actions.cancel}
        error={
          deleteEvent.error
            ? deleteEvent.error instanceof HttpApiError
              ? deleteEvent.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setConfirmDelete(false)}
      >
        <Text size="sm">
          {t.organizer.deleteEventConfirmBody.replace('{name}', event.name)}
        </Text>
      </ConfirmDialog>

      <CancellationConfirmDialog
        open={confirmCancel}
        copy={{
          title: t.organizer.cancelEventConfirmTitle,
          body: t.organizer.cancelEventConfirmBody
            .replace('{name}', event.name)
            .replace('{tournaments}', String(nonFinishedTournaments.length))
            .replace('{registrations}', String(cancellableRegistrations)),
          confirmLabel: t.organizer.cancelEventBtn,
          cancelLabel: t.actions.cancel,
          reasonLabel: t.organizer.cancellationReasonLabel,
          reasonPlaceholder: t.organizer.cancellationReasonPlaceholder,
        }}
        state={{
          busy: cancelEvent.isPending,
          error: cancelEvent.error
            ? cancelEvent.error instanceof HttpApiError
              ? cancelEvent.error.message
              : t.common.actionFailed
            : null,
        }}
        onConfirm={(reason) => {
          cancelEvent.mutate(reason, {
            onSuccess: (res) => {
              setConfirmCancel(false);
              notifySuccess(
                t.organizer.cancelEventSuccess.replace(
                  '{notified}',
                  String(res.notifiedRecipientsCount),
                ),
              );
            },
          });
        }}
        onClose={() => setConfirmCancel(false)}
      />
    </>
  );
}
