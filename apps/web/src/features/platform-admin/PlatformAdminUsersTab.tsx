import { useCallback, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAnglesLeft, faAnglesRight } from '@fortawesome/free-solid-svg-icons';
import { FIELD_MAX_LENGTH, isValidEmail } from '@pitcheetah/shared/domain/validation';
import { HttpApiError, type PlatformAdminUser } from '../../api/client';
import {
  useAppointPlatformAdmin,
  useCreatePilotInvitation,
  usePlatformAdminUsers,
} from '../../api/queries';
import { failedRead, QueryFailure } from '../query-feedback';
import { useI18n } from '../../i18n/I18nContext';
import { PlatformAdminUserDetails } from './PlatformAdminUserDetails';
import { PlatformAdminUserActions } from './PlatformAdminUserActions';
import { PlatformAdminStatusIcon } from './PlatformAdminStatusIcon';
import {
  Alert,
  Button,
  Card,
  CardBody,
  ConfirmDialog,
  Input,
  Inline,
  Modal,
  Stack,
  Table,
  Text,
  useToast,
} from '../../components/ui';
import type { TableColumn } from '../../components/ui';
import styles from './PlatformAdminTabs.module.css';

export function PlatformAdminUsersTab({ enabled }: { enabled: boolean }) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const [search, setSearch] = useState('');
  const [clubFilter, setClubFilter] = useState('');
  const [tokenStack, setTokenStack] = useState<string[]>(['']);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [appointTarget, setAppointTarget] = useState<PlatformAdminUser | null>(null);
  const [appointError, setAppointError] = useState<string | null>(null);
  const [inviteTarget, setInviteTarget] = useState<PlatformAdminUser | null>(null);
  const [inviteExpiry, setInviteExpiry] = useState('14');
  const [inviteError, setInviteError] = useState<string | null>(null);

  const currentToken = tokenStack[tokenStack.length - 1] ?? '';
  const users = usePlatformAdminUsers(search, enabled, {
    pageToken: currentToken || undefined,
    pageSize: 25,
    club: clubFilter || undefined,
  });
  const appoint = useAppointPlatformAdmin();
  const createInvitation = useCreatePilotInvitation();
  const rows = users.data?.items ?? [];
  const selected = rows.find((user) => user.id === selectedId) ?? null;
  const expiryDays = Number(inviteExpiry);
  const canSendInvite = Boolean(
    inviteTarget && isValidEmail(inviteTarget.email) &&
    Number.isInteger(expiryDays) && expiryDays >= 1 && expiryDays <= 30,
  );
  const formatError = (err: unknown) =>
    err instanceof HttpApiError ? err.message : t.common.actionFailed;
  const handleAppointUser = useCallback((user: PlatformAdminUser) => {
    setAppointError(null);
    setAppointTarget(user);
  }, []);
  const handleInviteUser = useCallback((user: PlatformAdminUser) => {
    setInviteError(null);
    setInviteExpiry('14');
    setInviteTarget(user);
  }, []);

  const columns = useMemo<TableColumn<PlatformAdminUser>[]>(() => [
    {
      key: 'account',
      header: t.platformAdmin.userAccount,
      render: (user) => (
        <div className={styles.accountCell}>
          <div className={styles.accountText}>
            <span className={styles.accountName}>{user.name}</span>
            <span className={styles.accountEmail}>{user.email}</span>
          </div>
          <button
            type="button"
            className={styles.expandRow}
            aria-label={(selected?.id === user.id ? t.platformAdmin.collapseUser : t.platformAdmin.expandUser).replace('{name}', user.name)}
            aria-expanded={selected?.id === user.id}
            aria-controls="platform-admin-user-details"
            onClick={() => setSelectedId((current) => current === user.id ? null : user.id)}
          >
            <FontAwesomeIcon icon={selected?.id === user.id ? faAnglesLeft : faAnglesRight} aria-hidden="true" />
          </button>
        </div>
      ),
    },
    {
      key: 'activity',
      header: t.platformAdmin.activity,
      render: (user) => (
        <span className={styles.accountActivity}>
          <span>{user.organizedTournamentCount} {t.platformAdmin.organizedTournaments}</span>
          <span>{user.registeredTeamCount} {t.platformAdmin.registeredTeams}</span>
        </span>
      ),
    },
    {
      key: 'club',
      header: t.platformAdmin.defaultClub,
      render: (user) => user.defaultClubName ? (
        <span className={styles.clubName} title={user.defaultClubSfvClubNumber ?? undefined}>
          {user.defaultClubName}
        </span>
      ) : <Text size="sm" tone="muted">—</Text>,
    },
    {
      key: 'pilot',
      header: t.platformAdmin.pilot,
      align: 'left',
      render: (user) => <PlatformAdminStatusIcon enabled={user.canCreateEvents} label={t.platformAdmin.pilotAccess} yes={t.common.yes} no={t.common.no} />,
    },
    {
      key: 'admin',
      header: t.platformAdmin.adminShort,
      render: (user) => <PlatformAdminStatusIcon enabled={user.platformAdmin} label={t.roles.platformAdmin} yes={t.common.yes} no={t.common.no} />,
    },
    {
      key: 'verified',
      header: t.platformAdmin.verifiedShort,
      render: (user) => <PlatformAdminStatusIcon enabled={user.emailVerified} label={t.fields.emailAddress} yes={t.common.yes} no={t.common.no} />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (user) => <PlatformAdminUserActions user={user} onAppoint={handleAppointUser} onInvite={handleInviteUser} />,
    },
  ], [handleAppointUser, handleInviteUser, selected?.id, t]);

  return (
    <Stack gap={4}>
      <Inline justify="between" align="end" wrap gap={3}>
        <Inline gap={3} wrap>
          <Input
            label={t.platformAdmin.searchUsers}
            maxLength={FIELD_MAX_LENGTH.clubName}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setTokenStack(['']);
              setSelectedId(null);
            }}
          />
          <Input
            label={t.platformAdmin.filterClub}
            maxLength={FIELD_MAX_LENGTH.clubName}
            value={clubFilter}
            onChange={(event) => {
              setClubFilter(event.target.value);
              setTokenStack(['']);
              setSelectedId(null);
            }}
          />
        </Inline>
        <Inline gap={2}>
          <Button
            variant="secondary"
            size="sm"
            disabled={tokenStack.length <= 1 || users.isFetching}
            onClick={() => {
              setTokenStack((prev) => prev.slice(0, -1));
              setSelectedId(null);
            }}
          >
            {t.platformAdmin.prevPage}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!users.data?.nextPageToken || users.isFetching}
            onClick={() => {
              if (users.data?.nextPageToken) {
                setTokenStack((prev) => [...prev, users.data!.nextPageToken!]);
                setSelectedId(null);
              }
            }}
          >
            {t.platformAdmin.nextPage}
          </Button>
        </Inline>
      </Inline>

      {failedRead(users) ? (
        <QueryFailure query={users} />
      ) : rows.length === 0 ? (
        <Card><CardBody><Text tone="muted">{t.platformAdmin.emptyUsers}</Text></CardBody></Card>
      ) : (
        <div className={`${styles.usersLayout} ${selected ? styles.usersLayoutExpanded : ''}`}>
          <div className={styles.userTableCard}>
            <Card>
              <CardBody>
                <Table
                  columns={columns}
                  rows={rows}
                  rowKey={(user) => user.id}
                  compact
                  isRowHighlighted={(user) => user.id === selected?.id}
                />
              </CardBody>
            </Card>
          </div>
          <div
            id="platform-admin-user-details"
            className={styles.detailSlot}
            aria-hidden={!selected}
          >
            {selected && <PlatformAdminUserDetails user={selected} onClose={() => setSelectedId(null)} />}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(appointTarget)}
        busy={appoint.isPending}
        title={t.platformAdmin.appointConfirmTitle}
        confirm={{ label: t.platformAdmin.assignAdmin, onConfirm: () => {
          if (!appointTarget) return;
          setAppointError(null);
          appoint.mutate(appointTarget.id, {
            onSuccess: () => {
              setAppointTarget(null);
              notifySuccess(t.common.changesSaved);
            },
            onError: (err) => setAppointError(formatError(err)),
          });
        } }}
        cancelLabel={t.actions.cancel}
        error={appointError}
        onClose={() => setAppointTarget(null)}
      >
        <Text size="sm">
          {t.platformAdmin.appointConfirmBody
            .replace('{name}', appointTarget?.name ?? '')
            .replace('{email}', appointTarget?.email ?? '')}
        </Text>
      </ConfirmDialog>

      <Modal
        open={Boolean(inviteTarget)}
        busy={createInvitation.isPending}
        title={t.platformAdmin.inviteToPilot}
        closeLabel={t.actions.cancel}
        onClose={() => setInviteTarget(null)}
        footer={(
          <>
            <Button variant="secondary" disabled={createInvitation.isPending} onClick={() => setInviteTarget(null)}>{t.actions.cancel}</Button>
            <Button
              variant="primary"
              disabled={!canSendInvite}
              loading={createInvitation.isPending}
              onClick={() => {
                if (!inviteTarget || !canSendInvite) return;
                setInviteError(null);
                createInvitation.mutate(
                  { email: inviteTarget.email, expiresInDays: expiryDays },
                  {
                    onSuccess: () => {
                      setInviteTarget(null);
                      notifySuccess(t.platformAdmin.sent);
                    },
                    onError: (err) => setInviteError(formatError(err)),
                  },
                );
              }}
            >{t.platformAdmin.sendInvitation}</Button>
          </>
        )}
      >
        <Stack gap={3}>
          <Text size="sm">{inviteTarget?.email}</Text>
          <Input
            label={t.platformAdmin.expiryDays}
            type="number"
            min="1"
            max="30"
            value={inviteExpiry}
            onChange={(event) => setInviteExpiry(event.target.value)}
            required
          />
          {inviteError && <Alert tone="danger">{inviteError}</Alert>}
        </Stack>
      </Modal>
    </Stack>
  );
}
