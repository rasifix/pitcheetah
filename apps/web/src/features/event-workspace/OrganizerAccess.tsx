import { useState } from 'react';
import { isValidEmail } from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import {
  useCurrentUser,
  useInviteCoOrganizer,
  useRemoveOrganizer,
  useRevokeOrganizerInvitation,
} from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  Inline,
  Input,
  Stack,
  Text,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';

export function useOrganizerAccess(eventId: string) {
  const inviteCoOrganizer = useInviteCoOrganizer(eventId);
  const revokeInvitation = useRevokeOrganizerInvitation(eventId);
  const removeOrganizer = useRemoveOrganizer(eventId);
  const [inviteEmail, setInviteEmail] = useState('');
  return {
    inviteCoOrganizer,
    revokeInvitation,
    removeOrganizer,
    inviteEmail,
    setInviteEmail,
  };
}

export function OrganizerAccess({
  access,
  event,
  setActionError,
}: {
  access: ReturnType<typeof useOrganizerAccess>;
  event: OrganizerEventDetailDto;
  setActionError: (message: string | null) => void;
}) {
  const { t, s2 } = useI18n();
  const me = useCurrentUser();
  const {
    inviteCoOrganizer,
    revokeInvitation,
    removeOrganizer,
    inviteEmail,
    setInviteEmail,
  } = access;
  const [removeTarget, setRemoveTarget] = useState<{
    userId: string;
    name: string;
    email: string;
  } | null>(null);

  const isRemovingSelf =
    Boolean(removeTarget) && removeTarget?.userId === me.data?.id;

  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {s2.organizer.coOrganizersHeading}
        </Text>
      </CardHeader>
      <CardBody>
        <Stack gap={3}>
          {event.organizers.map((org) => (
            <Inline key={org.userId} justify="between">
              <Stack gap={1}>
                <Text size="sm" weight="medium">
                  {org.name}
                </Text>
                <Text size="xs" tone="muted">
                  {org.email}
                </Text>
              </Stack>
              {event.organizers.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={removeOrganizer.isPending}
                  onClick={() => {
                    removeOrganizer.reset();
                    setRemoveTarget(org);
                  }}
                >
                  {s2.organizer.removeBtn}
                </Button>
              )}
            </Inline>
          ))}

          {event.pendingOrganizerInvitations.length > 0 && (
            <Stack gap={2}>
              <Text size="xs" tone="subtle" weight="bold">
                {s2.organizer.pendingInvitesTitle}
              </Text>
              {event.pendingOrganizerInvitations.map((inv) => (
                <Inline key={inv.id} justify="between" align="center" gap={2}>
                  <Inline gap={2} align="center" wrap>
                    <Text size="sm">{inv.email}</Text>
                    <Badge tone="warning">{s2.organizer.invitedStatus}</Badge>
                  </Inline>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={revokeInvitation.isPending}
                    loading={
                      revokeInvitation.isPending &&
                      revokeInvitation.variables === inv.id
                    }
                    onClick={() => {
                      setActionError(null);
                      revokeInvitation.mutate(inv.id, {
                        onError: () => setActionError(t.common.actionFailed),
                      });
                    }}
                  >
                    {s2.organizer.revokeInvite}
                  </Button>
                </Inline>
              ))}
            </Stack>
          )}

          <Inline gap={2} align="end">
            <Input
              size="sm"
              type="email"
              label={s2.organizer.inviteEmailLabel}
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="co-ok@verein.ch"
            />
            <Button
              variant="secondary"
              size="sm"
              loading={inviteCoOrganizer.isPending}
              disabled={!isValidEmail(inviteEmail)}
              onClick={() => {
                if (!inviteEmail.trim()) return;
                setActionError(null);
                inviteCoOrganizer.mutate(inviteEmail.trim(), {
                  onSuccess: () => setInviteEmail(''),
                  onError: (err) =>
                    setActionError(
                      err instanceof HttpApiError
                        ? err.message
                        : s2.organizer.inviteFailed,
                    ),
                });
              }}
            >
              {s2.organizer.inviteBtn}
            </Button>
          </Inline>
        </Stack>
      </CardBody>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        busy={removeOrganizer.isPending}
        title={s2.organizer.removeOrganizerConfirmTitle}
        confirmLabel={s2.organizer.removeBtn}
        cancelLabel={t.common.cancel}
        error={
          removeOrganizer.error
            ? removeOrganizer.error instanceof HttpApiError
              ? removeOrganizer.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => {
          if (!removeTarget) return;
          setActionError(null);
          removeOrganizer.mutate(removeTarget.userId, {
            onSuccess: () => setRemoveTarget(null),
          });
        }}
      >
        <Text size="sm">
          {isRemovingSelf
            ? s2.organizer.removeSelfConfirmBody
            : s2.organizer.removeOrganizerConfirmBody
                .replace('{name}', removeTarget?.name ?? '')
                .replace('{email}', removeTarget?.email ?? '')}
        </Text>
      </ConfirmDialog>
    </Card>
  );
}
