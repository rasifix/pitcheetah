import { useState } from 'react';
import type { TeamRegistrationStatus } from '@pitcheetah/shared/domain/types';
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
import type {
  ApiRegistrationDto,
  OrganizerTournamentDto,
} from '../../api/types';
import type { RegistrationMutationActions } from './types';
import {
  CancelledRegistrationBadges,
  CancelledRegistrationDetails,
  RefundToggleAction,
} from './CancelledRegistrationMeta';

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
  flags,
  tournament,
  reg,
  actions,
  onEdit,
}: {
  flags: {
    isFull: boolean;
    hasStarted: boolean;
    isCancelled: boolean;
  };
  tournament: OrganizerTournamentDto;
  reg: ApiRegistrationDto;
  actions: RegistrationMutationActions;
  onEdit: (reg: ApiRegistrationDto) => void;
}) {
  const { isFull, hasStarted, isCancelled } = flags;
  const { t } = useI18n();
  const resendVerification = useRequestEmailVerification();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [resentNotice, setResentNotice] = useState(false);

  const pendingStatus =
    actions.isPending && actions.pendingRegId === reg.id
      ? actions.pendingStatus
      : undefined;

  const setStatus = (status: TeamRegistrationStatus) =>
    actions.onChangeStatus(reg.id, status);

  const canResendCoachVerification =
    !isCancelled &&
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
                {t.registrationStatuses[reg.status]}
              </Badge>
              <CancelledRegistrationBadges reg={reg} />
              {!reg.trainerEmailVerified && (
                <Badge tone="warning">{t.trainerPortal.unverifiedCoach}</Badge>
              )}
              {tournament.playerListRequired && (
                <Badge tone={reg.players.length === 0 ? 'warning' : 'neutral'}>
                  {reg.players.length} {t.trainerPortal.squadCount}
                </Badge>
              )}
              {resentNotice && (
                <Badge tone="success">{t.organizer.coachVerificationResent}</Badge>
              )}
            </Inline>
            <Text size="xs" tone="muted" tabular>
              {reg.clubName} · {reg.trainerName} ({reg.trainerEmail}
              {reg.trainerPhone ? ` · ${reg.trainerPhone}` : ''})
              {reg.registeredByName
                ? ` · ${t.registration.registeredByLabel}: ${reg.registeredByName}`
                : ''}
            </Text>
            <CancelledRegistrationDetails reg={reg} />
          </Stack>

          <Inline gap={2} wrap>
            <RefundToggleAction
              reg={reg}
              busy={actions.isPending && actions.pendingRegId === reg.id}
              onToggle={(nextProcessed) =>
                actions.onToggleRefund(reg.id, nextProcessed)
              }
            />
            {!isCancelled && (
              <Button variant="ghost" size="sm" onClick={() => onEdit(reg)}>
                {t.trainerPortal.editResponsibleBtn}
              </Button>
            )}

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
                      onError: actions.onError,
                    },
                  );
                }}
              >
                {t.organizer.resendCoachVerificationBtn}
              </Button>
            )}

            {reg.status === 'PENDING' && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  loading={pendingStatus === 'CONFIRMED'}
                  disabled={actions.isPending || isFull}
                  onClick={() => setStatus('CONFIRMED')}
                >
                  {t.actions.confirm}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={pendingStatus === 'WAITLISTED'}
                  disabled={actions.isPending}
                  onClick={() => setStatus('WAITLISTED')}
                >
                  {t.registrationStatuses.WAITLISTED}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  loading={pendingStatus === 'CANCELLED'}
                  disabled={actions.isPending}
                  onClick={() => setStatus('CANCELLED')}
                >
                  {t.organizer.cancelBtn}
                </Button>
              </>
            )}

            {reg.status === 'WAITLISTED' && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  loading={pendingStatus === 'CONFIRMED'}
                  disabled={actions.isPending || isFull}
                  onClick={() => setStatus('CONFIRMED')}
                >
                  {t.organizer.promoteBtn}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  loading={pendingStatus === 'CANCELLED'}
                  disabled={actions.isPending}
                  onClick={() => setStatus('CANCELLED')}
                >
                  {t.organizer.cancelBtn}
                </Button>
              </>
            )}

            {reg.status === 'CONFIRMED' && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  loading={pendingStatus === 'PAID'}
                  disabled={actions.isPending}
                  onClick={() => setStatus('PAID')}
                >
                  {t.organizer.markPaidBtn}
                </Button>
                {!hasStarted && (
                  <>
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={pendingStatus === 'WAITLISTED'}
                      disabled={actions.isPending}
                      onClick={() => setStatus('WAITLISTED')}
                    >
                      {t.registrationStatuses.WAITLISTED}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={actions.isPending}
                      onClick={() => {
                        actions.onResetError();
                        setConfirmCancel(true);
                      }}
                    >
                      {t.organizer.cancelBtn}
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
                  disabled={actions.isPending}
                  onClick={() => setStatus('CONFIRMED')}
                >
                  {t.organizer.undoPaidBtn}
                </Button>
                {!hasStarted && (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={actions.isPending}
                    onClick={() => {
                      actions.onResetError();
                      setConfirmCancel(true);
                    }}
                  >
                    {t.organizer.cancelBtn}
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
        title={t.organizer.cancelRegConfirmTitle}
        confirm={{ label: t.organizer.cancelBtn, onConfirm: () => {
          actions.onChangeStatus(reg.id, 'CANCELLED', () =>
            setConfirmCancel(false),
          );
        } }}
        cancelLabel={t.actions.cancel}
        error={actions.error}
        onClose={() => setConfirmCancel(false)}
      >
        <Text size="sm">
          {t.organizer.cancelRegConfirmBody.replace('{team}', reg.teamName)}
        </Text>
      </ConfirmDialog>
    </Card>
  );
}
