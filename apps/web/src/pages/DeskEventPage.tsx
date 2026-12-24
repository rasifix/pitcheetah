import { failedRead, QueryFailure } from '../features/query-feedback';
import { Link, Navigate } from 'react-router-dom';
import { formatEventDaysSummary } from '@pitcheetah/shared/domain/planner';
import { useDeskEvent } from '../api/queries';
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

export function DeskEventPage() {
  const { locale, t } = useI18n();
  const deskEventQuery = useDeskEvent();

  if (deskEventQuery.isLoading) {
    return (
      <Container size="md">
        <Text tone="muted">Turniertisch wird geladen…</Text>
      </Container>
    );
  }

  const event = deskEventQuery.data;
  if (failedRead(deskEventQuery, [401])) return <QueryFailure query={deskEventQuery} />;

  if (!event) {
    return <Navigate to="/desk/login" replace />;
  }

  const playable = event.tournaments.filter((tour) => tour.schedulePublished);

  return (
    <Container size="md">
      <Stack gap={6}>
        <PageHeader
          eyebrow={`${t.nav.desk} · ${event.clubName}`}
          title={event.name}
          subtitle={`${event.venue} · ${formatEventDaysSummary(event, locale)}`}
        />

        {playable.length === 0 ? (
          <EmptyState title={t.publicTournament.scheduleNotPublished} />
        ) : (
          <Stack gap={4}>
            {playable.map((tour) => {
              const isLive = tour.registrationStatus === 'LIVE';
              return (
                <Card key={tour.id} tone={isLive ? 'live' : 'default'}>
                  <CardBody>
                    <Inline justify="between" wrap gap={4}>
                      <Stack gap={1}>
                        <Inline gap={2} wrap>
                          <Text as="h2" size="lg" weight="bold">
                            {tour.customName}
                          </Text>
                          <Badge tone="category">
                            {t.categories[tour.sfvCategory]}
                          </Badge>
                          {isLive && <Badge tone="live">{t.common.live}</Badge>}
                        </Inline>
                        <Text size="sm" tone="muted" tabular>
                          {tour.date} · {tour.startTime} · {tour.fieldCount}{' '}
                          {t.common.field} · {tour.playersOnPitch}
                        </Text>
                      </Stack>

                      <Inline gap={2} wrap>
                        <Link to={`/desk/${tour.id}/scorekeeper`}>
                          <Button variant="primary" size="sm">
                            {t.desk.modeScorekeeper}
                          </Button>
                        </Link>
                        <Link to={`/desk/${tour.id}/speaker`}>
                          <Button variant="secondary" size="sm">
                            {t.desk.modeSpeaker}
                          </Button>
                        </Link>
                      </Inline>
                    </Inline>
                  </CardBody>
                </Card>
              );
            })}
          </Stack>
        )}
      </Stack>
    </Container>
  );
}
