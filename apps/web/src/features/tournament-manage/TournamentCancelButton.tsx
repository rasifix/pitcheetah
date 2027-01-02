import { useState } from 'react';
import { canCancelTournament } from '@pitcheetah/shared/domain/sfv';
import { HttpApiError } from '../../api/client';
import { useCancelTournament } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { formatTournamentLabel } from '../../components/domain/formatHelpers';
import { CancellationConfirmDialog } from '../../components/domain/CancellationConfirmDialog';
import { Button, useToast } from '../../components/ui';
import type {
  ApiRegistrationDto,
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../api/types';

export function TournamentCancelButton({
  event,
  tournament,
  registrations,
}: {
  event: OrganizerEventDetailDto;
  tournament: OrganizerTournamentDto;
  registrations: ApiRegistrationDto[];
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const cancelTournament = useCancelTournament(event.id);
  const [open, setOpen] = useState(false);

  if (!canCancelTournament(event, tournament)) return null;

  const activeRegsCount = registrations.filter(
    (r) => r.status !== 'CANCELLED' && r.status !== 'NO_SHOW',
  ).length;
  const paidRegsCount = registrations.filter((r) => r.status === 'PAID').length;

  return (
    <>
      <Button
        variant="danger"
        size="sm"
        onClick={() => {
          cancelTournament.reset();
          setOpen(true);
        }}
      >
        {t.organizer.cancelTournamentBtn}
      </Button>

      <CancellationConfirmDialog
        open={open}
        copy={{
          title: t.organizer.cancelTournamentConfirmTitle,
          body: t.organizer.cancelTournamentConfirmBody
            .replace('{name}', formatTournamentLabel(tournament, t))
            .replace('{registrations}', String(activeRegsCount)),
          confirmLabel: t.organizer.cancelTournamentBtn,
          cancelLabel: t.actions.cancel,
          reasonLabel: t.organizer.cancellationReasonLabel,
          reasonPlaceholder: t.organizer.cancellationReasonPlaceholder,
          warningText:
            tournament.registrationStatus === 'LIVE'
              ? t.organizer.cancelTournamentLiveWarning
              : undefined,
          refundsNote:
            paidRegsCount > 0
              ? t.organizer.cancelTournamentRefundsNote.replace(
                  '{count}',
                  String(paidRegsCount),
                )
              : undefined,
        }}
        state={{
          busy: cancelTournament.isPending,
          error: cancelTournament.error
            ? cancelTournament.error instanceof HttpApiError
              ? cancelTournament.error.message
              : t.common.actionFailed
            : null,
        }}
        onConfirm={(reason) => {
          cancelTournament.mutate(
            { tournamentId: tournament.id, reason },
            {
              onSuccess: (res) => {
                setOpen(false);
                notifySuccess(
                  t.organizer.cancelTournamentSuccess.replace(
                    '{notified}',
                    String(res.notifiedRecipientsCount),
                  ),
                );
              },
            },
          );
        }}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
