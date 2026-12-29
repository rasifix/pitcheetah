import { useState } from 'react';
import {
  checkSfvPlayerAge,
  isSfvPlayerBirthYearValid,
} from '@pitcheetah/shared/domain/sfv';
import type { PrivatePlayer } from '@pitcheetah/shared/domain/types';
import {
  FIELD_MAX_LENGTH,
  isValidIsoDate,
  isValidPersonName,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import { useOrganizerReplaceRegistrationPlayers } from '../../api/queries';
import type { ApiRegistrationDto, OrganizerTournamentDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Grid,
  Inline,
  Input,
  Modal,
  Stack,
  Text,
  useToast,
} from '../../components/ui';

interface DraftPlayer {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  jerseyNumber: string;
}

function toDraft(p: PrivatePlayer): DraftPlayer {
  return {
    id: p.id,
    firstName: p.firstName,
    lastName: p.lastName,
    dateOfBirth: p.dateOfBirth,
    jerseyNumber: String(p.jerseyNumber),
  };
}

function isDraftValid(p: DraftPlayer): boolean {
  const num = Number(p.jerseyNumber);
  return (
    isValidPersonName(p.firstName, FIELD_MAX_LENGTH.playerNamePart) &&
    isValidPersonName(p.lastName, FIELD_MAX_LENGTH.playerNamePart) &&
    isValidIsoDate(p.dateOfBirth) &&
    Number.isInteger(num) &&
    num >= 1 &&
    num <= 99
  );
}

function areDraftPlayersEqual(
  rows: DraftPlayer[],
  baseline: PrivatePlayer[],
): boolean {
  if (rows.length !== baseline.length) return false;
  return rows.every((row, idx) => {
    const orig = baseline[idx];
    return (
      orig !== undefined &&
      row.id === orig.id &&
      row.firstName.trim() === orig.firstName &&
      row.lastName.trim() === orig.lastName &&
      row.dateOfBirth === orig.dateOfBirth &&
      Number(row.jerseyNumber) === orig.jerseyNumber
    );
  });
}

export function OrganizerPlayerListModal({
  eventId,
  tournament,
  registration,
  onClose,
}: {
  eventId: string;
  tournament: OrganizerTournamentDto;
  registration: ApiRegistrationDto;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const replacePlayers = useOrganizerReplaceRegistrationPlayers(
    eventId,
    tournament.id,
  );
  const [rows, setRows] = useState<DraftPlayer[]>(() =>
    registration.players.map(toDraft),
  );

  const allValid = rows.every(isDraftValid);
  const isDirty = !areDraftPlayersEqual(rows, registration.players);
  const canSave = allValid && isDirty && !replacePlayers.isPending;

  const updateRow = (
    idx: number,
    key: keyof Omit<DraftPlayer, 'id'>,
    value: string,
  ) => {
    setRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [key]: value } : row)),
    );
  };

  const addRow = () => {
    const nextNum = rows.length + 1;
    setRows((prev) => [
      ...prev,
      {
        id: `org-pl-${Date.now()}-${prev.length}`,
        firstName: '',
        lastName: '',
        dateOfBirth: '',
        jerseyNumber: String(Math.min(99, nextNum)),
      },
    ]);
  };

  const removeRow = (idx: number) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    if (!canSave) return;
    const items: PrivatePlayer[] = rows.map((row) => ({
      id: row.id,
      firstName: row.firstName.trim(),
      lastName: row.lastName.trim(),
      dateOfBirth: row.dateOfBirth,
      jerseyNumber: Number(row.jerseyNumber),
    }));
    replacePlayers.mutate(
      { registrationId: registration.id, items },
      {
        onSuccess: () => {
          notifySuccess(t.trainerPortal.savedFeedback);
          onClose();
        },
      },
    );
  };

  return (
    <Modal
      open
      busy={replacePlayers.isPending}
      title={`${t.organizer.editPlayerListBtn} — ${registration.teamName}`}
      closeLabel={t.actions.close}
      onClose={onClose}
      footer={
        <Inline gap={2} justify="end">
          <Button
            variant="secondary"
            size="sm"
            disabled={replacePlayers.isPending}
            onClick={onClose}
          >
            {t.actions.cancel}
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={replacePlayers.isPending}
            disabled={!canSave}
            onClick={handleSave}
          >
            {t.actions.savePlayerList}
          </Button>
        </Inline>
      }
    >
      <Stack gap={3}>
        {replacePlayers.error && (
          <Alert tone="danger">
            {replacePlayers.error instanceof HttpApiError
              ? replacePlayers.error.message
              : t.common.actionFailed}
          </Alert>
        )}

        {rows.length > tournament.maxSquadSize && (
          <Alert tone="warning">{t.trainerPortal.squadOverLimit}</Alert>
        )}

        {rows.map((row, idx) => {
          const ageStatus = isValidIsoDate(row.dateOfBirth)
            ? checkSfvPlayerAge(
                tournament.sfvCategory,
                row.dateOfBirth,
                tournament.date,
              )
            : null;
          return (
            <Stack key={row.id} gap={2}>
              <Grid columns={4} gap={2}>
                <Input
                  size="sm"
                  label={t.fields.firstName}
                  maxLength={FIELD_MAX_LENGTH.playerNamePart}
                  value={row.firstName}
                  onChange={(e) => updateRow(idx, 'firstName', e.target.value)}
                  required
                />
                <Input
                  size="sm"
                  label={t.fields.lastName}
                  maxLength={FIELD_MAX_LENGTH.playerNamePart}
                  value={row.lastName}
                  onChange={(e) => updateRow(idx, 'lastName', e.target.value)}
                  required
                />
                <Input
                  size="sm"
                  type="date"
                  label={t.fields.dateOfBirth}
                  value={row.dateOfBirth}
                  onChange={(e) =>
                    updateRow(idx, 'dateOfBirth', e.target.value)
                  }
                  required
                />
                <Input
                  size="sm"
                  type="number"
                  min={1}
                  max={99}
                  label={t.fields.jerseyNumber}
                  value={row.jerseyNumber}
                  onChange={(e) =>
                    updateRow(idx, 'jerseyNumber', e.target.value)
                  }
                  required
                />
              </Grid>
              <Inline justify="between" align="center">
                {ageStatus && !isSfvPlayerBirthYearValid(ageStatus) ? (
                  <Badge tone="warning">
                    {t.organizer.wizard.ageInvalidWarning}
                  </Badge>
                ) : (
                  <span />
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={replacePlayers.isPending}
                  onClick={() => removeRow(idx)}
                >
                  {t.actions.remove}
                </Button>
              </Inline>
            </Stack>
          );
        })}

        {rows.length === 0 && (
          <Text size="sm" tone="muted">
            —
          </Text>
        )}

        <Inline justify="start">
          <Button
            variant="secondary"
            size="sm"
            disabled={replacePlayers.isPending}
            onClick={addRow}
          >
            {t.actions.addPlayer}
          </Button>
        </Inline>
      </Stack>
    </Modal>
  );
}
