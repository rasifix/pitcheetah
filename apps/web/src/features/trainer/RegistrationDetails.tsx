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
  const { t } = useI18n();
  const { tournament, registration } = activeEntry;
  const receiptAvailable =
    tournament.registrationStatus === 'FINISHED' &&
    registration.status === 'PAID' &&
    (tournament.entryFeeChf ?? 0) > 0;
  const receiptPendingEnd =
    registration.status === 'PAID' &&
    (tournament.entryFeeChf ?? 0) > 0 &&
    tournament.registrationStatus !== 'FINISHED';

  const hasBodyContent = receiptAvailable || receiptPendingEnd;

  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Inline gap={2} align="center" wrap>
            <Text as="h2" size="lg" weight="bold">
              {registration.teamName}
            </Text>
            <Badge tone={regTone(registration.status)}>
              {t.registrationStatuses[registration.status]}
            </Badge>
          </Inline>
          <Text size="xs" tone="muted">
            {t.categories[tournament.sfvCategory]} · {tournament.date} ·{' '}
            {tournament.startTime}
          </Text>
        </Stack>
        {tournament.schedulePublished && (
          <Inline gap={2} wrap>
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
          </Inline>
        )}
      </CardHeader>
      {hasBodyContent && (
        <CardBody>
          <Stack gap={4}>
            {receiptAvailable && (
              <Card tone="highlight" data-testid="trainer-receipt-card">
                <CardBody compact>
                  <Inline justify="between" align="center" wrap gap={3}>
                    <Stack gap={1}>
                      <Text size="sm" weight="bold">
                        {t.receipt.documentTitle} ·{' '}
                        {formatChfAmount(tournament.entryFeeChf ?? 0)}
                      </Text>
                      <Text size="xs" tone="muted">
                        {t.receipt.documentSubtitle}
                      </Text>
                    </Stack>
                    <Link
                      to={`/trainer/registrations/${registration.id}/receipt`}
                    >
                      <Button variant="primary" size="sm">
                        {t.receipt.openReceiptBtn}
                      </Button>
                    </Link>
                  </Inline>
                </CardBody>
              </Card>
            )}

            {receiptPendingEnd && (
              <Alert tone="info">
                {t.receipt.availableAfterTournamentNote}
              </Alert>
            )}
          </Stack>
        </CardBody>
      )}
    </Card>
  );
}
