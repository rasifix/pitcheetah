import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  DateColumn,
  EmptyState,
  Inline,
  Stack,
  Tabs,
  Text,
} from '../../components/ui';
import type { TrainerRegistrationEntryDto } from '../../api/types';
import { regTone } from './regTone';

export function TrainerRegistrations({
  registrations,
}: {
  registrations: TrainerRegistrationEntryDto[];
}) {
  const { locale, t } = useI18n();
  const [filter, setFilter] = useState<'active' | 'cancelled'>('active');

  const activeRegistrations = useMemo(
    () =>
      registrations.filter(
        (entry) => entry.registration.status !== 'CANCELLED',
      ),
    [registrations],
  );
  const cancelledRegistrations = useMemo(
    () =>
      registrations.filter(
        (entry) => entry.registration.status === 'CANCELLED',
      ),
    [registrations],
  );

  const { liveRegistrations, upcomingRegistrations, pastRegistrations } =
    useMemo(() => {
      const sortAsc = (
        a: TrainerRegistrationEntryDto,
        b: TrainerRegistrationEntryDto,
      ) =>
        `${a.tournament.date || a.event.startDate}-${a.tournament.startTime || '99:99'}`.localeCompare(
          `${b.tournament.date || b.event.startDate}-${b.tournament.startTime || '99:99'}`,
        );

      const live = activeRegistrations
        .filter((r) => r.tournament.registrationStatus === 'LIVE')
        .sort(sortAsc);
      const upcoming = activeRegistrations
        .filter(
          (r) =>
            r.tournament.registrationStatus !== 'LIVE' &&
            r.tournament.registrationStatus !== 'FINISHED',
        )
        .sort(sortAsc);
      const past = activeRegistrations
        .filter((r) => r.tournament.registrationStatus === 'FINISHED')
        .sort((a, b) => sortAsc(b, a));

      return {
        liveRegistrations: live,
        upcomingRegistrations: upcoming,
        pastRegistrations: past,
      };
    }, [activeRegistrations]);

  const renderRegCard = (
    entry: TrainerRegistrationEntryDto,
    kind: 'live' | 'upcoming' | 'past' | 'cancelled',
  ) => {
    const { event, tournament, registration } = entry;
    const cardTone =
      kind === 'live'
        ? 'live'
        : kind === 'past' || kind === 'cancelled'
          ? 'subtle'
          : 'default';
    const dateTone =
      kind === 'live'
        ? 'live'
        : registration.status === 'CANCELLED'
          ? 'danger'
          : kind === 'past'
            ? 'muted'
            : 'default';
    const receiptReady =
      tournament.registrationStatus === 'FINISHED' &&
      registration.status === 'PAID' &&
      (tournament.entryFeeChf ?? 0) > 0;

    return (
      <Card
        key={registration.id}
        tone={cardTone}
        data-testid={`trainer-reg-card-${tournament.id}`}
      >
        <CardBody>
          <Inline justify="between" wrap gap={3} align="center">
            <Inline gap={3} align="center" wrap>
              <DateColumn
                date={tournament.date || event.startDate}
                locale={locale}
                tone={dateTone}
              />
              <Stack gap={1}>
                <Inline gap={2} wrap>
                  <Text size="base" weight="bold">
                    {registration.teamName}
                  </Text>
                  <Badge tone="category">
                    {t.categories[tournament.sfvCategory]}
                  </Badge>
                  {kind === 'live' && (
                    <Badge tone="live">{t.common.live}</Badge>
                  )}
                  <Badge tone={regTone(registration.status)}>
                    {t.registrationStatuses[registration.status]}
                  </Badge>
                </Inline>
                <Text size="xs" tone="muted" tabular>
                  {event.name} · {tournament.customName}
                  {tournament.startTime ? ` · ${tournament.startTime}` : ''}
                  {tournament.playerListRequired &&
                  kind !== 'past' &&
                  kind !== 'cancelled'
                    ? ` · ${registration.players.length}/${tournament.maxSquadSize} ${t.trainerPortal.squadCount}`
                    : ''}
                </Text>
              </Stack>
            </Inline>

            <Inline gap={2} wrap>
              {kind === 'live' && tournament.schedulePublished && (
                <Link to={`/tournaments/${tournament.id}`}>
                  <Button variant="primary" size="sm">
                    {t.common.viewLive} →
                  </Button>
                </Link>
              )}
              {kind === 'past' && tournament.schedulePublished && (
                <Link to={`/tournaments/${tournament.id}`}>
                  <Button variant="secondary" size="sm">
                    {tournament.showScoresPublicly
                      ? t.fields.standings
                      : t.fields.schedule}
                  </Button>
                </Link>
              )}
              {receiptReady && (
                <Link to={`/trainer/registrations/${registration.id}/receipt`}>
                  <Button variant="secondary" size="sm">
                    {t.receipt.openReceiptBtn}
                  </Button>
                </Link>
              )}
              <Link to={`/trainer/registrations/${registration.id}`}>
                <Button
                  variant={kind === 'upcoming' ? 'primary' : 'ghost'}
                  size="sm"
                >
                  {t.actions.manageTeam}
                </Button>
              </Link>
            </Inline>
          </Inline>
        </CardBody>
      </Card>
    );
  };

  return (
    <Stack gap={5}>
      {cancelledRegistrations.length > 0 && (
        <Tabs
          activeId={filter}
          onChange={setFilter}
          items={[
            {
              id: 'active',
              label: t.common.active,
              count: activeRegistrations.length,
            },
            {
              id: 'cancelled',
              label: t.registrationStatuses.CANCELLED,
              count: cancelledRegistrations.length,
            },
          ]}
        />
      )}

      {filter === 'cancelled' ? (
        cancelledRegistrations.length === 0 ? (
          <EmptyState title={t.trainerWorkspace.noCancelledRegistrations} />
        ) : (
          <Stack gap={3} data-testid="trainer-regs-cancelled-section">
            {cancelledRegistrations.map((entry) =>
              renderRegCard(entry, 'cancelled'),
            )}
          </Stack>
        )
      ) : activeRegistrations.length === 0 ? (
        <EmptyState
          title={t.trainerWorkspace.noRegistrationsTitle}
          description={t.trainerWorkspace.noRegistrationsDesc}
          action={
            <Link to="/">
              <Button variant="primary">{t.trainerWorkspace.browseMatchingBtn}</Button>
            </Link>
          }
        />
      ) : (
        <Stack gap={6}>
          {liveRegistrations.length > 0 && (
            <section data-testid="trainer-regs-live-section">
              <Stack gap={3}>
                <Inline justify="between" align="center">
                  <Inline gap={2} align="center">
                    <Badge tone="live">{t.common.live}</Badge>
                    <Text as="h2" size="lg" weight="bold">
                      {t.directory.liveNowHeading}
                    </Text>
                  </Inline>
                  <Badge tone="live">{liveRegistrations.length}</Badge>
                </Inline>
                {liveRegistrations.map((entry) => renderRegCard(entry, 'live'))}
              </Stack>
            </section>
          )}

          {upcomingRegistrations.length > 0 && (
            <section data-testid="trainer-regs-upcoming-section">
              <Stack gap={3}>
                <Inline justify="between" align="center">
                  <Text as="h2" size="lg" weight="bold">
                    {t.directory.allTournamentsHeading}
                  </Text>
                  <Badge tone="neutral">{upcomingRegistrations.length}</Badge>
                </Inline>
                {upcomingRegistrations.map((entry) =>
                  renderRegCard(entry, 'upcoming'),
                )}
              </Stack>
            </section>
          )}

          {pastRegistrations.length > 0 && (
            <section data-testid="trainer-regs-past-section">
              <Stack gap={3}>
                <Inline justify="between" align="center">
                  <Text as="h2" size="lg" weight="bold" tone="muted">
                    {t.directory.pastTournamentsHeading}
                  </Text>
                  <Badge tone="neutral">{pastRegistrations.length}</Badge>
                </Inline>
                {pastRegistrations.map((entry) => renderRegCard(entry, 'past'))}
              </Stack>
            </section>
          )}
        </Stack>
      )}
    </Stack>
  );
}
