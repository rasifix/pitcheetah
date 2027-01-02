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
  const { locale, t } = useI18n();
  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const eventsQuery = useOrganizerEvents(Boolean(user));

  if (userLoading) {
    return (
      <Container size="lg">
        <Text tone="muted">{t.organizer.loadingArea}</Text>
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
    <>
      <PageHeader
        variant="banner"
        eyebrow={t.organizer.dashboardEyebrow}
        title={user.name}
        subtitle={[user.defaultClubName, user.email, user.phone]
          .filter(Boolean)
          .join(' · ')}
        actions={user.canCreateEvents ? (
          <Link to="/organizer/events/new">
            <Button variant="primary" size="sm">
              {t.organizer.createEventBtn}
            </Button>
          </Link>
        ) : undefined}
      />
      <Container size="lg">
        <Stack gap={6}>
          {eventsQuery.isLoading ? (
            <Card>
              <CardBody>
                <Text tone="muted">{t.organizer.loadingEvents}</Text>
              </CardBody>
            </Card>
          ) : myEvents.length === 0 ? (
            <EmptyState
              title={t.organizer.dashboardTitle}
              description={
                !user.canCreateEvents
                  ? t.platformAdmin.pilotAccessRequired
                  : undefined
              }
              action={user.canCreateEvents ? (
                <Link to="/organizer/events/new">
                  <Button variant="primary">{t.organizer.createEventBtn}</Button>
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
                          {ev.cancelled ? (
                            <Badge tone="danger">{t.common.cancelled}</Badge>
                          ) : (
                            <Badge tone={ev.published ? 'success' : 'warning'}>
                              {ev.published
                                ? t.organizer.publishedBadge
                                : t.organizer.privateBadge}
                            </Badge>
                          )}
                        </Inline>
                        <Text size="sm" tone="muted">
                          {ev.clubName} · {ev.regionalAssociation} · {ev.venue} ·{' '}
                          {formatEventDaysSummary(ev, locale)}
                        </Text>
                        <Text size="xs" tone="subtle">
                          {ev.tournamentsCount} {t.fields.tournaments}
                          {ev.shiftSummary && ev.shiftSummary.totalSlots > 0
                            ? ` · ${t.shifts.dashboardCoverage
                                .replace('{filled}', String(ev.shiftSummary.filledSlots))
                                .replace('{total}', String(ev.shiftSummary.totalSlots))}`
                            : ''}
                          {ev.published && ev.registrationOpensAt
                            ? ` · ${t.fields.registrationOpensAt}: ${new Date(ev.registrationOpensAt).toLocaleString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`
                            : ''}
                        </Text>
                      </Stack>

                      <Link to={`/organizer/events/${ev.id}`}>
                        <Button variant="primary" size="sm">
                          {t.actions.manage}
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
    </>
  );
}
