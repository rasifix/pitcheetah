import { failedRead, QueryFailure } from '../query-feedback';
import { Link } from 'react-router-dom';
import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import { useTrainerRegistrations, useTrainerTeams } from '../../api/queries';
import type { AuthUserDto, PublicEventSnapshotDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import { formatTournamentLabel } from '../../components/domain/formatHelpers';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Grid,
  EmptyState,
  Inline,
  Input,
  Stack,
  Text,
  CardHeader,
} from '../../components/ui';
import { useTeamRegistration } from './useTeamRegistration';
import { RegistrationConfirmation } from './RegistrationConfirmation';
import { TeamRow } from './TeamRow';
import type { OpenTournaments } from './types';

export function RegistrationForm({
  event,
  user,
  preselectedId,
  openTournaments,
}: {
  event: PublicEventSnapshotDto;
  user: AuthUserDto;
  preselectedId: string;
  openTournaments: OpenTournaments;
}) {
  const { t } = useI18n();
  const teamsQuery = useTrainerTeams(openTournaments.length > 0);
  const registrationsQuery = useTrainerRegistrations(
    openTournaments.length > 0,
  );
  const trainerRegs = registrationsQuery.data ?? [];
  const trainerTeams = (teamsQuery.data ?? []).map(
    ({ id, sfvCategory, clubName, teamSuffix }) => ({
      id,
      sfvCategory,
      clubName,
      teamSuffix,
    }),
  );
  const {
    rows,
    trainerName,
    setTrainerName,
    trainerEmail,
    setTrainerEmail,
    trainerPhone,
    setTrainerPhone,
    submitError,
    submitted,
    submittedEmail,
    handleSubmit,
    handleAddRow,
    updateRow,
    removeRow,
    canSubmit,
    isPending,
  } = useTeamRegistration(event.id, user, openTournaments, preselectedId);
  if (submitted)
    return (
      <RegistrationConfirmation
        submitted={submitted}
        event={event}
        trainerEmail={submittedEmail ?? trainerEmail}
      />
    );
  if (!openTournaments.length) {
    return <EmptyState title={t.registration.noOpenTournaments} />;
  }
  const failedLookup = [teamsQuery, registrationsQuery].find(query => failedRead(query));
  if (failedLookup) return <QueryFailure query={failedLookup} />;
  const existingEventRegs = trainerRegs.filter(
    (entry) =>
      entry.event.id === event.id && entry.registration.status !== 'CANCELLED',
  );
  return (
    <form onSubmit={handleSubmit}>
      <Stack gap={5}>
        {submitError && <Alert tone="danger">{submitError}</Alert>}

        {existingEventRegs.length > 0 && (
          <div data-testid="registration-already-registered-alert">
            <Alert tone="info">
              <Stack gap={2}>
                <Text size="sm" weight="bold">
                  {existingEventRegs.length === 1
                    ? t.registration.alreadyRegisteredEventNoticeSingle
                    : t.registration.alreadyRegisteredEventNoticeMulti.replace(
                        '{count}',
                        String(existingEventRegs.length),
                      )}
                </Text>
                {existingEventRegs.map(({ tournament, registration }) => {
                  const eventTour = event.tournaments.find(
                    (item) => item.id === tournament.id,
                  );
                  return (
                    <Inline key={registration.id} justify="between" wrap gap={2}>
                      <Text size="xs">
                        <strong>{registration.teamName}</strong> ·{' '}
                        {formatTournamentLabel(eventTour ?? tournament, t)} (
                        {t.registrationStatuses[registration.status]})
                      </Text>
                      <Link to={`/trainer/registrations/${registration.id}`}>
                        <Button variant="ghost" size="sm">
                          {t.registration.manageExistingBtn}
                        </Button>
                      </Link>
                    </Inline>
                  );
                })}
              </Stack>
            </Alert>
          </div>
        )}

        <Card>
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {t.registration.trainerSectionHeading}
            </Text>
          </CardHeader>
          <CardBody>
            <Stack gap={4}>
              <Grid columns={3} gap={3}>
                <Input
                  label={t.fields.fullName}
                  maxLength={FIELD_MAX_LENGTH.fullName}
                  value={trainerName}
                  onChange={(e) => setTrainerName(e.target.value)}
                  placeholder="Max Muster"
                  required
                />
                <Input
                  label={t.fields.email}
                  type="email"
                  maxLength={FIELD_MAX_LENGTH.email}
                  value={trainerEmail}
                  onChange={(e) => setTrainerEmail(e.target.value)}
                  placeholder="kifu@verein.ch"
                  required
                />
                <Input
                  label={t.fields.phone}
                  type="tel"
                  maxLength={FIELD_MAX_LENGTH.phone}
                  value={trainerPhone}
                  onChange={(e) => setTrainerPhone(e.target.value)}
                  placeholder="+41 79 123 45 67"
                  required
                />
              </Grid>
            </Stack>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {t.registration.selectTeamsHeading}
            </Text>
            <Button variant="secondary" size="sm" onClick={handleAddRow}>
              {t.registration.addAnotherTeam}
            </Button>
          </CardHeader>
          <CardBody>
            <Stack gap={4}>
              {rows.map((row, idx) => (
                <TeamRow
                  key={row.key}
                  row={row}
                  idx={idx}
                  openTournaments={openTournaments}
                  trainerTeams={trainerTeams}
                  onChange={(patch) => updateRow(row.key, patch)}
                  onRemove={
                    rows.length > 1 ? () => removeRow(row.key) : undefined
                  }
                />
              ))}
              <Inline justify="between" wrap gap={3}>
                <Link to={`/events/${event.id}/regulations`}>
                  <Text as="span" size="xs" tone="primary" weight="semibold">
                    {t.common.viewRegulations} →
                  </Text>
                </Link>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={isPending} disabled={!canSubmit}
                >
                  {isPending
                    ? t.registration.sending
                    : t.registration.submitButton}
                </Button>
              </Inline>
            </Stack>
          </CardBody>
        </Card>
      </Stack>
    </form>
  );
}
