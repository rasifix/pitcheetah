import { failedRead, QueryFailure } from '../features/query-feedback';
import { useParams } from 'react-router-dom';
import { formatEventDaysSummary } from '@pitcheetah/shared/domain/planner';
import { useEventSnapshot } from '../api/queries';
import { RegulationsOverview, TournamentRules } from '../features/regulations';
import { useI18n } from '../i18n/I18nContext';
import { Button, Container, EmptyState, PageHeader, Stack, Text } from '../components/ui';

export function RegulationsPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { locale, t } = useI18n();
  const eventQuery = useEventSnapshot(eventId);
  const event = eventQuery.data;

  if (eventQuery.isLoading) {
    return (
      <Container size="md">
        <Text tone="muted">{t.regulations.loading}</Text>
      </Container>
    );
  }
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
          { to: `/events/${event.id}`, label: event.name },
          { label: t.regulations.eyebrow },
        ]}
        title={`${t.regulations.title} — ${event.name}`}
        subtitle={`${event.clubName} · ${event.venue} · ${formatEventDaysSummary(event, locale)}`}
        actions={
          <div data-no-print="true">
            <Button variant="primary" size="sm" onClick={() => window.print()}>
              {t.actions.printPdf}
            </Button>
          </div>
        }
      />
      <Container size="md">
        <Stack gap={6}>
          <RegulationsOverview event={event} />
          <TournamentRules tournaments={event.tournaments} />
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
