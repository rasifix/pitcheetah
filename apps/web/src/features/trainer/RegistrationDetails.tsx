import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import { formatChfAmount } from '@pitcheetah/shared/domain/receipt';
import type { TrainerRegistrationEntryDto } from '../../api/types';
import { regTone } from './regTone';

export function RegistrationDetails({
  activeEntry,
}: {
  activeEntry: TrainerRegistrationEntryDto;
}) {
  const { t, ta, s2 } = useI18n();
  const { tournament, registration } = activeEntry;
  const receiptAvailable =
    tournament.registrationStatus === 'FINISHED' &&
    registration.status === 'PAID' &&
    (tournament.entryFeeChf ?? 0) > 0;
  const receiptPendingEnd =
    registration.status === 'PAID' &&
    (tournament.entryFeeChf ?? 0) > 0 &&
    tournament.registrationStatus !== 'FINISHED';

  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="lg" weight="bold">
            {registration.teamName}
          </Text>
          <Text size="xs" tone="muted">
            {tournament.customName} ({t.categories[tournament.sfvCategory]}) ·{' '}
            {tournament.date} · {tournament.startTime}
          </Text>
        </Stack>
        <Inline gap={2} wrap>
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
                      ? t.directory.viewStandings
                      : t.directory.viewSchedule
                    : t.directory.viewSchedule}
              </Button>
            </Link>
          )}
        </Inline>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          <Inline gap={4} align="center" wrap>
            <Stack gap={1}>
              <Text size="xs" tone="subtle" weight="bold">
                {s2.trainerPortal.statusLabel}
              </Text>
              <Badge tone={regTone(registration.status)}>
                {s2.regStatus[registration.status]}
              </Badge>
            </Stack>
          </Inline>

          {receiptAvailable && (
            <Card tone="highlight" data-testid="trainer-receipt-card">
              <CardBody compact>
                <Inline justify="between" align="center" wrap gap={3}>
                  <Stack gap={1}>
                    <Text size="sm" weight="bold">
                      {ta.receipt.documentTitle} ·{' '}
                      {formatChfAmount(tournament.entryFeeChf ?? 0)}
                    </Text>
                    <Text size="xs" tone="muted">
                      {ta.receipt.documentSubtitle}
                    </Text>
                  </Stack>
                  <Link
                    to={`/trainer/registrations/${registration.id}/receipt`}
                  >
                    <Button variant="primary" size="sm">
                      {ta.receipt.openReceiptBtn}
                    </Button>
                  </Link>
                </Inline>
              </CardBody>
            </Card>
          )}

          {receiptPendingEnd && (
            <Alert tone="info">{ta.receipt.availableAfterTournamentNote}</Alert>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
