import { useMemo, useState } from 'react';
import {
  useBatchConfirmRegistrations,
  useEventTournamentRegistrations,
} from '../../api/queries';
import type { OrganizerEventDetailDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import { failedRead, QueryFailure } from '../query-feedback';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  Checkbox,
  EmptyState,
  Inline,
  Stack,
  Text,
} from '../../components/ui';

export function RegistrationsTab({ event }: { event: OrganizerEventDetailDto }) {
  const { s2, locale } = useI18n();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const batchConfirm = useBatchConfirmRegistrations(event.id);
  const registrationQueries = useEventTournamentRegistrations(
    event.tournaments.map((tournament) => tournament.id),
  );
  const isLoading = registrationQueries.some((query) => query.isLoading);
  const failedQuery = registrationQueries.find((query) => failedRead(query));
  const entries = useMemo(
    () =>
      event.tournaments
        .flatMap((tournament, index) =>
          (registrationQueries[index]?.data ?? []).map((registration) => ({
            tournament,
            registration,
          })),
        )
        .sort((a, b) => a.registration.createdAt.localeCompare(b.registration.createdAt)),
    [event.tournaments, registrationQueries],
  );
  const pendingIds = entries
    .filter(({ registration }) => registration.status === 'PENDING')
    .map(({ registration }) => registration.id);
  const allPendingSelected =
    pendingIds.length > 0 && pendingIds.every((id) => selectedIds.has(id));

  if (failedQuery) return <QueryFailure query={failedQuery} />;
  if (isLoading) return <Text tone="muted">{s2.organizer.eventRegistrationsLoading}</Text>;

  const toggleRegistration = (registrationId: string, checked: boolean) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (checked) next.add(registrationId);
      else next.delete(registrationId);
      return next;
    });
  };
  const formatCreatedAt = (createdAt: string) =>
    new Date(createdAt).toLocaleString(locale, {
      dateStyle: 'short',
      timeStyle: 'short',
    });

  return (
    <Stack gap={4}>
      <Text size="sm" tone="muted">
        {s2.organizer.eventRegistrationsSubtitle}
      </Text>

      {batchConfirm.data && (
        <Stack gap={2}>
          {batchConfirm.data.updated.length > 0 && (
            <Alert tone="success">
              {s2.organizer.batchConfirmSuccess.replace(
                '{count}',
                String(batchConfirm.data.updated.length),
              )}
            </Alert>
          )}
          {batchConfirm.data.rejected.length > 0 && (
            <Alert tone="warning">
              <Stack gap={2}>
                <Text>
                  {s2.organizer.batchConfirmRejected.replace(
                    '{count}',
                    String(batchConfirm.data.rejected.length),
                  )}
                </Text>
                {batchConfirm.data.rejected.map((item) => (
                  <Text key={item.registrationId} size="sm">
                    {item.message}
                  </Text>
                ))}
              </Stack>
            </Alert>
          )}
        </Stack>
      )}
      {batchConfirm.isError && (
        <Alert tone="danger">{s2.organizer.actionFailed}</Alert>
      )}

      {entries.length === 0 ? (
        <EmptyState title={s2.organizer.eventRegistrationsEmpty} />
      ) : (
        <>
          <Inline justify="between" align="center" wrap gap={3}>
            <Inline gap={2} wrap>
              <Button
                variant="secondary"
                size="sm"
                disabled={pendingIds.length === 0 || batchConfirm.isPending}
                onClick={() =>
                  setSelectedIds(
                    allPendingSelected ? new Set() : new Set(pendingIds),
                  )
                }
              >
                {allPendingSelected
                  ? s2.organizer.clearSelection
                  : s2.organizer.selectAllPending}
              </Button>
              <Badge tone="neutral">
                {s2.organizer.selectedCount.replace(
                  '{count}',
                  String(selectedIds.size),
                )}
              </Badge>
            </Inline>
            <Button
              variant="primary"
              size="sm"
              loading={batchConfirm.isPending}
              disabled={selectedIds.size === 0}
              onClick={() =>
                batchConfirm.mutate([...selectedIds], {
                  onSuccess: () => setSelectedIds(new Set()),
                })
              }
            >
              {batchConfirm.isPending
                ? s2.organizer.confirmingSelected
                : s2.organizer.confirmSelected}
            </Button>
          </Inline>
          {event.tournaments.map((tournament) => {
            const tournamentEntries = entries.filter(
              (entry) => entry.tournament.id === tournament.id,
            );
            if (tournamentEntries.length === 0) return null;
            const pendingCount = tournamentEntries.filter(
              ({ registration }) => registration.status === 'PENDING',
            ).length;
            return (
              <Card key={tournament.id} data-testid={`event-registration-group-${tournament.id}`}>
                <CardBody>
                  <Stack gap={3}>
                    <Inline justify="between" align="center" wrap gap={2}>
                      <Text as="h2" size="lg" weight="bold">
                        {tournament.customName}
                      </Text>
                      <Badge tone={pendingCount ? 'warning' : 'neutral'}>
                        {pendingCount} {s2.regStatus.PENDING}
                      </Badge>
                    </Inline>
                    {tournamentEntries.map(({ registration }) => {
                      const pending = registration.status === 'PENDING';
                      return (
                        <Inline
                          key={registration.id}
                          justify="between"
                          align="center"
                          wrap
                          gap={3}
                        >
                          <Inline gap={3} align="center" wrap>
                            {pending && (
                              <Checkbox
                                label={registration.teamName}
                                aria-label={`${registration.teamName} — ${tournament.customName}`}
                                checked={selectedIds.has(registration.id)}
                                disabled={batchConfirm.isPending}
                                onChange={(e) =>
                                  toggleRegistration(registration.id, e.target.checked)
                                }
                              />
                            )}
                            {!pending && (
                              <Text size="base" weight="bold">
                                {registration.teamName}
                              </Text>
                            )}
                            <Badge tone="neutral">
                              {s2.regStatus[registration.status]}
                            </Badge>
                          </Inline>
                          <Text size="xs" tone="muted" tabular>
                            {registration.trainerName} · {formatCreatedAt(registration.createdAt)}
                          </Text>
                        </Inline>
                      );
                    })}
                  </Stack>
                </CardBody>
              </Card>
            );
          })}
        </>
      )}
    </Stack>
  );
}
