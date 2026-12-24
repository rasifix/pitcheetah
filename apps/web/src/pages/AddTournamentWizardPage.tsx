import { useState } from 'react';
import { failedRead, QueryFailure } from '../features/query-feedback';
import {
  Navigate,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import {
  useCreateTournament,
  useCurrentUser,
  useOrganizerEvent,
} from '../api/queries';
import { buildAuthPath } from '../features/auth';
import { useI18n } from '../i18n/I18nContext';
import { TournamentWizard } from '../features/tournament-wizard/TournamentWizard';
import { Container, EmptyState, PageHeader, Text } from '../components/ui';

export function AddTournamentWizardPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const initialTemplateId = searchParams.get('template') ?? undefined;
  const { s2 } = useI18n();
  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const eventQuery = useOrganizerEvent(user ? eventId : undefined);
  const [action, setAction] = useState<'another' | 'finish'>('finish');
  const createTournament = useCreateTournament(eventId ?? '');
  const navigate = useNavigate();

  if (userLoading || eventQuery.isLoading) {
    return (
      <Container size="md">
        <Text tone="muted">Turnier-Assistent wird geladen…</Text>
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
      <Container size="md">
        <PageHeader
          backTo="/organizer"
          backLabel={s2.organizer.dashboardTitle}
          title="Anlass nicht gefunden"
        />
        <EmptyState title="Anlass nicht gefunden" />
      </Container>
    );
  }

  return (
    <TournamentWizard
      backTo={`/organizer/events/${event.id}`}
      backLabel={event.name}
      eyebrow={event.name}
      title={s2.organizer.addTournamentTitle}
      defaultEntryFeeChf={
        event.defaultEntryFeeChf ?? event.tournaments[0]?.entryFeeChf
      }
      existingTournaments={event.tournaments}
      initialTemplateId={initialTemplateId}
      pendingAction={createTournament.isPending ? action : undefined}
      saveError={createTournament.error?.message}
      onSaveAndAddAnother={(tournamentInput, onSuccess) => {
        setAction('another');
        createTournament.mutate(tournamentInput, { onSuccess });
      }}
      onSaveAndFinish={(tournamentInput) => {
        setAction('finish');
        createTournament.mutate(tournamentInput, {
          onSuccess: () => {
            navigate(`/organizer/events/${event.id}?tab=planner`);
          },
        });
      }}
    />
  );
}
