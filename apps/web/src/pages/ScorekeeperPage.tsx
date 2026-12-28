import { useParams } from 'react-router-dom';
import { ScorekeeperWorkspace } from '../features/scorekeeper';

export function ScorekeeperPage() {
  const { tournamentId } = useParams<{ tournamentId?: string }>();
  return <ScorekeeperWorkspace tournamentId={tournamentId} />;
}
