import { useState } from 'react';
import type { TeamRegistrationStatus } from '@pitcheetah/shared/domain/types';
import { HttpApiError } from '../../api/client';
import { useRequestEmailVerification } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  ConfirmDialog,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import type { BadgeTone } from '../../components/ui';
import type { Management } from './useTournamentManagement';
import type { ApiRegistrationDto } from '../../api/types';

function regTone(status: TeamRegistrationStatus): BadgeTone {
  switch (status) {
    case 'PAID':
      return 'success';
    case 'CONFIRMED':
      return 'primary';
    case 'PENDING':
      return 'neutral';
    case 'WAITLISTED':
      return 'warning';
    case 'CANCELLED':
    case 'NO_SHOW':
      return 'danger';
  }
}

export function RegistrationCard({
  isFull,
  updateReg,
  handleApiError,
  tournament,
  hasStarted,
  reg,
  onEdit,
}: Pick<
  Management,
  'isFull' | 'updateReg' | 'handleApiError' | 'tournament' | 'hasStarted'
> & { reg: ApiRegistrationDto; onEdit: (reg: ApiRegistrationDto) => void }) {
  const { t, s2 } = useI18n();
  const resendVerification = useRequestEmailVerification();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [resentNotice, setResentNotice] = useState(false);

  const pendingStatus =
    updateReg.isPending && updateReg.variables.registrationId === reg.id
      ? updateReg.variables.patch.status
      : undefined;

  const setStatus = (status: TeamRegistrationStatus) =>
    updateReg.mutate(
      { registrationId: reg.id, patch: { status } },
      { onError: handleApiError },
    );

  const canResendCoachVerification =
    !reg.trainerEmailVerified &&
    reg.status !== 'CANCELLED' &&
    reg.status !== 'NO_SHOW';

  return (
    <Card key={reg.id}>
      <CardBody compact>
        <Inline justify="between" wrap gap={4}>
          <Stack gap={1}>
            <Inline gap={2} wrap>
              <Text as="span" size="base" weight="bold">
                {reg.teamName}
              </Text>
              <Badge tone={regTone(reg.status)}>
                {s2.regStatus[reg.status]}
              </Badge>
              {!reg.trainerEmailVerified && (
                <Badge tone="warning">{s2.trainerPortal.unverifiedCoach}</Badge>
              )}
              {tournament.playerListRequired && (
                <Badge tone={reg.players.length === 0 ? 'warning' : 'neutral'}>
                  {reg.players.length} {s2.trainerPortal.squadCount}
                </Badge>
              )}
              {resentNotice && (
                <Badge tone="success">{s2.organizer.coachVerificationResent}</Badge>
              )}
            </Inline>
            <Text size="xs" tone="muted" tabular>
              {reg.clubName} · {reg.trainerName} ({reg.trainerEmail}
              {reg.trainerPhone ? ` · ${reg.trainerPhone}` : ''})
              {reg.registeredByName
                ? ` · ${s2.registration.registeredByLabel}: ${reg.registeredByName}`
                : ''}
            </Text>
          </Stack>

          <Inline gap={2} wrap>
            <Button variant="ghost" size="sm" onClick={() => onEdit(reg)}>
              {s2.trainerPortal.editResponsibleBtn}
            </Button>

            {canResendCoachVerification && (
              <Button
                variant="ghost"
                size="sm"
                loading={resendVerification.isPending}
                disabled={resendVerification.isPending}
                onClick={() => {
                  setResentNotice(false);
                  resendVerification.mutate(
                    { purpose: 'TEAM_COACH', targetId: reg.id },
                    {
                      onSuccess: () => setResentNotice(true),
                      onError: handleApiError,
                    },
                  );
                }}
              >
                {s2.organizer.resendCoachVerificationBtn}
              </Button>
            )}

            {reg.status === 'PENDING' && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  loading={pendingStatus === 'CONFIRMED'}
                  disabled={updateReg.isPending || isFull}
                  onClick={() => setStatus('CONFIRMED')}
                >
                  {s2.organizer.confirmBtn}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={pendingStatus === 'WAITLISTED'}
                  disabled={updateReg.isPending}
                  onClick={() => setStatus('WAITLISTED')}
                >
                  {s2.organizer.waitlistBtn}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  loading={pendingStatus === 'CANCELLED'}
                  disabled={updateReg.isPending}
                  onClick={() => setStatus('CANCELLED')}
                >
                  {s2.organizer.cancelBtn}
                </Button>
              </>
            )}

            {reg.status === 'WAITLISTED' && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  loading={pendingStatus === 'CONFIRMED'}
                  disabled={updateReg.isPending || isFull}
                  onClick={() => setStatus('CONFIRMED')}
                >
                  {s2.organizer.promoteBtn}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  loading={pendingStatus === 'CANCELLED'}
                  disabled={updateReg.isPending}
                  onClick={() => setStatus('CANCELLED')}
                >
                  {s2.organizer.cancelBtn}
                </Button>
              </>
            )}

            {reg.status === 'CONFIRMED' && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  loading={pendingStatus === 'PAID'}
                  disabled={updateReg.isPending}
                  onClick={() => setStatus('PAID')}
                >
                  {s2.organizer.markPaidBtn}
                </Button>
                {!hasStarted && (
                  <>
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={pendingStatus === 'WAITLISTED'}
                      disabled={updateReg.isPending}
                      onClick={() => setStatus('WAITLISTED')}
                    >
                      {s2.organizer.waitlistBtn}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={updateReg.isPending}
                      onClick={() => {
                        updateReg.reset();
                        setConfirmCancel(true);
                      }}
                    >
                      {s2.organizer.cancelBtn}
                    </Button>
                  </>
                )}
              </>
            )}

            {reg.status === 'PAID' && (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={pendingStatus === 'CONFIRMED'}
                  disabled={updateReg.isPending}
                  onClick={() => setStatus('CONFIRMED')}
                >
                  {s2.organizer.undoPaidBtn}
                </Button>
                {!hasStarted && (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={updateReg.isPending}
                    onClick={() => {
                      updateReg.reset();
                      setConfirmCancel(true);
                    }}
                  >
                    {s2.organizer.cancelBtn}
                  </Button>
                )}
              </>
            )}
          </Inline>
        </Inline>
      </CardBody>

      <ConfirmDialog
        open={confirmCancel}
        busy={pendingStatus === 'CANCELLED'}
        title={s2.organizer.cancelRegConfirmTitle}
        confirmLabel={s2.organizer.cancelBtn}
        cancelLabel={t.common.cancel}
        error={
          updateReg.error
            ? updateReg.error instanceof HttpApiError
              ? updateReg.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setConfirmCancel(false)}
        onConfirm={() => {
          updateReg.mutate(
            { registrationId: reg.id, patch: { status: 'CANCELLED' } },
            {
              onSuccess: () => setConfirmCancel(false),
              onError: handleApiError,
            },
          );
        }}
      >
        <Text size="sm">
          {s2.organizer.cancelRegConfirmBody.replace('{team}', reg.teamName)}
        </Text>
      </ConfirmDialog>
    </Card>
  );
}
