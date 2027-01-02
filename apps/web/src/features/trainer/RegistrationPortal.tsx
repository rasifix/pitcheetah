import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Container,
  Inline,
  PageHeader,
  Stack,
} from '../../components/ui';
import type { TrainerTeam, TrainerRegistrationEntryDto } from '../../api/types';
import { CancelRegistration } from './CancelRegistration';
import { RegistrationDetails } from './RegistrationDetails';
import { CoachEditor } from './CoachEditor';
import { PlayerListEditor } from './PlayerListEditor';
import { regTone } from './regTone';
import styles from './RegistrationPortal.module.css';

export function RegistrationPortal({
  activeEntry,
  savedTrainerTeams,
}: {
  activeEntry: TrainerRegistrationEntryDto;
  savedTrainerTeams: TrainerTeam[];
}) {
  const { t } = useI18n();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cancelledCharge, setCancelledCharge] = useState<string | null>(null);
  const { event, tournament, registration } = activeEntry;
  const tournamentStarted =
    tournament.registrationStatus === 'LIVE' ||
    tournament.registrationStatus === 'FINISHED';
  const isCancelled = registration.status === 'CANCELLED';
  const isConfirmed = ['CONFIRMED', 'PAID'].includes(registration.status);
  const isPendingConfirmation = ['PENDING', 'WAITLISTED'].includes(
    registration.status,
  );
  const scheduleSubtitle = [
    t.categories[tournament.sfvCategory],
    tournament.date,
    tournament.startTime,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="lg"
        breadcrumbs={[
          {
            to: '/trainer/registrations',
            label: t.trainerWorkspace.tabRegistrations,
          },
          { label: event.name },
        ]}
        title={registration.teamName}
        subtitle={scheduleSubtitle}
        actions={
          <div className={styles.headerSide}>
            <Badge tone={regTone(registration.status)}>
              {t.registrationStatuses[registration.status]}
            </Badge>
            <Inline gap={2} wrap align="center">
              {tournament.schedulePublished && (
                <Link to={`/tournaments/${tournament.id}`}>
                  <Button
                    variant={
                      tournament.registrationStatus === 'LIVE'
                        ? 'primary'
                        : 'secondary'
                    }
                    size="sm"
                  >
                    {tournament.registrationStatus === 'LIVE'
                      ? t.common.viewLive
                      : tournament.registrationStatus === 'FINISHED'
                        ? tournament.showScoresPublicly
                          ? t.fields.standings
                          : t.fields.schedule
                        : t.fields.schedule}
                  </Button>
                </Link>
              )}
              <CancelRegistration
                key={registration.id}
                entry={activeEntry}
                onCancelled={setCancelledCharge}
              />
            </Inline>
          </div>
        }
      />
      <Container size="lg">
        <Stack gap={5}>
          {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}
          {cancelledCharge && (
            <Alert tone="success" title={t.trainerPortal.cancelSuccess}>
              {cancelledCharge}
            </Alert>
          )}
          {isCancelled && (
            <Alert
              tone={
                registration.cancelledBy === 'EVENT_CANCELLED' ||
                registration.cancelledBy === 'TOURNAMENT_CANCELLED'
                  ? 'danger'
                  : 'warning'
              }
              title={
                registration.cancelledBy === 'EVENT_CANCELLED'
                  ? t.organizer.cancelledByLabels.EVENT_CANCELLED
                  : registration.cancelledBy === 'TOURNAMENT_CANCELLED'
                    ? t.organizer.cancelledByLabels.TOURNAMENT_CANCELLED
                    : t.registrationStatuses.CANCELLED
              }
            >
              <Stack gap={2}>
                <span>
                  {registration.cancelledBy === 'EVENT_CANCELLED'
                    ? t.trainerPortal.cancelledByEventNotice
                    : registration.cancelledBy === 'TOURNAMENT_CANCELLED'
                      ? t.trainerPortal.cancelledByTournamentNotice
                      : registration.cancelledBy === 'ORGANIZER'
                        ? t.trainerPortal.cancelledByOrganizerNotice
                        : t.trainerPortal.cancelledByTrainerNotice}
                </span>
                {(registration.cancellationReason ??
                  tournament.cancellationReason ??
                  event.cancellationReason) && (
                  <span>
                    {t.organizer.cancellationReasonPrefix}:{' '}
                    {registration.cancellationReason ??
                      tournament.cancellationReason ??
                      event.cancellationReason}
                  </span>
                )}
                {registration.refundRequired && (
                  <span>
                    {registration.refundProcessed
                      ? t.trainerPortal.refundProcessedNotice
                      : t.trainerPortal.refundOpenNotice}
                  </span>
                )}
              </Stack>
            </Alert>
          )}

          <RegistrationDetails activeEntry={activeEntry} />
          {tournament.playerListRequired && isPendingConfirmation && (
            <Alert tone="warning">
              {t.trainerPortal.playerListAfterConfirmation}
            </Alert>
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
    </>
  );
}
