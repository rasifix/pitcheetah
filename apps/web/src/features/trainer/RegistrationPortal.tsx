import { CancelRegistration } from './CancelRegistration';
import { useState } from 'react';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Container, PageHeader, Stack } from '../../components/ui';
import type { TrainerTeam, TrainerRegistrationEntryDto } from '../../api/types';
import { RegistrationDetails } from './RegistrationDetails';
import { CoachEditor } from './CoachEditor';
import { PlayerListEditor } from './PlayerListEditor';

export function RegistrationPortal({
  activeEntry,
  savedTrainerTeams,
}: {
  activeEntry: TrainerRegistrationEntryDto;
  savedTrainerTeams: TrainerTeam[];
}) {
  const { t } = useI18n();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { event, tournament, registration } = activeEntry;
  const tournamentStarted =
    tournament.registrationStatus === 'LIVE' ||
    tournament.registrationStatus === 'FINISHED';
  const isCancelled = registration.status === 'CANCELLED';
  const isConfirmed = ['CONFIRMED', 'PAID'].includes(registration.status);
  const isPendingConfirmation = ['PENDING', 'WAITLISTED'].includes(registration.status);
  return (
    <Container size="md">
      <Stack gap={5}>
        <PageHeader
          backTo="/trainer/registrations"
          backLabel={t.trainerWorkspace.tabRegistrations}
          eyebrow={`${t.trainerPortal.eyebrow} · ${event.name}`}
          title={t.trainerPortal.title}
          subtitle={`${registration.trainerName} · ${registration.trainerEmail} · ${registration.trainerPhone}`}
        />

        {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}

        <RegistrationDetails activeEntry={activeEntry} />
        <CancelRegistration key={registration.id} entry={activeEntry} />
        {tournament.playerListRequired && isPendingConfirmation && (
          <Alert tone="warning">{t.trainerPortal.playerListAfterConfirmation}</Alert>
        )}
        {!isCancelled && (
          <CoachEditor
            activeEntry={activeEntry}
            tournamentStarted={tournamentStarted}
            setErrorMessage={setErrorMessage}
          />
        )}
        {tournament.playerListRequired && isConfirmed && !isCancelled && (
          <PlayerListEditor
            activeEntry={activeEntry}
            savedTrainerTeams={savedTrainerTeams}
            tournamentStarted={tournamentStarted}
            setErrorMessage={setErrorMessage}
          />
        )}
      </Stack>
    </Container>
  );
}
