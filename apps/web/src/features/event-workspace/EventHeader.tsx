import { useState } from 'react';
import { isRegistrationWindowOpen } from '@pitcheetah/shared/domain/sfv';
import { formatEventDaysSummary } from '@pitcheetah/shared/domain/planner';
import {
  isValidIsoDate,
  isValidTime24,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import { usePublishEvent } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Grid,
  Inline,
  Input,
  Modal,
  PageHeader,
  Stack,
  Tabs,
  Text,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';

function localDateTimeParts(value?: string, fallbackDate = '') {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) {
    return { date: fallbackDate, time: '18:00' };
  }
  const pad = (part: number) => String(part).padStart(2, '0');
  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

function suggestedDeadlineDate(eventStartDate: string): string {
  const eventDay = new Date(`${eventStartDate}T00:00:00`);
  if (Number.isNaN(eventDay.getTime())) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return localDateTimeParts(tomorrow.toISOString()).date;
  }
  eventDay.setDate(eventDay.getDate() - 1);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const suggested = eventDay > tomorrow ? eventDay : tomorrow;
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${suggested.getFullYear()}-${pad(suggested.getMonth() + 1)}-${pad(suggested.getDate())}`;
}

export function EventHeader({
  event,
  setActionError,
}: {
  event: OrganizerEventDetailDto;
  setActionError: (message: string | null) => void;
}) {
  const { locale, t, s2 } = useI18n();
  const publishEvent = usePublishEvent(event.id);
  const [publishOpen, setPublishOpen] = useState(false);
  const registrationIsOpen = isRegistrationWindowOpen(event);
  const registrationHasStarted = Boolean(
    event.registrationOpensAt &&
      Date.parse(event.registrationOpensAt) <= Date.now(),
  );
  const deadlinePassed = Boolean(
    event.registrationClosesAt &&
      Date.parse(event.registrationClosesAt) <= Date.now(),
  );
  const [publishMode, setPublishMode] = useState<'now' | 'scheduled'>('now');
  const [openDate, setOpenDate] = useState('');
  const [openTime, setOpenTime] = useState('18:00');
  const [closeDate, setCloseDate] = useState('');
  const [closeTime, setCloseTime] = useState('18:00');

  const openAt = publishMode === 'now'
    ? new Date()
    : isValidIsoDate(openDate) && isValidTime24(openTime)
      ? new Date(`${openDate}T${openTime}:00`)
      : null;
  const closeAt = isValidIsoDate(closeDate) && isValidTime24(closeTime)
    ? new Date(`${closeDate}T${closeTime}:00`)
    : null;
  const canPublish = Boolean(
    openAt && closeAt && Number.isFinite(openAt.getTime()) &&
      Number.isFinite(closeAt.getTime()) && closeAt.getTime() > openAt.getTime(),
  );

  const openRegistrationEditor = () => {
    const opening = localDateTimeParts(
      event.registrationOpensAt,
      new Date().toISOString().slice(0, 10),
    );
    const closing = localDateTimeParts(
      event.registrationClosesAt,
      suggestedDeadlineDate(event.startDate),
    );
    setOpenDate(opening.date);
    setOpenTime(opening.time);
    setCloseDate(closing.date);
    setCloseTime(closing.time);
    setPublishMode(
      event.registrationOpensAt &&
        Date.parse(event.registrationOpensAt) > Date.now()
        ? 'scheduled'
        : 'now',
    );
    setPublishOpen(true);
  };

  const handleConfirmPublish = () => {
    if (!canPublish || !closeAt) return;
    setActionError(null);
    const registrationOpensAt = event.published && registrationHasStarted
      ? event.registrationOpensAt!
      : (openAt ?? new Date()).toISOString();
    publishEvent.mutate({
      registrationOpensAt,
      registrationClosesAt: closeAt.toISOString(),
    }, {
      onSuccess: () => setPublishOpen(false),
    });
  };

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
                {event.registrationOpensAt.replace('T', ' ').slice(0, 16)}
              </Badge>
            )}
            {event.published && event.registrationClosesAt && (
              <Badge tone={deadlinePassed ? 'warning' : 'neutral'}>
                {s2.organizer.regClosesLabel}:{' '}
                {event.registrationClosesAt.replace('T', ' ').slice(0, 16)}
              </Badge>
            )}
          </>
        }
        actions={
          <Inline gap={2} wrap>
            {event.published ? (
              !deadlinePassed && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={openRegistrationEditor}
                >
                  {s2.organizer.editRegistrationWindowBtn}
                </Button>
              )
            ) : (
              <Button
                variant="primary"
                size="sm"
                disabled={!event.contactEmailVerified}
                title={
                  !event.contactEmailVerified
                    ? s2.organizer.verifyBeforePublish
                    : undefined
                }
                onClick={openRegistrationEditor}
              >
                {s2.organizer.publishEventBtn}
              </Button>
            )}
          </Inline>
        }
      />
      <Modal
        busy={publishEvent.isPending}
        open={publishOpen}
        title={event.published
          ? s2.organizer.editRegistrationWindowTitle
          : s2.organizer.publishModalTitle}
        closeLabel={t.common.close}
        onClose={() => setPublishOpen(false)}
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={publishEvent.isPending}
              onClick={() => setPublishOpen(false)}
            >
              {t.common.close}
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={publishEvent.isPending}
              disabled={!canPublish}
              onClick={handleConfirmPublish}
            >
              {event.published
                ? s2.organizer.saveRegistrationWindowBtn
                : s2.organizer.confirmPublish}
            </Button>
          </>
        }
      >
        <Stack gap={4}>
          {publishEvent.isError && (
            <Alert tone="danger">
              {publishEvent.error instanceof HttpApiError
                ? publishEvent.error.message
                : s2.organizer.publishFailed}
            </Alert>
          )}
          {!event.published && (
            <Tabs
              fullWidth
              activeId={publishMode}
              onChange={setPublishMode}
              items={[
                { id: 'now', label: s2.organizer.publishNowOption },
                { id: 'scheduled', label: s2.organizer.publishScheduledOption },
              ]}
            />
          )}
          {(!event.published || !registrationHasStarted) &&
            publishMode === 'scheduled' && (
              <Grid columns={2} gap={3}>
                <Input
                  label={s2.organizer.publishDateLabel}
                  type="date"
                  value={openDate}
                  onChange={(e) => setOpenDate(e.target.value)}
                />
                <Input
                  label={s2.organizer.publishTimeLabel}
                  type="time"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                />
              </Grid>
            )}
          <Grid columns={2} gap={3}>
            <Input
              label={s2.organizer.publishCloseDateLabel}
              type="date"
              value={closeDate}
              onChange={(e) => setCloseDate(e.target.value)}
            />
            <Input
              label={s2.organizer.publishCloseTimeLabel}
              type="time"
              value={closeTime}
              onChange={(e) => setCloseTime(e.target.value)}
            />
          </Grid>
          {!canPublish && closeDate && (
            <Text size="xs" tone="muted">
              {s2.organizer.deadlineMustFollowOpening}
            </Text>
          )}
          {event.published && registrationIsOpen && (
            <Text size="xs" tone="muted">
              {s2.organizer.openingTimeLocked}
            </Text>
          )}
        </Stack>
      </Modal>
    </>
  );
}
