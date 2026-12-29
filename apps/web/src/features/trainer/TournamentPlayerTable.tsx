import type { PrivatePlayer } from '@pitcheetah/shared/domain/types';
import { EditablePlayerTable } from '../../components/domain/EditablePlayerTable';
import type { TrainerRegistrationEntryDto } from '../../api/types';

export function TournamentPlayerTable({
  tournament,
  players,
  setPlayers,
  setSavedFlag,
  tournamentStarted,
}: {
  tournament: TrainerRegistrationEntryDto['tournament'];
  players: PrivatePlayer[];
  setPlayers: React.Dispatch<React.SetStateAction<PrivatePlayer[]>>;
  setSavedFlag: (saved: boolean) => void;
  tournamentStarted: boolean;
}) {
  return (
    <div data-testid="tournament-player-list-table">
      <EditablePlayerTable
        players={players}
        sfvContext={{
          category: tournament.sfvCategory,
          referenceDate: tournament.date,
        }}
        readOnly={tournamentStarted}
        actions={
          tournamentStarted
            ? undefined
            : {
                onSave: (playerId, patch, onDone) => {
                  setPlayers((prev) =>
                    prev.map((p) =>
                      p.id === playerId ? { ...p, ...patch } : p,
                    ),
                  );
                  setSavedFlag(false);
                  onDone();
                },
                onRemove: (playerId) => {
                  setPlayers((prev) => prev.filter((p) => p.id !== playerId));
                  setSavedFlag(false);
                },
              }
        }
      />
    </div>
  );
}
