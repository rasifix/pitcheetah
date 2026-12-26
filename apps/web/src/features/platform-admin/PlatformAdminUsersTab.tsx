import { useState } from 'react';
import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import { HttpApiError, type PlatformAdminUser } from '../../api/client';
import {
  useAppointPlatformAdmin,
  usePlatformAdminUsers,
} from '../../api/queries';
import { failedRead, QueryFailure } from '../query-feedback';
import { useI18n } from '../../i18n/I18nContext';
import {
  Button,
  Card,
  CardBody,
  ConfirmDialog,
  Inline,
  Input,
  Stack,
  Text,
} from '../../components/ui';
import styles from './PlatformAdminTabs.module.css';

export function PlatformAdminUsersTab({ enabled }: { enabled: boolean }) {
  const { t, s2 } = useI18n();
  const a = s2.platformAdmin;
  const [search, setSearch] = useState('');
  const [tokenStack, setTokenStack] = useState<string[]>(['']);
  const [appointTarget, setAppointTarget] =
    useState<PlatformAdminUser | null>(null);
  const [appointError, setAppointError] = useState<string | null>(null);

  const currentToken = tokenStack[tokenStack.length - 1] ?? '';
  const users = usePlatformAdminUsers(search, enabled, {
    pageToken: currentToken || undefined,
    pageSize: 25,
  });
  const appoint = useAppointPlatformAdmin();

  const formatError = (err: unknown) =>
    err instanceof HttpApiError ? err.message : t.common.actionFailed;

  return (
    <Stack gap={4}>
      <Inline justify="between" align="end" wrap gap={3}>
        <Input
          label={a.searchUsers}
          maxLength={FIELD_MAX_LENGTH.clubName}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setTokenStack(['']);
          }}
        />
        <Inline gap={2}>
          <Button
            variant="secondary"
            size="sm"
            disabled={tokenStack.length <= 1 || users.isFetching}
            onClick={() => setTokenStack((prev) => prev.slice(0, -1))}
          >
            {a.prevPage}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!users.data?.nextPageToken || users.isFetching}
            onClick={() => {
              if (users.data?.nextPageToken) {
                setTokenStack((prev) => [...prev, users.data!.nextPageToken!]);
              }
            }}
          >
            {a.nextPage}
          </Button>
        </Inline>
      </Inline>

      {failedRead(users) ? (
        <QueryFailure query={users} />
      ) : (
        <Card>
          <CardBody>
            <Stack gap={3}>
              {(users.data?.items.length ?? 0) === 0 ? (
                <Text tone="muted">{a.emptyUsers}</Text>
              ) : (
                users.data?.items.map((user) => (
                  <section className={styles.user} key={user.id}>
                    <div className={styles.userHead}>
                      <div>
                        <Text weight="semibold">{user.name}</Text>
                        <Text size="sm" tone="muted">
                          {user.email} ·{' '}
                          {user.emailVerified ? a.verified : a.unverified}
                        </Text>
                      </div>
                      <div className={styles.actions}>
                        {user.platformAdmin ? (
                          <span>{a.platformAdminRole}</span>
                        ) : (
                          user.emailVerified && (
                            <Button
                              variant="secondary"
                              size="sm"
                              loading={
                                appoint.isPending &&
                                appoint.variables === user.id
                              }
                              disabled={appoint.isPending}
                              onClick={() => {
                                setAppointError(null);
                                setAppointTarget(user);
                              }}
                            >
                              {a.assignAdmin}
                            </Button>
                          )
                        )}
                      </div>
                    </div>
                    <Text size="sm">
                      {a.pilotAccess}: {user.canCreateEvents ? a.yes : a.no}
                    </Text>
                    <Text size="sm" weight="semibold">
                      {a.eventRoles}
                    </Text>
                    {user.eventRoles.length ? (
                      user.eventRoles.map((role) => (
                        <Text size="sm" key={role.eventId}>
                          {role.eventName}:{' '}
                          {role.roles
                            .map((item) =>
                              item === 'ORGANIZER'
                                ? a.organizerRole
                                : a.trainerRole,
                            )
                            .join(' · ')}
                          {role.trainerRelationship
                            ? ` (${role.trainerRelationship === 'SUBMITTER' ? a.trainerAsSubmitter : role.trainerRelationship === 'ASSIGNED_COACH' ? a.trainerAsCoach : a.trainerAsBoth})`
                            : ''}
                        </Text>
                      ))
                    ) : (
                      <Text size="sm" tone="muted">
                        —
                      </Text>
                    )}
                  </section>
                ))
              )}
            </Stack>
          </CardBody>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(appointTarget)}
        busy={appoint.isPending}
        title={a.appointConfirmTitle}
        confirmLabel={a.appointConfirmBtn}
        cancelLabel={t.common.cancel}
        error={appointError}
        onClose={() => setAppointTarget(null)}
        onConfirm={() => {
          if (!appointTarget) return;
          setAppointError(null);
          appoint.mutate(appointTarget.id, {
            onSuccess: () => setAppointTarget(null),
            onError: (err) => setAppointError(formatError(err)),
          });
        }}
      >
        <Text size="sm">
          {a.appointConfirmBody
            .replace('{name}', appointTarget?.name ?? '')
            .replace('{email}', appointTarget?.email ?? '')}
        </Text>
      </ConfirmDialog>
    </Stack>
  );
}
