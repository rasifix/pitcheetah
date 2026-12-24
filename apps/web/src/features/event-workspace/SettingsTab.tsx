import { useState } from 'react';
import { SFV_REGIONAL_ASSOCIATIONS } from '@pitcheetah/shared/domain/sfv';
import { getEventTournamentDays } from '@pitcheetah/shared/domain/planner';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';
import { useUpdateEvent } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { TournamentDaysEditor } from '../../components/domain/TournamentDaysEditor';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Grid,
  Inline,
  Select,
  Stack,
  Text,
  Textarea,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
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
  const [descriptionDraft, setDescriptionDraft] = useState<string | null>(null);
  const [descriptionSaved, setDescriptionSaved] = useState(false);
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
  const effectiveDescription = descriptionDraft ?? event.description ?? '';
  if (!active) return null;
  return (
    <Stack gap={5}>
      {updateEvent.error && <Alert tone="danger">{t.common.actionFailed}</Alert>}
      <Card>
        <CardHeader>
          <Text as="h2" size="base" weight="bold">
            {s2.organizer.eventDescription}
          </Text>
        </CardHeader>
        <CardBody>
          <Textarea
            label={s2.organizer.eventDescription}
            value={effectiveDescription}
            onChange={(e) => {
              setDescriptionDraft(e.target.value);
              setDescriptionSaved(false);
            }}
            placeholder={s2.organizer.eventDescriptionPlaceholder}
            rows={5}
          />
        </CardBody>
        <CardFooter>
          <Inline justify="between">
            {descriptionSaved ? (
              <Badge tone="success">{t.common.saved}</Badge>
            ) : (
              <span />
            )}
            <Button
              variant="primary"
              size="sm"
              disabled={updateEvent.isPending}
              loading={updateEvent.isPending && 'description' in updateEvent.variables}
              onClick={() => {
                updateEvent.mutate(
                  { description: effectiveDescription },
                  { onSuccess: () => setDescriptionSaved(true) },
                );
              }}
            >
              {s2.organizer.saveEventDescription}
            </Button>
          </Inline>
        </CardFooter>
      </Card>

      <Grid columns={2} gap={5}>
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
                updateEvent.mutateAsync({ tournamentDays: nextDays }).then(() => true, () => false)
              }
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {s2.organizer.regionalAssociation}
            </Text>
          </CardHeader>
          <CardBody>
            <Select
              label={s2.organizer.regionalAssociation}
              value={event.regionalAssociation}
              onChange={(e) =>
                updateEvent.mutate({
                  regionalAssociation: e.target.value as SfvRegionalAssociation,
                })
              }
            >
              {SFV_REGIONAL_ASSOCIATIONS.map((assoc) => (
                <option key={assoc} value={assoc}>
                  {t.regionalAssociations[assoc]}
                </option>
              ))}
            </Select>
          </CardBody>
        </Card>
      </Grid>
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
