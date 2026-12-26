import { failedRead, QueryFailure, QueryLoading } from '../features/query-feedback';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatEventDaysSummary } from '@pitcheetah/shared/domain/planner';
import {
  deriveEffectivePublicRegistrationStatus,
  isRegistrationWindowOpen,
} from '@pitcheetah/shared/domain/sfv';
import { useRegistrationWindowClock } from '../features/team-registration';
import {
  useCurrentUser,
  useEventSnapshot,
  useTrainerRegistrations,
} from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import { EventTournamentActions } from '../features/public-event';
import { formatEntryFeeChf } from '../components/domain/formatHelpers';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Container,
  EmptyState,
  Inline,
  PageHeader,
  Stack,
  Text,
} from '../components/ui';
import styles from './PublicEventPage.module.css';

export function PublicEventPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { locale, t, ta } = useI18n();
  const eventQuery = useEventSnapshot(eventId);
  const { data: user } = useCurrentUser();
  const registrations = useTrainerRegistrations(
    Boolean(user?.emailVerified),
  );

  const { data: trainerRegs = [] } = registrations;
  const event = eventQuery.data;
  const registrationNow = useRegistrationWindowClock(
    event?.registrationOpensAt,
    event?.registrationClosesAt,
  );
  const regWindowOpen = event
    ? isRegistrationWindowOpen({
        published: true,
        registrationOpensAt: event.registrationOpensAt,
        registrationClosesAt: event.registrationClosesAt,
      }, new Date(registrationNow))
    : false;
  const registrationDeadlinePassed = Boolean(
    event && (
      (event.registrationClosesAt &&
        registrationNow >= Date.parse(event.registrationClosesAt)) ||
      (!event.registrationClosesAt && event.registrationOpensAt &&
        registrationNow >= Date.parse(event.registrationOpensAt))
    ),
  );

  const myRegsByTournament = useMemo(() => {
    const map = new Map<string, typeof trainerRegs>();
    for (const entry of trainerRegs) {
      if (entry.registration.status === 'CANCELLED') continue;
      const list = map.get(entry.tournament.id) ?? [];
      list.push(entry);
      map.set(entry.tournament.id, list);
    }
    return map;
  }, [trainerRegs]);

  if (eventQuery.isLoading) return <QueryLoading />;

  if (failedRead(registrations)) return <QueryFailure query={registrations} />;
  if (failedRead(eventQuery, [404])) return <QueryFailure query={eventQuery} />;

  if (!event) {
    return (
      <Container size="md">
        <PageHeader
          backTo="/"
          backLabel={t.common.backToDirectory}
          title="Anlass nicht gefunden"
        />
        <EmptyState title="Anlass nicht gefunden" />
      </Container>
    );
  }

  return (
    <Container size="md">
      <Stack gap={6}>
        <PageHeader
          backTo="/"
          backLabel={t.common.backToDirectory}
          eyebrow={`${event.clubName} · ${event.regionalAssociation}`}
          title={event.name}
          subtitle={`${event.venue} · ${formatEventDaysSummary(event, locale)}`}
          actions={
            <Link to={`/events/${event.id}/regulations`}>
              <Button variant="secondary" size="sm">
                {t.event.regulationsCta}
              </Button>
            </Link>
          }
        />

        <Stack gap={4}>
          {event.description && event.description.trim() && (
            <Card data-testid="event-description-card">
              <CardHeader>
                <Text as="h2" size="base" weight="bold">
                  {t.event.descriptionHeading}
                </Text>
              </CardHeader>
              <CardBody>
                <p className={styles.descriptionText}>{event.description}</p>
              </CardBody>
            </Card>
          )}

          <Text as="h2" size="lg" weight="bold">
            {t.event.tournamentsHeading}
          </Text>

          {event.tournaments.map((tour) => {
            const effectiveStatus = deriveEffectivePublicRegistrationStatus(
              event,
              tour,
              new Date(registrationNow),
            );
            const remaining = Math.max(0, tour.maxTeams - tour.confirmedTeamsCount);
            const myRegs = myRegsByTournament.get(tour.id) ?? [];
            const myRegsLabel =
              myRegs.length === 1
                ? ta.registeredOneTeamBadge
                : ta.registeredMultiTeamsBadge.replace(
                    '{count}',
                    String(myRegs.length),
                  );
            return (
              <Card key={tour.id} interactive>
                <CardBody>
                  <Stack gap={3}>
                    <Inline justify="between" wrap gap={3}>
                      <Stack gap={1}>
                        <Inline gap={2} wrap>
                          <Text as="h3" size="lg" weight="bold">
                            {tour.customName}
                          </Text>
                          <Badge tone="category">
                            {t.categories[tour.sfvCategory]}
                          </Badge>
                          {effectiveStatus === 'LIVE' && (
                            <Badge tone="live">{t.common.live}</Badge>
                          )}
                          {effectiveStatus === 'OPEN' && (
                            <Badge tone="success">
                              {remaining} {t.directory.spotsLeft}
                            </Badge>
                          )}
                          {effectiveStatus === 'WAITLIST' && (
                            <Badge tone="warning">{t.common.waitlist}</Badge>
                          )}
                          {myRegs.length > 0 && (
                            <Link
                              to={`/trainer/registrations/${myRegs[0].registration.id}`}
                              data-testid={`event-trainer-registered-badge-${tour.id}`}
                            >
                              <Badge tone="primary">✓ {myRegsLabel}</Badge>
                            </Link>
                          )}
                        </Inline>
                        <Text size="sm" tone="muted" tabular>
                          {tour.date} · {tour.startTime} · {tour.playersOnPitch} ·{' '}
                          {t.common.maxSquad}: {tour.maxSquadSize} ·{' '}
                          {tour.playTimeMinutes} {t.common.minPlay} /{' '}
                          {tour.pauseMinutes} {t.common.minPause}
                        </Text>
                        <Text size="xs" tone="subtle">
                          {tour.withReferee
                            ? t.common.withReferee
                            : t.common.withoutReferee}
                          {formatEntryFeeChf(tour.entryFeeChf)
                            ? ` · ${formatEntryFeeChf(tour.entryFeeChf)}`
                            : ''}
                        </Text>
                      </Stack>

                      <EventTournamentActions
                        eventId={event.id}
                        tournament={tour}
                        registrationWindowOpen={regWindowOpen}
                        registrationDeadlinePassed={registrationDeadlinePassed}
                        registrationOpensAt={event.registrationOpensAt}
                        registrationClosesAt={event.registrationClosesAt}
                      />
                    </Inline>
                  </Stack>
                </CardBody>
              </Card>
            );
          })}
        </Stack>

        <Text size="xs" tone="subtle">
          {t.event.contactLabel}: {event.contactEmail}
        </Text>
      </Stack>
    </Container>
  );
}
