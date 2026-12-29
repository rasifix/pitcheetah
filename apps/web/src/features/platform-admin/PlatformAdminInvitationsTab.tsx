import { useState } from 'react';
import {
  FIELD_MAX_LENGTH,
  isValidEmail,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError, type PilotInvitation } from '../../api/client';
import {
  useCreatePilotInvitation,
  usePlatformAdminInvitations,
  useRevokePilotInvitation,
} from '../../api/queries';
import { failedRead, QueryFailure } from '../query-feedback';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  ConfirmDialog,
  Inline,
  Input,
  Select,
  Stack,
  Text,
  useToast,
} from '../../components/ui';
import styles from './PlatformAdminTabs.module.css';

export function PlatformAdminInvitationsTab({ enabled }: { enabled: boolean }) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const [email, setEmail] = useState('');
  const [expiry, setExpiry] = useState('14');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [tokenStack, setTokenStack] = useState<string[]>(['']);
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [revokeTarget, setRevokeTarget] = useState<PilotInvitation | null>(
    null,
  );
  const [revokeError, setRevokeError] = useState<string | null>(null);

  const currentToken = tokenStack[tokenStack.length - 1] ?? '';
  const invites = usePlatformAdminInvitations(enabled, {
    status: statusFilter,
    pageToken: currentToken || undefined,
    pageSize: 25,
  });
  const create = useCreatePilotInvitation();
  const revoke = useRevokePilotInvitation();

  const expiryNum = Number(expiry);
  const canSendInvite =
    isValidEmail(email) &&
    Number.isInteger(expiryNum) &&
    expiryNum >= 1 &&
    expiryNum <= 30;
  const formatError = (err: unknown) =>
    err instanceof HttpApiError ? err.message : t.common.actionFailed;

  return (
    <Stack gap={4}>
      {actionError && <Alert tone="danger">{actionError}</Alert>}
      {message && <Alert tone="success">{message}</Alert>}

      <Card>
        <CardBody>
          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault();
              if (!canSendInvite) return;
              setActionError('');
              setMessage('');
              create.mutate(
                { email: email.trim(), expiresInDays: expiryNum },
                {
                  onSuccess: () => {
                    setEmail('');
                    setMessage(t.platformAdmin.sent);
                  },
                  onError: (err) => setActionError(formatError(err)),
                },
              );
            }}
          >
            <Input
              label={t.fields.emailAddress}
              type="email"
              maxLength={FIELD_MAX_LENGTH.email}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <Input
              label={t.platformAdmin.expiryDays}
              type="number"
              min="1"
              max="30"
              value={expiry}
              onChange={(event) => setExpiry(event.target.value)}
              required
            />
            <Button
              variant="primary"
              type="submit"
              loading={create.isPending}
              disabled={!canSendInvite}
            >
              {t.platformAdmin.sendInvitation}
            </Button>
          </form>
        </CardBody>
      </Card>

      <Inline justify="between" align="end" wrap gap={3}>
        <Select
          size="sm"
          label={t.platformAdmin.invitations}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setTokenStack(['']);
          }}
        >
          <option value="ALL">{t.common.allStatuses}</option>
          <option value="PENDING">{t.platformAdmin.invitationStatuses.PENDING}</option>
          <option value="ACCEPTED">{t.platformAdmin.invitationStatuses.ACCEPTED}</option>
          <option value="REVOKED">{t.platformAdmin.invitationStatuses.REVOKED}</option>
          <option value="EXPIRED">{t.platformAdmin.invitationStatuses.EXPIRED}</option>
        </Select>
        <Inline gap={2}>
          <Button
            variant="secondary"
            size="sm"
            disabled={tokenStack.length <= 1 || invites.isFetching}
            onClick={() => setTokenStack((prev) => prev.slice(0, -1))}
          >
            {t.platformAdmin.prevPage}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!invites.data?.nextPageToken || invites.isFetching}
            onClick={() => {
              if (invites.data?.nextPageToken) {
                setTokenStack((prev) => [
                  ...prev,
                  invites.data!.nextPageToken!,
                ]);
              }
            }}
          >
            {t.platformAdmin.nextPage}
          </Button>
        </Inline>
      </Inline>

      {failedRead(invites) ? (
        <QueryFailure query={invites} />
      ) : (
        <Card>
          <CardBody>
            <Stack gap={3}>
              <Text weight="semibold">{t.platformAdmin.invitations}</Text>
              {(invites.data?.items.length ?? 0) === 0 ? (
                <Text tone="muted">{t.platformAdmin.emptyInvitations}</Text>
              ) : (
                invites.data?.items.map((item) => (
                  <div className={styles.row} key={item.id}>
                    <div>
                      <Text weight="semibold">{item.email}</Text>
                      <Text size="sm" tone="muted">
                        {t.platformAdmin.invitedBy}: {item.invitedBy} · {t.platformAdmin.createdAt}:{' '}
                        {new Date(item.createdAt).toLocaleDateString('de-CH')} ·{' '}
                        {t.platformAdmin.expiresAt}:{' '}
                        {new Date(item.expiresAt).toLocaleDateString('de-CH')}
                      </Text>
                    </div>
                    <div className={styles.actions}>
                      <span>
                        {t.platformAdmin.invitationStatuses[item.status]}
                      </span>
                      {item.status === 'PENDING' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          loading={
                            revoke.isPending && revoke.variables === item.id
                          }
                          disabled={revoke.isPending}
                          onClick={() => {
                            setRevokeError(null);
                            setRevokeTarget(item);
                          }}
                        >
                          {t.actions.revoke}
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </Stack>
          </CardBody>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        busy={revoke.isPending}
        title={t.platformAdmin.revokeConfirmTitle}
        confirm={{ label: t.platformAdmin.revokeConfirmBtn, onConfirm: () => {
          if (!revokeTarget) return;
          setRevokeError(null);
          revoke.mutate(revokeTarget.id, {
            onSuccess: () => {
              setRevokeTarget(null);
              notifySuccess(t.common.changesSaved);
            },
            onError: (err) => setRevokeError(formatError(err)),
          });
        } }}
        cancelLabel={t.actions.cancel}
        error={revokeError}
        onClose={() => setRevokeTarget(null)}
      >
        <Text size="sm">
          {t.platformAdmin.revokeConfirmBody.replace('{email}', revokeTarget?.email ?? '')}
        </Text>
      </ConfirmDialog>
    </Stack>
  );
}
