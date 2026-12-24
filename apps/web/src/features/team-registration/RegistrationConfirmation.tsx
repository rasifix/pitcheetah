import { Link } from 'react-router-dom';
import type {
  ApiRegistrationDto,
  PublicEventSnapshotDto,
} from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  Inline,
  Stack,
  Text,
  CardHeader,
} from '../../components/ui';

export function RegistrationConfirmation({
  submitted,
  event,
  trainerEmail,
}: {
  submitted: ApiRegistrationDto[];
  event: PublicEventSnapshotDto;
  trainerEmail: string;
}) {
  const { t, s2 } = useI18n();
  return (
    <Card tone="highlight">
      <CardHeader>
        <Text as="h2" size="lg" weight="bold">
          {s2.registration.confirmedTitle}
        </Text>
        <Badge tone="primary">{submitted.length}</Badge>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          <Text size="sm">
            {s2.registration.confirmedEmailHint} <strong>{trainerEmail}</strong>
          </Text>

          {submitted.some((r) => !r.trainerEmailVerified) && (
            <Alert tone="info">{s2.registration.coachVerificationSent} </Alert>
          )}

          <Stack gap={2}>
            {submitted.map((reg) => {
              const tour = event.tournaments.find(
                (x) => x.id === reg.tournamentId,
              );
              return (
                <Card key={reg.id}>
                  <CardBody compact>
                    <Inline justify="between" wrap gap={2}>
                      <Stack gap={1}>
                        <Text weight="bold">{reg.teamName}</Text>
                        <Text size="xs" tone="muted">
                          {tour?.customName} · {reg.clubName}
                        </Text>
                        <Text size="xs" tone="subtle" tabular>
                          {s2.registration.teamResponsibleHeading}:{' '}
                          <strong>{reg.trainerName}</strong> ·{' '}
                          {reg.trainerEmail} · {reg.trainerPhone}
                        </Text>
                      </Stack>
                      <Inline gap={2} align="center">
                        <Badge
                          tone={
                            reg.status === 'WAITLISTED' ? 'warning' : 'primary'
                          }
                        >
                          {s2.regStatus[reg.status]}
                        </Badge>
                        <Link to={`/trainer/registrations/${reg.id}`}>
                          <Button variant="secondary" size="sm">
                            {s2.trainerPortal.magicAccess.manageTeamBtn}
                          </Button>
                        </Link>
                      </Inline>
                    </Inline>
                  </CardBody>
                </Card>
              );
            })}
          </Stack>

          <Inline gap={3} wrap>
            <Link
              to={
                submitted[0]
                  ? `/trainer/registrations/${submitted[0].id}`
                  : '/trainer/registrations'
              }
            >
              <Button variant="primary">
                {s2.registration.openManagePortal}
              </Button>
            </Link>
            <Link to={`/events/${event.id}`}>
              <Button variant="secondary">{t.common.backToEvent}</Button>
            </Link>
          </Inline>
        </Stack>
      </CardBody>
    </Card>
  );
}
