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
import { OrganizerEventRail } from '../components/layout/OrganizerEventRail';
import {
  EventWorkspace,
  type WorkspaceTab,
} from '../features/event-workspace';

export function EventWorkspacePage() {
  const { eventId } = useParams<{ eventId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { t } = useI18n();
  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const eventQuery = useOrganizerEvent(user ? eventId : undefined);
  const event = eventQuery.data;
  if (userLoading || eventQuery.isLoading) {
    return (
      <Container size="lg">
        <Text tone="muted">{t.organizer.loadingEvent}</Text>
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
      <>
        <PageHeader
          variant="banner"
          containerSize="lg"
          breadcrumbs={[{ to: '/organizer', label: t.organizer.dashboardTitle }]}
          title={t.organizer.missingEvent}
        />
        <Container size="lg">
          <EmptyState title={t.organizer.missingEvent} />
        </Container>
      </>
    );
  }

  const requested = searchParams.get('tab');
  const tab =
    requested === 'registrations' ||
    requested === 'planner' ||
    requested === 'shifts' ||
    requested === 'activity' ||
    requested === 'regulations' ||
    requested === 'survey' ||
    requested === 'settings' ||
    requested === 'access'
      ? requested
      : 'overview';
  function handleTabChange(next: WorkspaceTab) {
    const params = new URLSearchParams(searchParams);
    if (next === 'overview') params.delete('tab');
    else params.set('tab', next);
    setSearchParams(params, { replace: true });
  }
  return (
    <OrganizerEventRail
      event={event}
      activeSection={tab}
      onSelectSection={handleTabChange}
    >
      <EventWorkspace
        key={event.id}
        event={event}
        tab={tab}
        handleTabChange={handleTabChange}
      />
    </OrganizerEventRail>
  );
}
