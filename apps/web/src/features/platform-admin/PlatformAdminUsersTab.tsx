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
  useToast,
} from '../../components/ui';
import styles from './PlatformAdminTabs.module.css';

export function PlatformAdminUsersTab({ enabled }: { enabled: boolean }) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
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
          label={t.platformAdmin.searchUsers}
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
            {t.platformAdmin.prevPage}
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
            {t.platformAdmin.nextPage}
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
                <Text tone="muted">{t.platformAdmin.emptyUsers}</Text>
              ) : (
                users.data?.items.map((user) => (
                  <section className={styles.user} key={user.id}>
                    <div className={styles.userHead}>
                      <div>
                        <Text weight="semibold">{user.name}</Text>
                        <Text size="sm" tone="muted">
                          {user.email} ·{' '}
                          {user.emailVerified ? t.registrationStatuses.CONFIRMED : t.platformAdmin.unverified}
                        </Text>
                      </div>
                      <div className={styles.actions}>
                        {user.platformAdmin ? (
                          <span>{t.roles.platformAdmin}</span>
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
                              {t.platformAdmin.assignAdmin}
                            </Button>
                          )
                        )}
                      </div>
                    </div>
                    <Text size="sm">
                      {t.platformAdmin.pilotAccess}: {user.canCreateEvents ? t.common.yes : t.common.no}
                    </Text>
                    <Text size="sm" weight="semibold">
                      {t.platformAdmin.eventRoles}
                    </Text>
                    {user.eventRoles.length ? (
                      user.eventRoles.map((role) => (
                        <Text size="sm" key={role.eventId}>
                          {role.eventName}:{' '}
                          {role.roles
                            .map((item) =>
                              item === 'ORGANIZER'
                                ? t.roles.organizer
                                : t.roles.trainer,
                            )
                            .join(' · ')}
                          {role.trainerRelationship
                            ? ` (${role.trainerRelationship === 'SUBMITTER' ? t.platformAdmin.trainerAsSubmitter : role.trainerRelationship === 'ASSIGNED_COACH' ? t.platformAdmin.trainerAsCoach : t.platformAdmin.trainerAsBoth})`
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
    </Stack>
  );
}
