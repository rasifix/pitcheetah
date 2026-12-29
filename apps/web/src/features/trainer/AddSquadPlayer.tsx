import type { FormEvent } from 'react';
import {
  FIELD_MAX_LENGTH,
  isValidIsoDate,
  isValidPersonName,
} from '@pitcheetah/shared/domain/validation';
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
  useToast,
} from '../../components/ui';
import type { TrainerTeam } from '../../api/types';
import { PlayerFields, usePlayerFields } from './PlayerFields';

export function AddSquadPlayer({ tm }: { tm: TrainerTeam }) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const addPlayer = useAddSquadPlayer();
  const fields = usePlayerFields();
  const { playerFirstName, playerLastName, playerDob, playerJersey } = fields;
  const parsedJersey = playerJersey.trim()
    ? Number.parseInt(playerJersey, 10)
    : null;
  const jerseyValid =
    parsedJersey === null ||
    (Number.isInteger(parsedJersey) && parsedJersey >= 1 && parsedJersey <= 99);
  const canSubmit = Boolean(
    isValidPersonName(playerFirstName, FIELD_MAX_LENGTH.playerNamePart) &&
      isValidPersonName(playerLastName, FIELD_MAX_LENGTH.playerNamePart) &&
      isValidIsoDate(playerDob) &&
      jerseyValid,
  );
  const handleAddSquadPlayer =
    (teamId: string, currentCount: number) => (e: FormEvent) => {
      e.preventDefault();
      if (!canSubmit) {
        return;
      }
      const nextJersey = Number.parseInt(playerJersey, 10) || currentCount + 1;
      addPlayer.mutate(
        {
          teamId,
          player: {
            firstName: playerFirstName.trim(),
            lastName: playerLastName.trim(),
            dateOfBirth: playerDob.trim(),
            jerseyNumber: nextJersey,
          },
        },
        {
          onSuccess: () => {
            fields.clear();
            notifySuccess(t.common.changesSaved);
          },
        },
      );
    };
  return (
    <form onSubmit={handleAddSquadPlayer(tm.id, tm.players.length)}>
      <Card tone="subtle">
        <CardBody compact>
          <Stack gap={3}>
            <Text size="sm" weight="bold">
              {t.trainerWorkspace.addSquadPlayerBtn}
            </Text>
            {addPlayer.error && <Alert tone="danger">{addPlayer.error.message}</Alert>}
          <PlayerFields fields={fields} count={tm.players.length} required />
            <Inline justify="end">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={addPlayer.isPending} disabled={!canSubmit}
              >
                {t.trainerWorkspace.savePlayerBtn}
              </Button>
            </Inline>
          </Stack>
        </CardBody>
      </Card>
    </form>
  );
}
