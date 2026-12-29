import { useState } from 'react';
import {
  DEFAULT_DAY_END_TIME,
  DEFAULT_DAY_START_TIME,
  getEventTournamentDays,
} from '@pitcheetah/shared/domain/planner';
import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';
import { formatEntryFeeChf } from '../../components/domain/formatHelpers';
import { formatDayChipLabel } from '../../components/domain/TournamentDaysEditor';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Grid,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import { EventBasicsForm } from './EventBasicsForm';
import {
  createRegistrationWindowDraft,
  formatLocalDateTime,
  type RegistrationWindowDraft,
} from './registrationWindowModel';

export interface EventBasicsDraft {
  name: string;
  clubName: string;
  selectedClub?: SwissClub;
  regionalAssociation: SfvRegionalAssociation;
  venue: string;
  contactEmail: string;
  dayStartTime: string;
  dayEndTime: string;
  tournamentDays: string[];
  defaultEntryFee: string;
  description: string;
  registrationWindow: RegistrationWindowDraft;
}

export function createEventBasicsDraft(
  event: OrganizerEventDetailDto,
): EventBasicsDraft {
  return {
    name: event.name,
    clubName: event.clubName,
    regionalAssociation: event.regionalAssociation,
    venue: event.venue,
    contactEmail: event.contactEmail,
    dayStartTime: event.dayStartTime ?? DEFAULT_DAY_START_TIME,
    dayEndTime: event.dayEndTime ?? DEFAULT_DAY_END_TIME,
    tournamentDays: getEventTournamentDays(event),
    defaultEntryFee:
      event.defaultEntryFeeChf !== undefined
        ? String(event.defaultEntryFeeChf)
        : '',
    description: event.description ?? '',
    registrationWindow: createRegistrationWindowDraft(event),
  };
}

export function EventBasicsCard({
  event,
  draft,
  onStartEdit,
  onChange,
  onCancel,
}: {
  event: OrganizerEventDetailDto;
  draft: EventBasicsDraft | null;
  onStartEdit: () => void;
  onChange: (patch: Partial<EventBasicsDraft>) => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const [saved, setSaved] = useState(false);

  if (draft !== null) {
    return (
      <EventBasicsForm
        event={event}
        draft={draft}
        onChange={onChange}
        onDone={(wasSaved) => {
          setSaved(wasSaved);
          onCancel();
        }}
      />
    );
  }

  const summaryItems = [
    { label: t.organizer.eventName, value: event.name },
    { label: t.organizer.venue, value: event.venue },
    { label: t.organizer.clubName, value: event.clubName },
    {
      label: t.organizer.regionalAssociation,
      value: t.regionalAssociations[event.regionalAssociation],
    },
    { label: t.organizer.contactEmail, value: event.contactEmail },
    {
      label: t.organizer.defaultEntryFeeLabel,
      value: formatEntryFeeChf(event.defaultEntryFeeChf) ?? '—',
    },
    {
      label: t.organizer.dayStartTime,
      value: event.dayStartTime ?? DEFAULT_DAY_START_TIME,
    },
    {
      label: t.organizer.dayEndTime,
      value: event.dayEndTime ?? DEFAULT_DAY_END_TIME,
    },
  ];
  const eventDays = getEventTournamentDays(event);
  const deadlinePassed = Boolean(
    event.registrationClosesAt &&
      Date.parse(event.registrationClosesAt) <= Date.now(),
  );

  return (
    <Card>
      <CardHeader>
        <Inline gap={2} wrap align="center">
          <Text as="h2" size="base" weight="bold">
            {t.organizer.eventBasicsHeading}
          </Text>
          {saved && <Badge tone="success">{t.organizer.eventBasicsSaved}</Badge>}
        </Inline>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setSaved(false);
            onStartEdit();
          }}
        >
          {t.actions.edit}
        </Button>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          <Grid columns={2} gap={4}>
            {summaryItems.map((item) => (
              <Stack key={item.label} gap={1}>
                <Text size="xs" weight="semibold" tone="muted">
                  {item.label}
                </Text>
                <Text size="sm" weight="semibold">
                  {item.value}
                </Text>
              </Stack>
            ))}
            {event.published && (
              <>
                <Stack gap={1}>
                  <Text size="xs" weight="semibold" tone="muted">
                    {t.fields.registrationOpensAt}
                  </Text>
                  <Text size="sm" weight="semibold" tabular>
                    {event.registrationOpensAt
                      ? formatLocalDateTime(event.registrationOpensAt)
                      : '—'}
                  </Text>
                </Stack>
                <Stack gap={1}>
                  <Text size="xs" weight="semibold" tone="muted">
                    {t.fields.registrationClosesAt}
                  </Text>
                  {event.registrationClosesAt ? (
                    <Inline gap={2} wrap align="center">
                      <Text size="sm" weight="semibold" tabular>
                        {formatLocalDateTime(event.registrationClosesAt)}
                      </Text>
                      {deadlinePassed && (
                        <Badge tone="warning">{t.common.closed}</Badge>
                      )}
                    </Inline>
                  ) : (
                    <Badge tone="warning">
                      {t.organizer.missingDeadlineBadge}
                    </Badge>
                  )}
                </Stack>
              </>
            )}
          </Grid>
          <Stack gap={2}>
            <Text size="xs" weight="semibold" tone="muted">
              {t.organizer.tournamentDaysLabel} ({eventDays.length})
            </Text>
            <Inline gap={2} wrap>
              {eventDays.map((iso) => {
                const { weekday, dateStr } = formatDayChipLabel(iso);
                return (
                  <Badge key={iso} tone="neutral">
                    {weekday ? `${weekday} ${dateStr}` : dateStr}
                  </Badge>
                );
              })}
            </Inline>
          </Stack>
          <Stack gap={1}>
            <Text size="xs" weight="semibold" tone="muted">
              {t.organizer.eventDescription}
            </Text>
            <Text size="sm">{event.description?.trim() || '—'}</Text>
          </Stack>
        </Stack>
      </CardBody>
    </Card>
  );
}
