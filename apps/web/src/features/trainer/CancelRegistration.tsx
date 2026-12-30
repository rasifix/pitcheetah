import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HttpApiError } from '../../api/client';
import {
  cancellationCharge,
  requiresCancellationPolicyConfirmation,
} from '@pitcheetah/shared/domain/sfv';
import type { TrainerRegistrationEntryDto } from '../../api/types';
import { useCancelRegistration } from '../../api/queries';
import {
  Alert,
  Button,
  Checkbox,
  Modal,
  Stack,
  Text,
} from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';

export function CancelRegistration({
  entry,
  onCancelled,
}: {
  entry: TrainerRegistrationEntryDto;
  onCancelled?: (chargeSummary: string) => void;
}) {
  const { registration, tournament, role } = entry;
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const cancel = useCancelRegistration(registration.id);
  const percent =
    cancel.data?.chargePercent ??
    cancellationCharge(
      registration.status,
      tournament.date,
      tournament.startTime,
      undefined,
      entry.event.registrationClosesAt,
    );
  if (
    role !== 'COACH' ||
    percent === null ||
    cancel.isSuccess ||
    ['LIVE', 'FINISHED', 'CANCELLED'].includes(tournament.registrationStatus)
  ) {
    return null;
  }

  const amount = (((tournament.entryFeeChf ?? 0) * percent) / 100).toLocaleString(
    locale + '-CH',
    { style: 'currency', currency: 'CHF' },
  );
  const charge =
    t.trainerPortal.cancelCharge + ' ' + percent + ' % (' + amount + ')';
  const needsAcceptance = requiresCancellationPolicyConfirmation(
    registration.status,
  );
  const close = () => setOpen(false);
  return (
    <>
      <Button
        variant="danger"
        size="sm"
        onClick={() => {
          cancel.reset();
          setAccepted(false);
          setOpen(true);
        }}
      >
        {t.trainerPortal.cancelRegistration}
      </Button>
      <Modal
        open={open}
        busy={cancel.isPending}
        onClose={close}
        title={t.trainerPortal.cancelRegistrationTitle}
        closeLabel={t.actions.close}
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={cancel.isPending}
              onClick={close}
            >
              {t.actions.cancel}
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={cancel.isPending}
              disabled={needsAcceptance && !accepted}
              onClick={() =>
                cancel.mutate(accepted, {
                  onSuccess: (res) => {
                    const finalPercent = res?.chargePercent ?? percent;
                    const finalAmount = (
                      ((tournament.entryFeeChf ?? 0) * finalPercent) /
                      100
                    ).toLocaleString(locale + '-CH', {
                      style: 'currency',
                      currency: 'CHF',
                    });
                    const finalCharge =
                      t.trainerPortal.cancelCharge +
                      ' ' +
                      finalPercent +
                      ' % (' +
                      finalAmount +
                      ')';
                    close();
                    onCancelled?.(finalCharge);
                  },
                })
              }
            >
              {t.trainerPortal.cancelRegistration}
            </Button>
          </>
        }
      >
        <Stack gap={4}>
          <Text weight="bold">
            {registration.teamName} · {t.categories[tournament.sfvCategory]}
          </Text>
          <Text>{t.trainerPortal.cancelPolicy}</Text>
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
            <Checkbox
              label={t.trainerPortal.cancelAccept}
              checked={accepted}
              disabled={cancel.isPending}
              onChange={(event) => setAccepted(event.target.checked)}
            />
          )}
          {cancel.isError && (
            <Alert tone="danger">
              {cancel.error instanceof HttpApiError
                ? cancel.error.message
                : t.common.actionFailed}
            </Alert>
          )}
        </Stack>
      </Modal>
    </>
  );
}
