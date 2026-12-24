import type { TeamRegistrationStatus } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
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
  const { s2 } = useI18n();
  const pendingStatus = updateReg.isPending && updateReg.variables.registrationId === reg.id
    ? updateReg.variables.patch.status
    : undefined;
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
                <Badge tone="warning">Trainer-E-Mail unbestätigt</Badge>
              )}
              {tournament.playerListRequired && (
                <Badge tone={reg.players.length === 0 ? 'warning' : 'neutral'}>
                  {reg.players.length} {s2.trainerPortal.squadCount}
                </Badge>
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
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onEdit(reg);
              }}
            >
              {s2.trainerPortal.editResponsibleBtn}
            </Button>

            {reg.status === 'PENDING' && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  loading={pendingStatus === 'CONFIRMED'}
                  disabled={updateReg.isPending || isFull}
                  onClick={() =>
                    updateReg.mutate(
                      {
                        registrationId: reg.id,
                        patch: { status: 'CONFIRMED' },
                      },
                      { onError: handleApiError },
                    )
                  }
                >
                  {s2.organizer.confirmBtn}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={pendingStatus === 'WAITLISTED'}
                  disabled={updateReg.isPending}
                  onClick={() =>
                    updateReg.mutate(
                      {
                        registrationId: reg.id,
                        patch: { status: 'WAITLISTED' },
                      },
                      { onError: handleApiError },
                    )
                  }
                >
                  {s2.organizer.waitlistBtn}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  loading={pendingStatus === 'CANCELLED'}
                  disabled={updateReg.isPending}
                  onClick={() =>
                    updateReg.mutate(
                      {
                        registrationId: reg.id,
                        patch: { status: 'CANCELLED' },
                      },
                      { onError: handleApiError },
                    )
                  }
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
                  onClick={() =>
                    updateReg.mutate(
                      {
                        registrationId: reg.id,
                        patch: { status: 'CONFIRMED' },
                      },
                      { onError: handleApiError },
                    )
                  }
                >
                  {s2.organizer.promoteBtn}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  loading={pendingStatus === 'CANCELLED'}
                  disabled={updateReg.isPending}
                  onClick={() =>
                    updateReg.mutate(
                      {
                        registrationId: reg.id,
                        patch: { status: 'CANCELLED' },
                      },
                      { onError: handleApiError },
                    )
                  }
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
                  onClick={() =>
                    updateReg.mutate(
                      {
                        registrationId: reg.id,
                        patch: { status: 'PAID' },
                      },
                      { onError: handleApiError },
                    )
                  }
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
                      onClick={() =>
                        updateReg.mutate(
                          {
                            registrationId: reg.id,
                            patch: { status: 'WAITLISTED' },
                          },
                          { onError: handleApiError },
                        )
                      }
                    >
                      {s2.organizer.waitlistBtn}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      loading={pendingStatus === 'CANCELLED'}
                      disabled={updateReg.isPending}
                      onClick={() =>
                        updateReg.mutate(
                          {
                            registrationId: reg.id,
                            patch: { status: 'CANCELLED' },
                          },
                          { onError: handleApiError },
                        )
                      }
                    >
                      {s2.organizer.cancelBtn}
                    </Button>
                  </>
                )}
              </>
            )}

            {reg.status === 'PAID' && !hasStarted && (
              <Button
                variant="ghost"
                size="sm"
                loading={pendingStatus === 'CANCELLED'}
                disabled={updateReg.isPending}
                onClick={() =>
                  updateReg.mutate(
                    {
                      registrationId: reg.id,
                      patch: { status: 'CANCELLED' },
                    },
                    { onError: handleApiError },
                  )
                }
              >
                {s2.organizer.cancelBtn}
              </Button>
            )}
          </Inline>
        </Inline>
      </CardBody>
    </Card>
  );
}
