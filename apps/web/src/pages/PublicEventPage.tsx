import { failedRead, QueryFailure, QueryLoading } from '../features/query-feedback';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatEventDaysSummary } from '@pitcheetah/shared/domain/planner';
import { isRegistrationWindowOpen } from '@pitcheetah/shared/domain/sfv';
import { useRegistrationWindowClock } from '../features/team-registration';
import {
  useCurrentUser,
  useEventSnapshot,
  useTrainerRegistrations,
} from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import { PublicEventTournamentList } from '../features/public-event';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  Container,
  EmptyState,
  PageHeader,
  Stack,
  Text,
} from '../components/ui';
import styles from './PublicEventPage.module.css';

export function PublicEventPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { locale, t } = useI18n();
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
        cancelled: event.cancelled,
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

  if (failedRead(eventQuery, [404])) return <QueryFailure query={eventQuery} />;

  if (!event) {
    return (
      <>
        <PageHeader
          variant="banner"
          containerSize="md"
          breadcrumbs={[{ to: '/', label: t.common.allTournaments }]}
          title={t.common.eventNotFound}
        />
        <Container size="md">
          <EmptyState title={t.common.eventNotFound} />
        </Container>
      </>
    );
  }

  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="md"
        breadcrumbs={[
          { to: '/', label: t.common.allTournaments },
          { label: `${event.clubName} · ${event.regionalAssociation}` },
        ]}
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
      <Container size="md">
        <Stack gap={6}>
          {event.cancelled && (
            <Alert tone="danger" title={t.event.cancelledBannerTitle}>
              {event.cancellationReason
                ? `${t.event.cancellationReasonPrefix}: ${event.cancellationReason}`
                : t.event.cancelledBannerFallback}
            </Alert>
          )}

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

          <PublicEventTournamentList
            event={event}
            registrationNow={registrationNow}
            registrationWindow={{
              isOpen: regWindowOpen,
              deadlinePassed: registrationDeadlinePassed,
              opensAt: event.registrationOpensAt,
              closesAt: event.registrationClosesAt,
            }}
            myRegsByTournament={myRegsByTournament}
          />
        </Stack>

        {event.contactEmail && (
          <Text size="xs" tone="subtle">
            {t.event.contactLabel}: {event.contactEmail}
          </Text>
        )}
      </Stack>
    </Container>
    </>
  );
}
