import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HttpApiError } from '../../api/client';
import { cancellationCharge, requiresCancellationPolicyConfirmation } from '@pitcheetah/shared/domain/sfv';
import type { TrainerRegistrationEntryDto } from '../../api/types';
import { useCancelRegistration } from '../../api/queries';
import { Alert, Button, Checkbox, Inline, Modal, Stack, Text } from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';

export function CancelRegistration({ entry }: { entry: TrainerRegistrationEntryDto }) {
  const { registration, tournament, role } = entry;
  const { t, s2, locale } = useI18n();
  const labels = s2.trainerPortal;
  const [open, setOpen] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const cancel = useCancelRegistration(registration.id);
  const percent = cancel.data?.chargePercent ?? cancellationCharge(
    registration.status, tournament.date, tournament.startTime,
  );
  if (role !== 'COACH' || percent === null ||
      ['LIVE', 'FINISHED', 'CANCELLED'].includes(tournament.registrationStatus)) return null;

  const amount = ((tournament.entryFeeChf ?? 0) * percent / 100)
    .toLocaleString(locale + '-CH', { style: 'currency', currency: 'CHF' });
  const charge = labels.cancelCharge + ' ' + percent + ' % (' + amount + ')';
  if (cancel.isSuccess) return <Alert tone="success" title={labels.cancelSuccess}>{charge}</Alert>;
  const needsAcceptance = requiresCancellationPolicyConfirmation(registration.status);
  const close = () => setOpen(false);
  return (
    <Inline justify="end">
      <Button variant="danger" size="sm" onClick={() => {
        cancel.reset();
        setAccepted(false);
        setOpen(true);
      }}>{labels.cancelRegistration}</Button>
      <Modal open={open} busy={cancel.isPending} onClose={close}
        title={labels.cancelRegistration} closeLabel={t.common.close}
        footer={
          <Button variant="danger" loading={cancel.isPending}
            disabled={needsAcceptance && !accepted}
            onClick={() => cancel.mutate(accepted, { onSuccess: close })}>
            {labels.cancelRegistration}
          </Button>
        }>
        <Stack gap={4}>
          <Text weight="bold">{registration.teamName} · {tournament.customName}</Text>
          <Text>{labels.cancelPolicy}</Text>
          <Text size="sm">
            <Link
              to={`/events/${entry.event.id}/regulations`}
              target="_blank"
              rel="noreferrer"
            >
              {t.common.viewRegulations} →
            </Link>
          </Text>
          <Text weight="bold">{charge}</Text>
          {needsAcceptance && (
            <Checkbox label={labels.cancelAccept} checked={accepted} disabled={cancel.isPending}
              onChange={event => setAccepted(event.target.checked)} />
          )}
          {cancel.isError && <Alert tone="danger">{cancel.error instanceof HttpApiError ? cancel.error.message : t.common.actionFailed}</Alert>}
        </Stack>
      </Modal>
    </Inline>
  );
}
