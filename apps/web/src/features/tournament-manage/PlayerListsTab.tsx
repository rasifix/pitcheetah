import { useState } from 'react';
import {
  getSfvAllowedBirthYears,
  isActiveConfirmedRegistration,
} from '@pitcheetah/shared/domain/sfv';
import { getEventDataPurgeDate } from '@pitcheetah/shared/domain/retention';
import type {
  ApiRegistrationDto,
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  Stack,
  Text,
} from '../../components/ui';
import type { PurgePlayerListsActions } from './types';
import { OrganizerTeamRosterCard } from './OrganizerTeamRosterCard';
import { PurgePlayerListsModal } from './PurgePlayerListsModal';

export function PlayerListsTab({
  event,
  tournament,
  registrations,
  purge,
}: {
  event: OrganizerEventDetailDto;
  tournament: OrganizerTournamentDto;
  registrations: ApiRegistrationDto[];
  purge: PurgePlayerListsActions;
}) {
  const { t } = useI18n();
  const [purgeOpen, setPurgeOpen] = useState(false);
  if (event.playerListsPurgedAt) {
    return (
      <Alert tone="info">
        {t.organizer.purgedDone} {event.playerListsPurgedAt.slice(0, 10)}
      </Alert>
    );
  }

  const purgeDate = getEventDataPurgeDate(event.endDate);
  const allowedBirthYears = getSfvAllowedBirthYears(
    tournament.sfvCategory,
    tournament.date,
  );

  return (
    <>
      <Stack gap={5}>
        <Card>
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {t.organizer.playersPrivacyHeading}
            </Text>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setPurgeOpen(true)}
            >
              {t.organizer.purgeNowBtn}
            </Button>
          </CardHeader>
          <CardBody>
            <Alert tone="info">
              <strong>
                {t.organizer.wizard.allowedBirthYearsLabel} (
                {t.categories[tournament.sfvCategory]} ·{' '}
                {allowedBirthYears.seasonLabel}):
              </strong>{' '}
              {allowedBirthYears.allowedSummary} · {t.organizer.purgeNotice}:{' '}
              <strong>{purgeDate}</strong>
            </Alert>
          </CardBody>
        </Card>

        {registrations
          .filter((r) => isActiveConfirmedRegistration(r.status))
          .map((reg) => (
            <OrganizerTeamRosterCard
              key={reg.id}
              eventId={event.id}
              tournament={tournament}
              registration={reg}
            />
          ))}
      </Stack>

      <PurgePlayerListsModal
        open={purgeOpen}
        busy={purge.isPending}
        error={purge.error}
        onClose={() => setPurgeOpen(false)}
        onConfirm={() => purge.onPurge(() => setPurgeOpen(false))}
      />
    </>
  );
}
