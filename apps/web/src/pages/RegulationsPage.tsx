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

  if (eventQuery.isLoading) return <Container size="md"><Text tone="muted">Turnierreglement wird geladen…</Text></Container>;
  if (failedRead(eventQuery, [404])) return <QueryFailure query={eventQuery} />;

  if (!event) return <Container size="md"><PageHeader back={{ to: "/", label: t.common.backToDirectory }} title="Anlass nicht gefunden" /><EmptyState title="Anlass nicht gefunden" /></Container>;

  return <Container size="md"><Stack gap={6}>
    <PageHeader back={{ to: `/events/${event.id}`, label: t.common.backToEvent }} eyebrow={t.regulations.eyebrow} title={`${t.regulations.title} — ${event.name}`} subtitle={`${event.clubName} · ${event.venue} · ${formatEventDaysSummary(event, locale)}`} actions={<div data-no-print="true"><Button variant="primary" size="sm" onClick={() => window.print()}>{t.actions.printPdf}</Button></div>} />
    <RegulationsOverview event={event} />
    <TournamentRules tournaments={event.tournaments} />
    <Text size="xs" tone="subtle">{t.event.contactLabel}: {event.contactEmail}</Text>
  </Stack></Container>;
}
