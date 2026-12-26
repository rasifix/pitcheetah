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
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import { EventBasicsCard, useEventBasicsDraft } from './EventBasicsCard';
import { OrganizerAccess, useOrganizerAccess } from './OrganizerAccess';
import { DeskAccess, useDeskAccess } from './DeskAccess';

export function SettingsTab({
  event,
  active,
  setActionError,
}: {
  event: OrganizerEventDetailDto;
  active: boolean;
  setActionError: (message: string | null) => void;
}) {
  const { t, s2 } = useI18n();
  const updateEvent = useUpdateEvent(event.id);
  const basicsDraft = useEventBasicsDraft(event);
  const organizerAccess = useOrganizerAccess(event.id);
  const deskAccess = useDeskAccess(event.id);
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
      <EventBasicsCard event={event} draft={basicsDraft} />

      <Card>
        <CardHeader>
          <Text as="h2" size="base" weight="bold">
            {s2.organizer.tournamentDaysLabel}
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
                .then(() => true, () => false)
            }
          />
        </CardBody>
      </Card>

      <Grid columns={2} gap={5}>
        <OrganizerAccess
          access={organizerAccess}
          event={event}
          setActionError={setActionError}
        />
        <DeskAccess access={deskAccess} event={event} />
      </Grid>
    </Stack>
  );
}
