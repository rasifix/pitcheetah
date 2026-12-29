import { useState } from 'react';
import {
  checkSfvPlayerAge,
  isSfvPlayerBirthYearValid,
} from '@pitcheetah/shared/domain/sfv';
import {
  FIELD_MAX_LENGTH,
  isValidIsoDate,
  isValidPersonName,
} from '@pitcheetah/shared/domain/validation';
import type { TrainerSquadPlayer } from '@pitcheetah/shared/domain/types';
import { useRemoveSquadPlayer, useUpdateSquadPlayer } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Badge, Button, Input, Table, Text, useToast } from '../../components/ui';
import type { TableColumn } from '../../components/ui';
import type { TrainerTeam } from '../../api/types';
import playerTableStyles from './PlayerTable.module.css';
import { AgeStatus } from './AgeStatus';

export function MasterSquadTable({ tm }: { tm: TrainerTeam }) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const updatePlayer = useUpdateSquadPlayer();
  const removePlayer = useRemoveSquadPlayer();
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editDob, setEditDob] = useState('');
  const [editJersey, setEditJersey] = useState('');
  const handleStartEditPlayer = (p: TrainerSquadPlayer) => {
    setEditingPlayerId(p.id);
    setEditFirstName(p.firstName);
    setEditLastName(p.lastName);
    setEditDob(p.dateOfBirth);
    setEditJersey(String(p.jerseyNumber));
  };

  const handleSaveEditPlayer = () => {
    if (!editingPlayerId) return;
    if (
      !isValidPersonName(editFirstName, FIELD_MAX_LENGTH.playerNamePart) ||
      !isValidPersonName(editLastName, FIELD_MAX_LENGTH.playerNamePart) ||
      !isValidIsoDate(editDob)
    ) {
      return;
    }
    updatePlayer.mutate(
      {
        teamId: tm.id,
        playerId: editingPlayerId,
        patch: {
          firstName: editFirstName.trim(),
          lastName: editLastName.trim(),
          dateOfBirth: editDob.trim(),
          jerseyNumber: Math.max(1, Number.parseInt(editJersey, 10) || 1),
        },
      },
      {
        onSuccess: () => {
          setEditingPlayerId(null);
          notifySuccess(t.common.changesSaved);
        },
      },
    );
  };

  const squadColumns: TableColumn<TrainerSquadPlayer>[] = [
    {
      key: 'jersey',
      header: t.fields.jerseyNumber,
      render: (p) =>
        editingPlayerId === p.id ? (
          <div className={playerTableStyles.jerseyInput}>
            <Input
              size="sm"
              type="number"
              min={1}
              max={99}
              aria-label={t.fields.jerseyNumber}
              value={editJersey}
              onChange={(e) => setEditJersey(e.target.value)}
              required
            />
          </div>
        ) : (
          <Badge tone="neutral">#{p.jerseyNumber}</Badge>
        ),
    },
    {
      key: 'name',
      header: t.desk.playerNameHeader,
      render: (p) =>
        editingPlayerId === p.id ? (
          <div className={playerTableStyles.nameEditPair}>
            <Input
              size="sm"
              aria-label={t.fields.firstName}
              maxLength={FIELD_MAX_LENGTH.playerNamePart}
              value={editFirstName}
              onChange={(e) => setEditFirstName(e.target.value)}
              required
            />
            <Input
              size="sm"
              aria-label={t.fields.lastName}
              maxLength={FIELD_MAX_LENGTH.playerNamePart}
              value={editLastName}
              onChange={(e) => setEditLastName(e.target.value)}
              required
            />
          </div>
        ) : (
          <Text size="sm" weight="semibold">
            {p.firstName} {p.lastName}
          </Text>
        ),
    },
    {
      key: 'dob',
      header: t.fields.dateOfBirth,
      numeric: true,
      render: (p) =>
        editingPlayerId === p.id ? (
          <div className={playerTableStyles.dobInput}>
            <Input
              size="sm"
              type="date"
              aria-label={t.fields.dateOfBirth}
              value={editDob}
              onChange={(e) => setEditDob(e.target.value)}
              required
            />
          </div>
        ) : (
          p.dateOfBirth
        ),
    },
    {
      key: 'sfv',
      header: 'SFV',
      render: (p) => {
        const ageStatus = checkSfvPlayerAge(
          tm.sfvCategory,
          editingPlayerId === p.id ? editDob : p.dateOfBirth,
        );
        return <AgeStatus status={ageStatus} />;
      },
    },
    {
      key: 'actions',
      header: '',
      numeric: true,
      render: (p) =>
        editingPlayerId === p.id ? (
          <div className={playerTableStyles.actions}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditingPlayerId(null)}
            >
              {t.actions.cancel}
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={
                !isValidPersonName(editFirstName, FIELD_MAX_LENGTH.playerNamePart) ||
                !isValidPersonName(editLastName, FIELD_MAX_LENGTH.playerNamePart) ||
                !isValidIsoDate(editDob) ||
                (editFirstName.trim() === p.firstName &&
                  editLastName.trim() === p.lastName &&
                  editDob.trim() === p.dateOfBirth &&
                  Math.max(1, Number.parseInt(editJersey, 10) || 1) ===
                    p.jerseyNumber)
              }
              loading={updatePlayer.isPending}
              onClick={handleSaveEditPlayer}
            >
              {t.actions.save}
            </Button>
          </div>
        ) : (
          <div className={playerTableStyles.actions}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleStartEditPlayer(p)}
            >
              {t.actions.edit}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              loading={removePlayer.isPending && removePlayer.variables.playerId === p.id}
              disabled={removePlayer.isPending}
              onClick={() =>
                removePlayer.mutate(
                  {
                    teamId: tm.id,
                    playerId: p.id,
                  },
                  { onSuccess: () => notifySuccess(t.common.changesSaved) },
                )
              }
            >
              {t.actions.remove}
            </Button>
          </div>
        ),
    },
  ];
  return (
    <>
      {updatePlayer.error && <Alert tone="danger">{updatePlayer.error.message}</Alert>}
      {removePlayer.error && <Alert tone="danger">{removePlayer.error.message}</Alert>}
          {tm.players.length === 0 ? (
        <Text size="sm" tone="muted">
          {t.trainerWorkspace.noSquadPlayersYet}
        </Text>
      ) : (
        <Table
          columns={squadColumns}
          rows={tm.players}
          rowKey={(p) => p.id}
          isRowFocused={(p) => editingPlayerId === p.id}
          onCancelFocus={() => setEditingPlayerId(null)}
          isRowHighlighted={(p) =>
            !isSfvPlayerBirthYearValid(
              checkSfvPlayerAge(tm.sfvCategory, p.dateOfBirth),
            )
          }
        />
      )}
    </>
  );
}
