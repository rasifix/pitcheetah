import type { OrganizerTournamentDto } from '../../api/types';
import { Stack } from '../../components/ui';
import type { TournamentPatch } from './types';
import { TournamentRulesCard } from './TournamentRulesCard';

export function RulesTab({
  tournament,
  isUpdating,
  onUpdateTournament,
}: {
  tournament: OrganizerTournamentDto;
  isUpdating: boolean;
  onUpdateTournament: (patch: TournamentPatch) => void;
}) {
  return (
    <Stack gap={5}>
      <TournamentRulesCard
        tournament={tournament}
        isUpdating={isUpdating}
        onUpdateTournament={onUpdateTournament}
      />
    </Stack>
  );
}
