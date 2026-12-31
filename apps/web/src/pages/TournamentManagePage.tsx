import { failedRead, QueryFailure } from '../features/query-feedback';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import {
  useCurrentUser,
  useOrganizerEvent,
  useTournamentRegistrations,
} from '../api/queries';
import { buildAuthPath } from '../features/auth';
import { useI18n } from '../i18n/I18nContext';
import { Container, EmptyState, PageHeader, Text } from '../components/ui';
import { OrganizerEventRail } from '../components/layout/OrganizerEventRail';
import { TournamentManage } from '../features/tournament-manage';

export function TournamentManagePage() {
  const { eventId, tournamentId } = useParams<{
    eventId: string;
    tournamentId: string;
  }>();
  const location = useLocation();
  const { t } = useI18n();

  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const eventQuery = useOrganizerEvent(user ? eventId : undefined);
  const registrations = useTournamentRegistrations(
    user ? tournamentId : undefined,
  );
  const event = eventQuery.data;
  const tournament = event?.tournaments.find((x) => x.id === tournamentId);
  if (userLoading || eventQuery.isLoading) {
    return (
      <Container size="lg">
        <Text tone="muted">{t.organizer.loadingTournament}</Text>
      </Container>
    );
  }

  if (failedRead(session)) return <QueryFailure query={session} />;
  if (!user) {
    return (
      <Navigate
        to={buildAuthPath('/login', `${location.pathname}${location.search}`)}
        replace
      />
    );
  }

  if (failedRead(eventQuery, [404])) return <QueryFailure query={eventQuery} />;

  if (failedRead(registrations)) return <QueryFailure query={registrations} />;

  if (!event || !tournament) {
    return (
      <>
        <PageHeader
          variant="banner"
          containerSize="lg"
          breadcrumbs={[
            { to: '/organizer', label: t.organizer.dashboardTitle },
            {
              to: `/organizer/events/${eventId ?? ''}`,
              label: t.fields.event,
            },
          ]}
          title={t.common.tournamentNotFound}
        />
        <Container size="lg">
          <EmptyState title={t.common.tournamentNotFound} />
        </Container>
      </>
    );
  }

  return (
    <OrganizerEventRail event={event} activeTournamentId={tournament.id}>
      <TournamentManage
        key={tournament.id}
        registrations={registrations.data ?? []}
        registrationsLoading={registrations.isLoading}
        event={event}
        tournament={tournament}
      />
    </OrganizerEventRail>
  );
}
