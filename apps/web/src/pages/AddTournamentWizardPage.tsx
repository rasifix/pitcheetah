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
import { AddTournamentWorkflow } from '../features/tournament-wizard';
import { Container, EmptyState, PageHeader, Text } from '../components/ui';

export function AddTournamentWizardPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const initialTemplateId = searchParams.get('template') ?? undefined;
  const { t } = useI18n();
  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const eventQuery = useOrganizerEvent(user ? eventId : undefined);

  if (userLoading || eventQuery.isLoading) {
    return (
      <Container size="md">
        <Text tone="muted">{t.organizer.loadingWizard}</Text>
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

  const event = eventQuery.data;
  if (failedRead(eventQuery, [404])) return <QueryFailure query={eventQuery} />;

  if (!event) {
    return (
      <>
        <PageHeader
          variant="banner"
          containerSize="md"
          breadcrumbs={[{ to: '/organizer', label: t.organizer.dashboardTitle }]}
          title={t.common.eventNotFound}
        />
        <Container size="md">
          <EmptyState title={t.common.eventNotFound} />
        </Container>
      </>
    );
  }

  return (
    <AddTournamentWorkflow
      event={event}
      initialTemplateId={initialTemplateId}
    />
  );
}
