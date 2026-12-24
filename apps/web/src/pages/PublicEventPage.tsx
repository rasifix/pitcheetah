import { failedRead, QueryFailure, QueryLoading } from '../features/query-feedback';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatEventDaysSummary } from '@pitcheetah/shared/domain/planner';
import { isRegistrationWindowOpen } from '@pitcheetah/shared/domain/sfv';
import {
  useCurrentUser,
  useEventSnapshot,
  useTrainerRegistrations,
} from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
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
  const { locale, t, s2, ta } = useI18n();
  const eventQuery = useEventSnapshot(eventId);
  const { data: user } = useCurrentUser();
  const registrations = useTrainerRegistrations(
    Boolean(user?.emailVerified),
  );

  const { data: trainerRegs = [] } = registrations;
  const event = eventQuery.data;
  const regWindowOpen = event
    ? isRegistrationWindowOpen({
        published: true,
        registrationOpensAt: event.registrationOpensAt,
      })
    : false;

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
                          {tour.registrationStatus === 'LIVE' && (
                            <Badge tone="live">{t.common.live}</Badge>
                          )}
                          {tour.registrationStatus === 'OPEN' && (
                            <Badge tone="success">
                              {remaining} {t.directory.spotsLeft}
                            </Badge>
                          )}
                          {tour.registrationStatus === 'WAITLIST' && (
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

                      <Inline gap={2} wrap>
                        {tour.registrationOpen &&
                          !tour.schedulePublished &&
                          (regWindowOpen ? (
                            <Link
                              to={`/events/${event.id}/register?tournament=${tour.id}`}
                            >
                              <Button variant="primary" size="sm">
                                {s2.registerTeam}
                              </Button>
                            </Link>
                          ) : (
                            <Badge tone="neutral">
                              {s2.registrationOpensAt}{' '}
                              {event.registrationOpensAt
                                ?.replace('T', ' ')
                                .slice(0, 16)}
                            </Badge>
                          ))}
                        {tour.schedulePublished && (
                          <Link to={`/tournaments/${tour.id}`}>
                            <Button
                              variant={
                                tour.registrationStatus === 'LIVE'
                                  ? 'primary'
                                  : 'secondary'
                              }
                              size="sm"
                            >
                              {tour.registrationStatus === 'LIVE'
                                ? t.common.viewLive
                                : tour.registrationStatus === 'FINISHED'
                                  ? tour.showScoresPublicly
                                    ? t.directory.viewStandings
                                    : t.directory.viewSchedule
                                  : t.directory.viewSchedule}
                            </Button>
                          </Link>
                        )}
                      </Inline>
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
