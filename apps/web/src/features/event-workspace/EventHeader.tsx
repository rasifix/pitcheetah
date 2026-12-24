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
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';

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
  const [publishMode, setPublishMode] = useState<'now' | 'scheduled'>('now');
  const [openDate, setOpenDate] = useState('2027-03-01');
  const [openTime, setOpenTime] = useState('18:00');
  const canPublish =
    publishMode === 'now' ||
    (isValidIsoDate(openDate) &&
      isValidTime24(openTime) &&
      new Date(`${openDate}T${openTime}:00`).getTime() > Date.now());
  const handleConfirmPublish = () => {
    setActionError(null);
    const iso =
      publishMode === 'now'
        ? new Date().toISOString()
        : new Date(`${openDate}T${openTime}:00`).toISOString();
    publishEvent.mutate(iso, {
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
          </>
        }
        actions={
          <Inline gap={2} wrap>
            {event.published ? (
              <>
                {!registrationIsOpen && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPublishOpen(true)}
                  >
                    {s2.organizer.regOpensLabel}
                  </Button>
                )}
              </>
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
                onClick={() => setPublishOpen(true)}
              >
                {s2.organizer.publishEventBtn}
              </Button>
            )}
          </Inline>
        }
      />
      <Modal busy={publishEvent.isPending}
        open={publishOpen}
        title={s2.organizer.publishModalTitle}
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
              loading={publishEvent.isPending} disabled={!canPublish}
              onClick={handleConfirmPublish}
            >
              {s2.organizer.confirmPublish}
            </Button>
          </>
        }
      >
        <Stack gap={4}>
          {publishEvent.isError && <Alert tone="danger">{publishEvent.error instanceof HttpApiError ? publishEvent.error.message : s2.organizer.publishFailed}</Alert>}
          <Tabs
            fullWidth
            activeId={publishMode}
            onChange={setPublishMode}
            items={[
              { id: 'now', label: s2.organizer.publishNowOption },
              { id: 'scheduled', label: s2.organizer.publishScheduledOption },
            ]}
          />
          {publishMode === 'scheduled' && (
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
        </Stack>
      </Modal>
    </>
  );
}
