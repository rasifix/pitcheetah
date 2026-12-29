import { useAddSquadPlayer } from '../../api/queries';
import { AddPlayerCard } from '../../components/domain/AddPlayerCard';
import { useI18n } from '../../i18n/I18nContext';
import { useToast } from '../../components/ui';
import type { TrainerTeam } from '../../api/types';

export function AddSquadPlayer({ tm }: { tm: TrainerTeam }) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const addPlayer = useAddSquadPlayer();

  return (
    <AddPlayerCard
      count={tm.players.length}
      submit={{
        label: t.trainerWorkspace.savePlayerBtn,
        isPending: addPlayer.isPending,
        error: addPlayer.error?.message ?? null,
        onAdd: (player, onDone) => {
          addPlayer.mutate(
            { teamId: tm.id, player },
            {
              onSuccess: () => {
                onDone();
                notifySuccess(t.common.changesSaved);
              },
            },
          );
        },
      }}
    />
  );
}
