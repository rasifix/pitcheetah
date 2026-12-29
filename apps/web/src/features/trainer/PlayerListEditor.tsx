import { useState } from 'react';
import {
  checkSfvPlayerAge,
  getSfvAllowedBirthYears,
  isSfvPlayerBirthYearValid,
} from '@pitcheetah/shared/domain/sfv';
import { getEventDataPurgeDate } from '@pitcheetah/shared/domain/retention';
import type { PrivatePlayer } from '@pitcheetah/shared/domain/types';
import { HttpApiError } from '../../api/client';
import { useReplaceRegistrationPlayers } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Inline,
  Stack,
  Text,
  useToast,
} from '../../components/ui';
import type { TrainerTeam, TrainerRegistrationEntryDto } from '../../api/types';
import { QuickPlayer } from './QuickPlayer';
import { SquadPicker } from './SquadPicker';
import { resolveActiveSquadTeam } from './squadSelection';
import { TournamentPlayerTable } from './TournamentPlayerTable';

function arePlayerListsEqual(
  a: PrivatePlayer[],
  b: PrivatePlayer[],
): boolean {
  if (a.length !== b.length) return false;
  return a.every((p, idx) => {
    const other = b[idx];
    return (
      other !== undefined &&
      p.id === other.id &&
      p.firstName.trim() === other.firstName &&
      p.lastName.trim() === other.lastName &&
      p.dateOfBirth === other.dateOfBirth &&
      p.jerseyNumber === other.jerseyNumber
    );
  });
}

export function PlayerListEditor({
  activeEntry,
  tournamentStarted,
  setErrorMessage,
  savedTrainerTeams,
}: {
  activeEntry: TrainerRegistrationEntryDto;
  tournamentStarted: boolean;
  setErrorMessage: (message: string | null) => void;
  savedTrainerTeams: TrainerTeam[];
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const { event, tournament, registration } = activeEntry;
  const replacePlayers = useReplaceRegistrationPlayers(registration.id);
  const [editing, setEditing] = useState(false);
  const [players, setPlayers] = useState<PrivatePlayer[]>(registration.players);
  const [savedFlag, setSavedFlag] = useState(false);
  const [selectedSquadTeamId, setSelectedSquadTeamId] = useState<string>('');
  const isEditing = !tournamentStarted && editing;
  const visiblePlayers = isEditing ? players : registration.players;
  const activeSquadTeam = resolveActiveSquadTeam(
    savedTrainerTeams,
    selectedSquadTeamId,
    tournament.sfvCategory,
  );
  const purgeDate = getEventDataPurgeDate(event.endDate);
  const allowedBirthYears = getSfvAllowedBirthYears(
    tournament.sfvCategory,
    tournament.date,
  );
  const hasInvalidBirthYear = visiblePlayers.some(
    (p) =>
      p.dateOfBirth.trim() !== '' &&
      !isSfvPlayerBirthYearValid(
        checkSfvPlayerAge(
          tournament.sfvCategory,
          p.dateOfBirth,
          tournament.date,
        ),
      ),
  );

  const hasIncompleteRow = players.some(
    (p) => !p.firstName.trim() || !p.lastName.trim() || !p.dateOfBirth.trim(),
  );
  const isDirty = !arePlayerListsEqual(players, registration.players);

  const handleStartEdit = () => {
    setPlayers(registration.players);
    setSavedFlag(false);
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setPlayers(registration.players);
    setEditing(false);
  };

  const handleSavePlayers = async () => {
    if (hasIncompleteRow || !isDirty) return;
    setErrorMessage(null);
    try {
      await replacePlayers.mutateAsync(players);
      setSavedFlag(true);
      setEditing(false);
      notifySuccess(t.trainerPortal.savedFeedback);
    } catch (err) {
      setErrorMessage(
        err instanceof HttpApiError
          ? err.message
          : t.trainerPortal.playersSaveFailed,
      );
    }
  };

  return (
    <Card>
      <CardHeader>
        <Inline gap={2} wrap>
          <Text as="h3" size="base" weight="bold">
            {t.trainerPortal.playerListHeading}
          </Text>
          <Badge tone={visiblePlayers.length === 0 ? 'warning' : 'neutral'}>
            {visiblePlayers.length} / {tournament.maxSquadSize}{' '}
            {t.trainerPortal.squadCount}
          </Badge>
          {savedFlag && !isEditing && (
            <Badge tone="success">{t.trainerPortal.savedFeedback}</Badge>
          )}
        </Inline>
        {!tournamentStarted && !isEditing && (
          <Button variant="secondary" size="sm" onClick={handleStartEdit}>
            {t.actions.edit}
          </Button>
        )}
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          {visiblePlayers.length === 0 && !tournamentStarted && (
            <Alert tone="warning">
              {t.trainerPortal.playerListMissingWarning}
            </Alert>
          )}
          <Alert tone="info">
            <strong>
              {t.organizer.wizard.allowedBirthYearsLabel} (
              {t.categories[tournament.sfvCategory]} ·{' '}
              {allowedBirthYears.seasonLabel}):
            </strong>{' '}
            {allowedBirthYears.allowedSummary} · {t.trainerPortal.privacyBanner}{' '}
            ({purgeDate})
          </Alert>
          {hasInvalidBirthYear && (
            <Alert tone="warning">
              {t.organizer.wizard.birthYearWarningBanner}
            </Alert>
          )}
          {visiblePlayers.length > tournament.maxSquadSize && (
            <Alert tone="warning">{t.trainerPortal.squadOverLimit}</Alert>
          )}
          {tournamentStarted && (
            <Alert tone="warning">{t.trainerPortal.lockedAfterKickoff}</Alert>
          )}
          {isEditing && (
            <>
              <SquadPicker
                tournament={tournament}
                roster={{ players, setPlayers, setSavedFlag }}
                savedTrainerTeams={savedTrainerTeams}
                squadSelection={{
                  activeSquadTeam,
                  onSelectTeamId: setSelectedSquadTeamId,
                }}
              />
              <QuickPlayer
                players={players}
                activeSquadTeam={activeSquadTeam}
                setPlayers={setPlayers}
                setSavedFlag={setSavedFlag}
              />
            </>
          )}
          {visiblePlayers.length > 0 && (
            <TournamentPlayerTable
              tournament={tournament}
              players={visiblePlayers}
              setPlayers={setPlayers}
              setSavedFlag={setSavedFlag}
              tournamentStarted={!isEditing}
            />
          )}
          {hasIncompleteRow && isEditing && (
            <Alert tone="warning">
              {t.trainerPortal.incompletePlayersWarning}
            </Alert>
          )}
        </Stack>
      </CardBody>
      {isEditing && (
        <CardFooter>
          <Inline justify="end" gap={2}>
            <Button
              variant="secondary"
              size="sm"
              disabled={replacePlayers.isPending}
              onClick={handleCancelEdit}
            >
              {t.actions.cancel}
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={replacePlayers.isPending}
              disabled={
                hasIncompleteRow || !isDirty || replacePlayers.isPending
              }
              onClick={handleSavePlayers}
            >
              {t.actions.savePlayerList}
            </Button>
          </Inline>
        </CardFooter>
      )}
    </Card>
  );
}
