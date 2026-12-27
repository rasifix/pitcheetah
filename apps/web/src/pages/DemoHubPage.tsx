import { useSearchParams } from 'react-router-dom';
import { DemoHub } from '../features/demo';

export function DemoHubPage() {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('eventId') || undefined;
  const tournamentId = searchParams.get('tournamentId') || undefined;

  return (
    <DemoHub
      initialEventId={eventId}
      initialTournamentId={tournamentId}
    />
  );
}
