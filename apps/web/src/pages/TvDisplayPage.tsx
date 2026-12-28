import { useParams } from 'react-router-dom';
import { useTournamentSnapshot } from '../api/queries';
import { failedRead, QueryFailure, QueryLoading } from '../features/query-feedback';
import { TvDisplayView, tvDisplayStyles } from '../features/tv';

export function TvDisplayPage() {
  const { tournamentId } = useParams<{ tournamentId: string }>();
  const snapshotQuery = useTournamentSnapshot(tournamentId, { tvMode: true });
  const snapshot = snapshotQuery.data;

  if (failedRead(snapshotQuery, [404])) return <QueryFailure query={snapshotQuery} />;
  if (snapshotQuery.isLoading) return <QueryLoading />;

  if (!snapshot) {
    return (
      <div className={tvDisplayStyles.screen}>
        <div>Turnier nicht gefunden</div>
      </div>
    );
  }

  return (
    <TvDisplayView
      snapshot={snapshot}
      exit={{ to: `/tournaments/${snapshot.tournament.id}` }}
    />
  );
}
