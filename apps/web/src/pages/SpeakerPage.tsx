import { useMemo } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import {
  useDeskEvent,
  useDeskRosters,
  useDeskTournament,
} from '../api/queries';
import { Container, EmptyState } from '../components/ui';
import {
  failedRead,
  QueryFailure,
  QueryLoading,
  QueryRefreshNotice,
} from '../features/query-feedback';
import { SpeakerView } from '../features/speaker';
import { useI18n } from '../i18n/I18nContext';

export function SpeakerPage() {
  const { tournamentId } = useParams<{ tournamentId?: string }>();
  const { t } = useI18n();
  const deskEventQuery = useDeskEvent();
  const event = deskEventQuery.data;

  const playableTournaments = useMemo(
    () => (event ? event.tournaments.filter((x) => x.schedulePublished) : []),
    [event],
  );

  const resolvedTournamentId =
    (tournamentId &&
    playableTournaments.some((x) => x.id === tournamentId)
      ? tournamentId
      : playableTournaments[0]?.id) ?? '';

  const deskTourQuery = useDeskTournament(resolvedTournamentId || undefined, {
    poll: true,
  });
  const deskData = deskTourQuery.data;
  const activeTournament = deskData?.tournament;

  const rostersQuery = useDeskRosters(
    resolvedTournamentId || undefined,
    Boolean(activeTournament?.playerListRequired),
  );

  if (failedRead(deskEventQuery, [401])) return <QueryFailure query={deskEventQuery} />;
  if (deskEventQuery.isLoading) return <QueryLoading />;

  if (!event) {
    return <Navigate to="/desk/login" replace />;
  }

  if (!resolvedTournamentId) {
    return (
      <Container size="lg">
        <EmptyState title={t.publicTournament.scheduleNotPublished} />
      </Container>
    );
  }

  if (failedRead(deskTourQuery)) return <QueryFailure query={deskTourQuery} />;
  if (deskTourQuery.isLoading || !deskData || !activeTournament) {
    return <QueryLoading />;
  }

  const rosterStatusNode = failedRead(rostersQuery) ? (
    <QueryFailure query={rostersQuery} />
  ) : rostersQuery.isLoading ? (
    <QueryLoading />
  ) : undefined;

  return (
    <SpeakerView
      navigation={{
        breadcrumbs: [
          { to: '/desk', label: event.name },
          { label: t.desk.speakerLabel },
        ],
        scorekeeperTo: `/desk/${activeTournament.id}/scorekeeper`,
      }}
      deskData={deskData}
      rosters={rostersQuery.data}
      rosterStatusNode={rosterStatusNode}
      refreshNotice={<QueryRefreshNotice query={deskTourQuery} />}
    />
  );
}
