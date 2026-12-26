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
  const { t } = useI18n();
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
          {t.organizer.coOrganizersHeading}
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
                  {t.actions.remove}
                </Button>
              )}
            </Inline>
          ))}

          {event.pendingOrganizerInvitations.length > 0 && (
            <Stack gap={2}>
              <Text size="xs" tone="subtle" weight="bold">
                {t.organizer.pendingInvitesTitle}
              </Text>
              {event.pendingOrganizerInvitations.map((inv) => (
                <Inline key={inv.id} justify="between" align="center" gap={2}>
                  <Inline gap={2} align="center" wrap>
                    <Text size="sm">{inv.email}</Text>
                    <Badge tone="warning">{t.organizer.invitedStatus}</Badge>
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
                    {t.actions.revoke}
                  </Button>
                </Inline>
              ))}
            </Stack>
          )}

          <Inline gap={2} align="end">
            <Input
              size="sm"
              type="email"
              label={t.organizer.inviteEmailLabel}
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
                        : t.organizer.inviteFailed,
                    ),
                });
              }}
            >
              {t.organizer.inviteBtn}
            </Button>
          </Inline>
        </Stack>
      </CardBody>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        busy={removeOrganizer.isPending}
        title={t.organizer.removeOrganizerConfirmTitle}
        confirmLabel={t.actions.remove}
        cancelLabel={t.actions.cancel}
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
            ? t.organizer.removeSelfConfirmBody
            : t.organizer.removeOrganizerConfirmBody
                .replace('{name}', removeTarget?.name ?? '')
                .replace('{email}', removeTarget?.email ?? '')}
        </Text>
      </ConfirmDialog>
    </Card>
  );
}
