import { useState } from 'react';
import {
  FIELD_MAX_LENGTH,
  isValidIsoDate,
  isValidPersonName,
} from '@pitcheetah/shared/domain/validation';
import type { PrivatePlayer } from '@pitcheetah/shared/domain/types';
import { useAddSquadPlayer } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Inline,
  Stack,
  Text,
  Checkbox,
} from '../../components/ui';
import type { TrainerTeam } from '../../api/types';
import { PlayerFields, usePlayerFields } from './PlayerFields';

export function QuickPlayer({
  players,
  setPlayers,
  setSavedFlag,
  activeSquadTeam,
  setShowQuickNewPlayer,
}: {
  players: PrivatePlayer[];
  setPlayers: React.Dispatch<React.SetStateAction<PrivatePlayer[]>>;
  setSavedFlag: (saved: boolean) => void;
  activeSquadTeam: TrainerTeam | null;
  setShowQuickNewPlayer: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const addSquadPlayer = useAddSquadPlayer();
  const [saveNewToMasterSquad, setSaveNewToMasterSquad] = useState(true);
  const fields = usePlayerFields();
  const {
    playerFirstName: quickFirstName,
    playerLastName: quickLastName,
    playerDob: quickDob,
    playerJersey: quickJersey,
  } = fields;
  const handleAddQuickNewPlayer = () => {
    if (
      !isValidPersonName(quickFirstName, FIELD_MAX_LENGTH.playerNamePart) ||
      !isValidPersonName(quickLastName, FIELD_MAX_LENGTH.playerNamePart) ||
      !isValidIsoDate(quickDob)
    ) {
      return;
    }
    const jersey = Number.parseInt(quickJersey, 10) || players.length + 1;
    const player = {
      firstName: quickFirstName.trim(),
      lastName: quickLastName.trim(),
      dateOfBirth: quickDob.trim(),
      jerseyNumber: jersey,
    };
    const id = crypto.randomUUID();
    const finish = () => {
      setPlayers((prev) => [...prev, { id, ...player }]);
      fields.clear();
      setSavedFlag(false);
    };
    if (saveNewToMasterSquad && activeSquadTeam) {
      addSquadPlayer.mutate({ teamId: activeSquadTeam.id, player }, { onSuccess: finish });
    } else {
      finish();
    }
  };
  return (
    <Card
      data-testid={
        activeSquadTeam
          ? 'trainer-picker-new-player-form'
          : 'trainer-guest-new-player-form'
      }
    >
      <CardBody compact>
        <Stack gap={3}>
          <Text size="sm" weight="bold">
            {t.trainerWorkspace.pickerCreateNewPlayerHeading}
          </Text>
          {addSquadPlayer.error && <Alert tone="danger">{addSquadPlayer.error.message}</Alert>}
          <PlayerFields fields={fields} count={players.length} />
          {activeSquadTeam && (
            <Checkbox
              checked={saveNewToMasterSquad}
              onChange={(e) => setSaveNewToMasterSquad(e.target.checked)}
              label={t.trainerWorkspace.pickerSaveToSquadCheckbox}
            />
          )}
          <Inline justify="end" gap={2}>
            {!activeSquadTeam && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowQuickNewPlayer(false)}
              >
                {t.actions.cancel}
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              disabled={
                !isValidPersonName(quickFirstName, FIELD_MAX_LENGTH.playerNamePart) ||
                !isValidPersonName(quickLastName, FIELD_MAX_LENGTH.playerNamePart) ||
                !isValidIsoDate(quickDob)
              }
              loading={addSquadPlayer.isPending}
              onClick={handleAddQuickNewPlayer}
            >
              {t.trainerWorkspace.pickerAddNewPlayerBtn}
            </Button>
          </Inline>
        </Stack>
      </CardBody>
    </Card>
  );
}
