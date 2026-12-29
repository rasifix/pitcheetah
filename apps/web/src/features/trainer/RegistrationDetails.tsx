import { Link } from 'react-router-dom';
import { formatChfAmount } from '@pitcheetah/shared/domain/receipt';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import type { TrainerRegistrationEntryDto } from '../../api/types';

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

  if (!receiptAvailable && !receiptPendingEnd) return null;

  return (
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
              <Link to={`/trainer/registrations/${registration.id}/receipt`}>
                <Button variant="primary" size="sm">
                  {t.receipt.openReceiptBtn}
                </Button>
              </Link>
            </Inline>
          </CardBody>
        </Card>
      )}

      {receiptPendingEnd && (
        <Alert tone="info">{t.receipt.availableAfterTournamentNote}</Alert>
      )}
    </Stack>
  );
}
