import { useState } from 'react';
import { isRegistrationWindowOpen } from '@pitcheetah/shared/domain/sfv';
import {
  isValidIsoDate,
  isValidTime24,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import { usePublishEvent } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Grid,
  Input,
  Modal,
  Stack,
  Tabs,
  Text,
  useToast,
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

export function PublishEventModal({
  event,
  open,
  onClose,
  setActionError,
}: {
  event: OrganizerEventDetailDto;
  open: boolean;
  onClose: () => void;
  setActionError: (message: string | null) => void;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const publishEvent = usePublishEvent(event.id);
  const registrationIsOpen = isRegistrationWindowOpen(event);
  const registrationHasStarted = Boolean(
    event.registrationOpensAt &&
      Date.parse(event.registrationOpensAt) <= Date.now(),
  );
  const initialOpening = localDateTimeParts(
    event.registrationOpensAt,
    new Date().toISOString().slice(0, 10),
  );
  const initialClosing = localDateTimeParts(
    event.registrationClosesAt,
    suggestedDeadlineDate(event.startDate),
  );
  const initialPublishMode: 'now' | 'scheduled' =
    event.registrationOpensAt &&
    Date.parse(event.registrationOpensAt) > Date.now()
      ? 'scheduled'
      : 'now';
  const [publishMode, setPublishMode] = useState<'now' | 'scheduled'>(
    initialPublishMode,
  );
  const [openDate, setOpenDate] = useState(initialOpening.date);
  const [openTime, setOpenTime] = useState(initialOpening.time);
  const [closeDate, setCloseDate] = useState(initialClosing.date);
  const [closeTime, setCloseTime] = useState(initialClosing.time);

  const isDirty =
    publishMode !== initialPublishMode ||
    openDate !== initialOpening.date ||
    openTime !== initialOpening.time ||
    closeDate !== initialClosing.date ||
    closeTime !== initialClosing.time;

  const openAt =
    event.published && registrationHasStarted
      ? new Date(event.registrationOpensAt!)
      : publishMode === 'now'
        ? new Date()
        : isValidIsoDate(openDate) && isValidTime24(openTime)
          ? new Date(`${openDate}T${openTime}:00`)
          : null;
  const closeAt =
    isValidIsoDate(closeDate) && isValidTime24(closeTime)
      ? new Date(`${closeDate}T${closeTime}:00`)
      : null;
  const canPublish = Boolean(
    openAt &&
      closeAt &&
      Number.isFinite(openAt.getTime()) &&
      Number.isFinite(closeAt.getTime()) &&
      closeAt.getTime() > openAt.getTime(),
  );

  const handleConfirmPublish = () => {
    if (!canPublish || (event.published && !isDirty) || !closeAt) return;
    setActionError(null);
    const registrationOpensAt =
      event.published && registrationHasStarted
        ? event.registrationOpensAt!
        : publishMode === 'now'
          ? new Date(Math.min(Date.now() - 1_000, closeAt.getTime() - 1_000)).toISOString()
          : (openAt ?? new Date()).toISOString();
    publishEvent.mutate(
      {
        registrationOpensAt,
        registrationClosesAt: closeAt.toISOString(),
      },
      {
        onSuccess: () => {
          notifySuccess(t.common.changesSaved);
          onClose();
        },
      },
    );
  };

  return (
    <Modal
      busy={publishEvent.isPending}
      open={open}
      title={
        event.published
          ? t.organizer.editRegistrationWindowTitle
          : t.organizer.publishModalTitle
      }
      closeLabel={t.actions.close}
      onClose={onClose}
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            disabled={publishEvent.isPending}
            onClick={onClose}
          >
            {t.actions.cancel}
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={publishEvent.isPending}
            disabled={!canPublish || (event.published && !isDirty)}
            onClick={handleConfirmPublish}
          >
            {event.published
              ? t.organizer.saveRegistrationWindowBtn
              : t.organizer.publishModalTitle}
          </Button>
        </>
      }
    >
      <Stack gap={4}>
        {publishEvent.isError && (
          <Alert tone="danger">
            {publishEvent.error instanceof HttpApiError
              ? publishEvent.error.message
              : t.organizer.publishFailed}
          </Alert>
        )}
        {(!event.published || !registrationHasStarted) && (
          <Tabs
            fullWidth
            activeId={publishMode}
            onChange={setPublishMode}
            items={[
              { id: 'now', label: t.organizer.publishNowOption },
              { id: 'scheduled', label: t.organizer.publishScheduledOption },
            ]}
          />
        )}
        {(!event.published || !registrationHasStarted) &&
          publishMode === 'scheduled' && (
            <Grid columns={2} gap={3}>
              <Input
                label={t.fields.date}
                type="date"
                value={openDate}
                onChange={(e) => setOpenDate(e.target.value)}
              />
              <Input
                label={t.organizer.publishTimeLabel}
                type="time"
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
              />
            </Grid>
          )}
        <Grid columns={2} gap={3}>
          <Input
            label={t.organizer.publishCloseDateLabel}
            type="date"
            value={closeDate}
            onChange={(e) => setCloseDate(e.target.value)}
          />
          <Input
            label={t.organizer.publishCloseTimeLabel}
            type="time"
            value={closeTime}
            onChange={(e) => setCloseTime(e.target.value)}
          />
        </Grid>
        {!canPublish && closeDate && (
          <Text size="xs" tone="muted">
            {t.organizer.deadlineMustFollowOpening}
          </Text>
        )}
        {event.published && registrationIsOpen && (
          <Text size="xs" tone="muted">
            {t.organizer.openingTimeLocked}
          </Text>
        )}
      </Stack>
    </Modal>
  );
}
