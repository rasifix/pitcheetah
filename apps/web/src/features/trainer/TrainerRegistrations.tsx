import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  Checkbox,
  DateColumn,
  EmptyState,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import type { TrainerRegistrationEntryDto } from '../../api/types';
import { groupTrainerRegistrations } from './groupTrainerRegistrations';
import { regTone } from './regTone';

export function TrainerRegistrations({
  registrations,
}: {
  registrations: TrainerRegistrationEntryDto[];
}) {
  const { locale, t } = useI18n();
  const [showCancelled, setShowCancelled] = useState(false);

  const {
    activeRegistrations,
    cancelledRegistrations,
    liveRegistrations,
    upcomingRegistrations,
    pastRegistrations,
  } = useMemo(() => groupTrainerRegistrations(registrations), [registrations]);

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
                  {registration.status === 'CANCELLED' &&
                    registration.refundRequired && (
                      <Badge
                        tone={
                          registration.refundProcessed ? 'success' : 'warning'
                        }
                      >
                        {registration.refundProcessed
                          ? t.trainerPortal.refundProcessedBadge
                          : t.trainerPortal.refundOpenBadge}
                      </Badge>
                    )}
                </Inline>
                <Text size="xs" tone="muted" tabular>
                  {event.name}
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

  const hasVisibleCancelled =
    showCancelled && cancelledRegistrations.length > 0;
  const firstSection =
    liveRegistrations.length > 0
      ? 'live'
      : upcomingRegistrations.length > 0
        ? 'upcoming'
        : pastRegistrations.length > 0
          ? 'past'
          : hasVisibleCancelled
            ? 'cancelled'
            : null;

  const cancelledToggle =
    cancelledRegistrations.length > 0 ? (
      <Checkbox
        label={t.trainerWorkspace.showCancelledRegistrations.replace(
          '{count}',
          String(cancelledRegistrations.length),
        )}
        checked={showCancelled}
        onChange={(e) => setShowCancelled(e.target.checked)}
      />
    ) : null;

  return (
    <Stack gap={5}>
      {activeRegistrations.length === 0 && !hasVisibleCancelled ? (
        <>
          {cancelledToggle && <Inline justify="end">{cancelledToggle}</Inline>}
          <EmptyState
            title={t.trainerWorkspace.noRegistrationsTitle}
            description={t.trainerWorkspace.noRegistrationsDesc}
            action={
              <Link to="/">
                <Button variant="primary">
                  {t.trainerWorkspace.browseMatchingBtn}
                </Button>
              </Link>
            }
          />
        </>
      ) : (
        <Stack gap={6}>
          {liveRegistrations.length > 0 && (
            <section data-testid="trainer-regs-live-section">
              <Stack gap={3}>
                <Inline justify="between" align="center" wrap gap={2}>
                  <Inline gap={2} align="center">
                    <Badge tone="live">{t.common.live}</Badge>
                    <Text as="h2" size="lg" weight="bold">
                      {t.directory.liveNowHeading}
                    </Text>
                    <Badge tone="live">{liveRegistrations.length}</Badge>
                  </Inline>
                  {firstSection === 'live' && cancelledToggle}
                </Inline>
                {liveRegistrations.map((entry) => renderRegCard(entry, 'live'))}
              </Stack>
            </section>
          )}

          {upcomingRegistrations.length > 0 && (
            <section data-testid="trainer-regs-upcoming-section">
              <Stack gap={3}>
                <Inline justify="between" align="center" wrap gap={2}>
                  <Inline gap={2} align="center">
                    <Text as="h2" size="lg" weight="bold">
                      {t.directory.allTournamentsHeading}
                    </Text>
                    <Badge tone="neutral">{upcomingRegistrations.length}</Badge>
                  </Inline>
                  {firstSection === 'upcoming' && cancelledToggle}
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
                <Inline justify="between" align="center" wrap gap={2}>
                  <Inline gap={2} align="center">
                    <Text as="h2" size="lg" weight="bold" tone="muted">
                      {t.directory.pastTournamentsHeading}
                    </Text>
                    <Badge tone="neutral">{pastRegistrations.length}</Badge>
                  </Inline>
                  {firstSection === 'past' && cancelledToggle}
                </Inline>
                {pastRegistrations.map((entry) => renderRegCard(entry, 'past'))}
              </Stack>
            </section>
          )}

          {hasVisibleCancelled && (
            <section data-testid="trainer-regs-cancelled-section">
              <Stack gap={3}>
                <Inline justify="between" align="center" wrap gap={2}>
                  <Inline gap={2} align="center">
                    <Text as="h2" size="lg" weight="bold" tone="muted">
                      {t.registrationStatuses.CANCELLED}
                    </Text>
                    <Badge tone="neutral">{cancelledRegistrations.length}</Badge>
                  </Inline>
                  {firstSection === 'cancelled' && cancelledToggle}
                </Inline>
                {cancelledRegistrations.map((entry) =>
                  renderRegCard(entry, 'cancelled'),
                )}
              </Stack>
            </section>
          )}
        </Stack>
      )}
    </Stack>
  );
}
