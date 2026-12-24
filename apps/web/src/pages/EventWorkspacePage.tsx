import { failedRead, QueryFailure } from '../features/query-feedback';
import {
  Navigate,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { useCurrentUser, useOrganizerEvent } from '../api/queries';
import { buildAuthPath } from '../features/auth';
import { useI18n } from '../i18n/I18nContext';
import { Container, EmptyState, PageHeader, Text } from '../components/ui';
import {
  EventWorkspace,
  type WorkspaceTab,
} from '../features/event-workspace/EventWorkspace';

export function EventWorkspacePage() {
  const { eventId } = useParams<{ eventId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { s2 } = useI18n();
  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const eventQuery = useOrganizerEvent(user ? eventId : undefined);
  const event = eventQuery.data;
  if (userLoading || eventQuery.isLoading) {
    return (
      <Container size="lg">
        <Text tone="muted">{s2.organizer.loadingEvent}</Text>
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

  if (!event) {
    return (
      <Container size="lg">
        <PageHeader
          backTo="/organizer"
          backLabel={s2.organizer.dashboardTitle}
          title={s2.organizer.missingEvent}
        />
        <EmptyState title={s2.organizer.missingEvent} />
      </Container>
    );
  }

  const requested = searchParams.get('tab');
  const tab =
    requested === 'registrations' ||
    requested === 'planner' ||
    requested === 'activity' ||
    requested === 'regulations' ||
    requested === 'settings'
      ? requested
      : 'overview';
  function handleTabChange(next: WorkspaceTab) {
    const params = new URLSearchParams(searchParams);
    if (next === 'overview') params.delete('tab');
    else params.set('tab', next);
    setSearchParams(params, { replace: true });
  }
  return (
    <EventWorkspace
      key={event.id}
      event={event}
      tab={tab}
      handleTabChange={handleTabChange}
    />
  );
}
