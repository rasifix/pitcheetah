import { Stack } from '../../components/ui';
import type { Management } from './useTournamentManagement';
import { TournamentRulesCard } from './TournamentRulesCard';

export function RulesTab({
  tournament,
  updateTournament,
  handleApiError,
}: Pick<Management, 'tournament' | 'updateTournament' | 'handleApiError'>) {
  return (
    <Stack gap={5}>
      <TournamentRulesCard
        tournament={tournament}
        updateTournament={updateTournament}
        handleApiError={handleApiError}
      />
    </Stack>
  );
}
