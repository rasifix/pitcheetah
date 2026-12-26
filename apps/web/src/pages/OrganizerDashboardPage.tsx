import { failedRead, QueryFailure } from '../features/query-feedback';
import { Link, Navigate } from 'react-router-dom';
import { formatEventDaysSummary } from '@pitcheetah/shared/domain/planner';
import {
  useCurrentUser,
  useOrganizerEvents,
} from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  Container,
  EmptyState,
  Inline,
  PageHeader,
  Stack,
  Text,
} from '../components/ui';

export function OrganizerDashboardPage() {
  const { locale, s2 } = useI18n();
  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const eventsQuery = useOrganizerEvents(Boolean(user));

  if (userLoading) {
    return (
      <Container size="lg">
        <Text tone="muted">Organisatorbereich wird geladen…</Text>
      </Container>
    );
  }

  if (failedRead(eventsQuery)) return <QueryFailure query={eventsQuery} />;

  if (failedRead(session)) return <QueryFailure query={session} />;
  if (!user) {
    return <Navigate to="/login?redirect=%2Forganizer" replace />;
  }

  const myEvents = eventsQuery.data ?? [];

  return (
    <Container size="lg">
      <Stack gap={6}>
        <PageHeader
          eyebrow={`${s2.organizer.dashboardEyebrow} · ${user.email}`}
          title={s2.organizer.dashboardTitle}
          actions={user.canCreateEvents ? (
            <Link to="/organizer/events/new">
              <Button variant="primary" size="sm">
                {s2.organizer.createEventBtn}
              </Button>
            </Link>
          ) : undefined}
        />

        {eventsQuery.isLoading ? (
          <Card>
            <CardBody>
              <Text tone="muted">Anlässe werden geladen…</Text>
            </CardBody>
          </Card>
        ) : myEvents.length === 0 ? (
          <EmptyState
            title={s2.organizer.dashboardTitle}
            description={
              !user.canCreateEvents
                ? s2.platformAdmin.pilotAccessRequired
                : undefined
            }
            action={user.canCreateEvents ? (
              <Link to="/organizer/events/new">
                <Button variant="primary">{s2.organizer.createEventBtn}</Button>
              </Link>
            ) : undefined}
          />
        ) : (
          <Stack gap={4}>
            {myEvents.map((ev) => (
              <Card key={ev.id} interactive>
                <CardBody>
                  <Inline justify="between" wrap gap={4}>
                    <Stack gap={1}>
                      <Inline gap={2} wrap>
                        <Text as="h2" size="lg" weight="bold">
                          {ev.name}
                        </Text>
                        <Badge tone={ev.published ? 'success' : 'warning'}>
                          {ev.published
                            ? s2.organizer.publishedBadge
                            : s2.organizer.privateBadge}
                        </Badge>
                      </Inline>
                      <Text size="sm" tone="muted">
                        {ev.clubName} · {ev.regionalAssociation} · {ev.venue} ·{' '}
                        {formatEventDaysSummary(ev, locale)}
                      </Text>
                      <Text size="xs" tone="subtle">
                        {ev.tournamentsCount} {s2.organizer.tournamentsCount}
                        {ev.published && ev.registrationOpensAt
                          ? ` · ${s2.organizer.regOpensLabel}: ${new Date(ev.registrationOpensAt).toLocaleString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`
                          : ''}
                      </Text>
                    </Stack>

                    <Link to={`/organizer/events/${ev.id}`}>
                      <Button variant="primary" size="sm">
                        {s2.organizer.openWorkspace}
                      </Button>
                    </Link>
                  </Inline>
                </CardBody>
              </Card>
            ))}
          </Stack>
        )}
      </Stack>
    </Container>
  );
}
