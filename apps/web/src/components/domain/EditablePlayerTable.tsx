import { useState } from 'react';
import {
  checkSfvPlayerAge,
  isSfvPlayerBirthYearValid,
} from '@pitcheetah/shared/domain/sfv';
import type { SfvCategory } from '@pitcheetah/shared/domain/types';
import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Input,
  Stack,
  Table,
  Text,
} from '../ui';
import type { TableColumn } from '../ui';
import { PlayerAgeStatus } from './PlayerAgeStatus';
import {
  findDuplicateJerseyNumbers,
  isValidPlayerDraft,
  parseJerseyNumber,
  type EditablePlayerRow,
  type PlayerRowPatch,
} from './playerRoster';
import styles from './EditablePlayerTable.module.css';

export interface PlayerTableSfvContext {
  category: SfvCategory;
  referenceDate?: string;
}

export interface PlayerTableActions {
  saving?: boolean;
  removingPlayerId?: string;
  onSave: (
    playerId: string,
    patch: PlayerRowPatch,
    onDone: () => void,
  ) => void;
  onRemove: (playerId: string) => void;
}

export function EditablePlayerTable({
  players,
  sfvContext,
  emptyText,
  readOnly = false,
  actions,
}: {
  players: EditablePlayerRow[];
  sfvContext: PlayerTableSfvContext;
  emptyText?: string;
  readOnly?: boolean;
  actions?: PlayerTableActions;
}) {
  const { t } = useI18n();
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editDob, setEditDob] = useState('');
  const [editJersey, setEditJersey] = useState('');

  const duplicateJerseys = findDuplicateJerseyNumbers(players);

  const startEdit = (p: EditablePlayerRow) => {
    setEditingPlayerId(p.id);
    setEditFirstName(p.firstName);
    setEditLastName(p.lastName);
    setEditDob(p.dateOfBirth);
    setEditJersey(String(p.jerseyNumber));
  };

  const handleSave = (p: EditablePlayerRow) => {
    if (!actions || !editingPlayerId) return;
    if (
      !isValidPlayerDraft({
        firstName: editFirstName,
        lastName: editLastName,
        dateOfBirth: editDob,
        jerseyNumber: editJersey,
        allowEmptyJersey: false,
      })
    ) {
      return;
    }
    actions.onSave(
      editingPlayerId,
      {
        firstName: editFirstName.trim(),
        lastName: editLastName.trim(),
        dateOfBirth: editDob.trim(),
        jerseyNumber: parseJerseyNumber(editJersey, p.jerseyNumber),
      },
      () => setEditingPlayerId(null),
    );
  };

  const canEdit = !readOnly && Boolean(actions);
  const columns: TableColumn<EditablePlayerRow>[] = [
    {
      key: 'jersey',
      header: t.fields.jerseyNumber,
      render: (p) =>
        canEdit && editingPlayerId === p.id ? (
          <div className={styles.jerseyInput}>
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
        canEdit && editingPlayerId === p.id ? (
          <div className={styles.nameEditPair}>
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
        canEdit && editingPlayerId === p.id ? (
          <div className={styles.dobInput}>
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
        const dob =
          canEdit && editingPlayerId === p.id ? editDob : p.dateOfBirth;
        if (!dob) return null;
        const ageStatus = checkSfvPlayerAge(
          sfvContext.category,
          dob,
          sfvContext.referenceDate,
        );
        return <PlayerAgeStatus status={ageStatus} />;
      },
    },
    ...(canEdit
      ? [
          {
            key: 'actions',
            header: '',
            align: 'right' as const,
            render: (p: EditablePlayerRow) => {
              if (editingPlayerId === p.id) {
                const valid = isValidPlayerDraft({
                  firstName: editFirstName,
                  lastName: editLastName,
                  dateOfBirth: editDob,
                  jerseyNumber: editJersey,
                  allowEmptyJersey: false,
                });
                const isDirty =
                  editFirstName.trim() !== p.firstName ||
                  editLastName.trim() !== p.lastName ||
                  editDob.trim() !== p.dateOfBirth ||
                  parseJerseyNumber(editJersey, p.jerseyNumber) !==
                    p.jerseyNumber;
                return (
                  <div className={styles.actions}>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={actions?.saving}
                      onClick={() => setEditingPlayerId(null)}
                    >
                      {t.actions.cancel}
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!valid || !isDirty || actions?.saving}
                      loading={actions?.saving}
                      onClick={() => handleSave(p)}
                    >
                      {t.actions.save}
                    </Button>
                  </div>
                );
              }
              return (
                <div className={styles.actions}>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={Boolean(actions?.removingPlayerId)}
                    onClick={() => startEdit(p)}
                  >
                    {t.actions.edit}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    loading={actions?.removingPlayerId === p.id}
                    disabled={Boolean(actions?.removingPlayerId)}
                    onClick={() => actions?.onRemove(p.id)}
                  >
                    {t.actions.remove}
                  </Button>
                </div>
              );
            },
          },
        ]
      : []),
  ];

  return (
    <Stack gap={3}>
      {duplicateJerseys.length > 0 && (
        <Alert tone="warning">
          {t.common.duplicateJerseyWarning.replace(
            '{numbers}',
            duplicateJerseys.map((n) => `#${n}`).join(', '),
          )}
        </Alert>
      )}
      {players.length === 0 ? (
        <Text size="sm" tone="muted">
          {emptyText ?? '—'}
        </Text>
      ) : (
        <Table
          columns={columns}
          rows={players}
          rowKey={(p) => p.id}
          isRowFocused={
            canEdit ? (p) => editingPlayerId === p.id : undefined
          }
          onCancelFocus={canEdit ? () => setEditingPlayerId(null) : undefined}
          isRowHighlighted={(p) =>
            Boolean(p.dateOfBirth) &&
            !isSfvPlayerBirthYearValid(
              checkSfvPlayerAge(
                sfvContext.category,
                p.dateOfBirth,
                sfvContext.referenceDate,
              ),
            )
          }
        />
      )}
    </Stack>
  );
}
