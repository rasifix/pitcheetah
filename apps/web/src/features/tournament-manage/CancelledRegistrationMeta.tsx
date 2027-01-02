import { useI18n } from '../../i18n/I18nContext';
import { Badge, Button, Inline, Text } from '../../components/ui';
import type { ApiRegistrationDto } from '../../api/types';

export function CancelledRegistrationBadges({ reg }: { reg: ApiRegistrationDto }) {
  const { t } = useI18n();
  if (reg.status !== 'CANCELLED') return null;

  return (
    <>
      {reg.cancelledBy && (
        <Badge tone="neutral">
          {t.organizer.cancelledByLabels[reg.cancelledBy]}
        </Badge>
      )}
      {reg.refundRequired && (
        <Badge tone={reg.refundProcessed ? 'success' : 'warning'}>
          {reg.refundProcessed
            ? t.organizer.refundProcessedBadge
            : t.organizer.refundOpenBadge}
        </Badge>
      )}
    </>
  );
}

export function CancelledRegistrationDetails({ reg }: { reg: ApiRegistrationDto }) {
  const { t } = useI18n();
  if (reg.status !== 'CANCELLED') return null;

  const parts: string[] = [];
  if (reg.cancelledAt) {
    parts.push(
      new Date(reg.cancelledAt).toLocaleString('de-CH', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    );
  }
  if (
    reg.cancelledBy === 'TRAINER' &&
    reg.cancellationChargePercent !== undefined
  ) {
    const fee =
      reg.cancellationFeeChf !== undefined
        ? ` (CHF ${reg.cancellationFeeChf.toFixed(2)})`
        : '';
    parts.push(`${t.trainerPortal.cancelCharge}: ${reg.cancellationChargePercent}%${fee}`);
  }
  if (reg.cancellationReason) {
    parts.push(`${t.organizer.cancellationReasonPrefix}: ${reg.cancellationReason}`);
  }

  if (parts.length === 0) return null;
  return (
    <Text size="xs" tone="subtle">
      {parts.join(' · ')}
    </Text>
  );
}

export function RefundToggleAction({
  reg,
  busy,
  onToggle,
}: {
  reg: ApiRegistrationDto;
  busy: boolean;
  onToggle: (nextProcessed: boolean) => void;
}) {
  const { t } = useI18n();
  if (reg.status !== 'CANCELLED' || !reg.refundRequired) return null;

  return (
    <Inline gap={2} wrap>
      <Button
        variant={reg.refundProcessed ? 'ghost' : 'primary'}
        size="sm"
        loading={busy}
        disabled={busy}
        onClick={() => onToggle(!reg.refundProcessed)}
      >
        {reg.refundProcessed
          ? t.organizer.reopenRefundBtn
          : t.organizer.markRefundDoneBtn}
      </Button>
    </Inline>
  );
}
