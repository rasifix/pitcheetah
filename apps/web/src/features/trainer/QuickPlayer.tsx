import { useState } from 'react';
import type { PrivatePlayer } from '@pitcheetah/shared/domain/types';
import { useAddSquadPlayer } from '../../api/queries';
import { AddPlayerCard } from '../../components/domain/AddPlayerCard';
import { useI18n } from '../../i18n/I18nContext';
import { Checkbox } from '../../components/ui';
import type { TrainerTeam } from '../../api/types';

export function QuickPlayer({
  players,
  setPlayers,
  setSavedFlag,
  activeSquadTeam,
}: {
  players: PrivatePlayer[];
  setPlayers: React.Dispatch<React.SetStateAction<PrivatePlayer[]>>;
  setSavedFlag: (saved: boolean) => void;
  activeSquadTeam: TrainerTeam | null;
}) {
  const { t } = useI18n();
  const addSquadPlayer = useAddSquadPlayer();
  const [saveNewToMasterSquad, setSaveNewToMasterSquad] = useState(true);

  return (
    <AddPlayerCard
      count={players.length}
      testId={
        activeSquadTeam
          ? 'trainer-picker-new-player-form'
          : 'trainer-guest-new-player-form'
      }
      extra={
        activeSquadTeam ? (
          <Checkbox
            checked={saveNewToMasterSquad}
            onChange={(e) => setSaveNewToMasterSquad(e.target.checked)}
            label={t.trainerWorkspace.pickerSaveToSquadCheckbox}
          />
        ) : undefined
      }
      submit={{
        label: t.trainerWorkspace.pickerAddNewPlayerBtn,
        isPending: addSquadPlayer.isPending,
        error: addSquadPlayer.error?.message ?? null,
        onAdd: (player, onDone) => {
          const id = crypto.randomUUID();
          const finish = () => {
            setPlayers((prev) => [...prev, { id, ...player }]);
            onDone();
            setSavedFlag(false);
          };
          if (saveNewToMasterSquad && activeSquadTeam) {
            addSquadPlayer.mutate(
              { teamId: activeSquadTeam.id, player },
              { onSuccess: finish },
            );
          } else {
            finish();
          }
        },
      }}
    />
  );
}
