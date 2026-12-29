import { useRemoveSquadPlayer, useUpdateSquadPlayer } from '../../api/queries';
import { EditablePlayerTable } from '../../components/domain/EditablePlayerTable';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, useToast } from '../../components/ui';
import type { TrainerTeam } from '../../api/types';

export function MasterSquadTable({
  tm,
  readOnly = false,
}: {
  tm: TrainerTeam;
  readOnly?: boolean;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const updatePlayer = useUpdateSquadPlayer();
  const removePlayer = useRemoveSquadPlayer();

  return (
    <>
      {updatePlayer.error && (
        <Alert tone="danger">{updatePlayer.error.message}</Alert>
      )}
      {removePlayer.error && (
        <Alert tone="danger">{removePlayer.error.message}</Alert>
      )}
      <EditablePlayerTable
        players={tm.players}
        sfvContext={{ category: tm.sfvCategory }}
        emptyText={t.trainerWorkspace.noSquadPlayersYet}
        readOnly={readOnly}
        actions={
          readOnly
            ? undefined
            : {
                saving: updatePlayer.isPending,
                removingPlayerId: removePlayer.isPending
                  ? removePlayer.variables?.playerId
                  : undefined,
                onSave: (playerId, patch, onDone) => {
                  updatePlayer.mutate(
                    { teamId: tm.id, playerId, patch },
                    {
                      onSuccess: () => {
                        onDone();
                        notifySuccess(t.common.changesSaved);
                      },
                    },
                  );
                },
                onRemove: (playerId) => {
                  removePlayer.mutate(
                    { teamId: tm.id, playerId },
                    { onSuccess: () => notifySuccess(t.common.changesSaved) },
                  );
                },
              }
        }
      />
    </>
  );
}
