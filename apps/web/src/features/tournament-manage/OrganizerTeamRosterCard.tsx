import { useState } from 'react';
import {
  checkSfvPlayerAge,
  isSfvPlayerBirthYearValid,
} from '@pitcheetah/shared/domain/sfv';
import type { PrivatePlayer } from '@pitcheetah/shared/domain/types';
import { HttpApiError } from '../../api/client';
import { useOrganizerReplaceRegistrationPlayers } from '../../api/queries';
import type {
  ApiRegistrationDto,
  OrganizerTournamentDto,
} from '../../api/types';
import { AddPlayerCard } from '../../components/domain/AddPlayerCard';
import { EditablePlayerTable } from '../../components/domain/EditablePlayerTable';
import type { PlayerRowPatch } from '../../components/domain/playerRoster';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Stack,
  Text,
  useToast,
} from '../../components/ui';

export function OrganizerTeamRosterCard({
  eventId,
  tournament,
  registration,
}: {
  eventId: string;
  tournament: OrganizerTournamentDto;
  registration: ApiRegistrationDto;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const replacePlayers = useOrganizerReplaceRegistrationPlayers(
    eventId,
    tournament.id,
  );
  const [editing, setEditing] = useState(false);
  const [pendingAction, setPendingAction] = useState<
    { type: 'add' } | { type: 'save' } | { type: 'remove'; playerId: string } | null
  >(null);

  const invalidCount = registration.players.filter(
    (p) =>
      !isSfvPlayerBirthYearValid(
        checkSfvPlayerAge(
          tournament.sfvCategory,
          p.dateOfBirth,
          tournament.date,
        ),
      ),
  ).length;

  const commitRoster = (
    items: PrivatePlayer[],
    action: { type: 'add' } | { type: 'save' } | { type: 'remove'; playerId: string },
    onSuccess?: () => void,
  ) => {
    setPendingAction(action);
    replacePlayers.mutate(
      { registrationId: registration.id, items },
      {
        onSuccess: () => {
          setPendingAction(null);
          notifySuccess(t.trainerPortal.savedFeedback);
          onSuccess?.();
        },
        onError: () => setPendingAction(null),
      },
    );
  };

  const handleAdd = (player: PlayerRowPatch, onDone: () => void) => {
    const next: PrivatePlayer[] = [
      ...registration.players,
      { id: crypto.randomUUID(), ...player },
    ];
    commitRoster(next, { type: 'add' }, onDone);
  };

  const handleSave = (
    playerId: string,
    patch: PlayerRowPatch,
    onDone: () => void,
  ) => {
    const next = registration.players.map((p) =>
      p.id === playerId ? { ...p, ...patch } : p,
    );
    commitRoster(next, { type: 'save' }, onDone);
  };

  const handleRemove = (playerId: string) => {
    const next = registration.players.filter((p) => p.id !== playerId);
    commitRoster(next, { type: 'remove', playerId });
  };

  const errorMessage = replacePlayers.error
    ? replacePlayers.error instanceof HttpApiError
      ? replacePlayers.error.message
      : t.common.actionFailed
    : null;

  return (
    <Card
      tone={invalidCount > 0 ? 'highlight' : 'default'}
      data-testid={`organizer-roster-card-${registration.id}`}
    >
      <CardHeader>
        <Inline gap={2} wrap>
          <Text as="h3" size="base" weight="bold">
            {registration.teamName}
          </Text>
          {invalidCount > 0 && (
            <Badge tone="warning">
              {invalidCount} × {t.organizer.wizard.ageInvalidWarning}
            </Badge>
          )}
        </Inline>
        <Inline gap={2} align="center">
          <Badge
            tone={registration.players.length === 0 ? 'warning' : 'neutral'}
          >
            {registration.players.length} / {tournament.maxSquadSize}
          </Badge>
          <Button
            variant="secondary"
            size="sm"
            disabled={replacePlayers.isPending}
            onClick={() => setEditing((prev) => !prev)}
          >
            {editing ? t.organizer.doneEditingBtn : t.actions.edit}
          </Button>
        </Inline>
      </CardHeader>
      <CardBody compact={!editing}>
        <Stack gap={4}>
          {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}
          {registration.players.length > tournament.maxSquadSize && (
            <Alert tone="warning">{t.trainerPortal.squadOverLimit}</Alert>
          )}
          {editing && (
            <AddPlayerCard
              count={registration.players.length}
              submit={{
                label: t.actions.addPlayer,
                isPending:
                  replacePlayers.isPending && pendingAction?.type === 'add',
                onAdd: handleAdd,
              }}
            />
          )}
          <EditablePlayerTable
            players={registration.players}
            sfvContext={{
              category: tournament.sfvCategory,
              referenceDate: tournament.date,
            }}
            readOnly={!editing}
            actions={
              editing
                ? {
                    saving:
                      replacePlayers.isPending &&
                      pendingAction?.type === 'save',
                    removingPlayerId:
                      replacePlayers.isPending &&
                      pendingAction?.type === 'remove'
                        ? pendingAction.playerId
                        : undefined,
                    onSave: handleSave,
                    onRemove: handleRemove,
                  }
                : undefined
            }
          />
        </Stack>
      </CardBody>
    </Card>
  );
}
