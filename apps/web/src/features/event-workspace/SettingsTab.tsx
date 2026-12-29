import { useState } from 'react';
import { getEventTournamentDays } from '@pitcheetah/shared/domain/planner';
import { useUpdateEvent } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { TournamentDaysEditor } from '../../components/domain/TournamentDaysEditor';
import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  Grid,
  Stack,
  Text,
  useToast,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import {
  createEventBasicsDraft,
  EventBasicsCard,
  type EventBasicsDraft,
} from './EventBasicsCard';
import { OrganizerAccess } from './OrganizerAccess';
import { DeskAccess, type RotatedDeskCredentials } from './DeskAccess';

export function SettingsTab({
  event,
  active,
  setActionError,
}: {
  event: OrganizerEventDetailDto;
  active: boolean;
  setActionError: (message: string | null) => void;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const updateEvent = useUpdateEvent(event.id);
  const [basicsDraft, setBasicsDraft] = useState<EventBasicsDraft>(() =>
    createEventBasicsDraft(event),
  );
  const [inviteEmail, setInviteEmail] = useState('');
  const [rotatedDeskCreds, setRotatedDeskCreds] =
    useState<RotatedDeskCredentials | null>(null);

  const eventDays = getEventTournamentDays(event);
  const lockedEventDates = Array.from(
    new Set(
      event.tournaments
        .map((tour) => tour.date)
        .filter((d) => Boolean(d && d.trim())),
    ),
  );
  if (!active) return null;
  return (
    <Stack gap={5}>
      {updateEvent.error && <Alert tone="danger">{t.common.actionFailed}</Alert>}
      <EventBasicsCard
        event={event}
        draft={basicsDraft}
        onChange={(patch) =>
          setBasicsDraft((current) => ({ ...current, ...patch }))
        }
      />

      <Card>
        <CardHeader>
          <Text as="h2" size="base" weight="bold">
            {t.organizer.tournamentDaysLabel}
          </Text>
          <Badge tone="neutral">{eventDays.length}</Badge>
        </CardHeader>
        <CardBody>
          <TournamentDaysEditor
            days={eventDays}
            lockedDates={lockedEventDates}
            onChange={(nextDays) =>
              updateEvent
                .mutateAsync({ tournamentDays: nextDays })
                .then(
                  () => {
                    notifySuccess(t.common.changesSaved);
                    return true;
                  },
                  () => false,
                )
            }
          />
        </CardBody>
      </Card>

      <Grid columns={2} gap={5}>
        <OrganizerAccess
          event={event}
          inviteEmail={inviteEmail}
          onInviteEmailChange={setInviteEmail}
          setActionError={setActionError}
        />
        <DeskAccess
          event={event}
          rotatedDeskCreds={rotatedDeskCreds}
          onRotatedDeskCreds={setRotatedDeskCreds}
        />
      </Grid>
    </Stack>
  );
}
