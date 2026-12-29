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
  const [players, setPlayers] = useState<PrivatePlayer[]>(registration.players);
  const [savedFlag, setSavedFlag] = useState(false);
  const [selectedSquadTeamId, setSelectedSquadTeamId] = useState<string>('');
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
  const hasInvalidBirthYear = players.some(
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

  const handleSavePlayers = async () => {
    if (hasIncompleteRow || !isDirty) return;
    setErrorMessage(null);
    try {
      await replacePlayers.mutateAsync(players);
      setSavedFlag(true);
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
          <Badge tone={players.length === 0 ? 'warning' : 'neutral'}>
            {players.length} / {tournament.maxSquadSize}{' '}
            {t.trainerPortal.squadCount}
          </Badge>
        </Inline>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          {players.length === 0 && !tournamentStarted && (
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
          {players.length > tournament.maxSquadSize && (
            <Alert tone="warning">{t.trainerPortal.squadOverLimit}</Alert>
          )}
          {tournamentStarted && (
            <Alert tone="warning">{t.trainerPortal.lockedAfterKickoff}</Alert>
          )}
          {!tournamentStarted && (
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
          {players.length > 0 && (
            <TournamentPlayerTable
              tournament={tournament}
              players={players}
              setPlayers={setPlayers}
              setSavedFlag={setSavedFlag}
              tournamentStarted={tournamentStarted}
            />
          )}
          {hasIncompleteRow && !tournamentStarted && (
            <Alert tone="warning">
              {t.trainerPortal.incompletePlayersWarning}
            </Alert>
          )}
          {!tournamentStarted && (
            <Inline justify="between" align="center">
              {savedFlag ? (
                <Badge tone="success">{t.trainerPortal.savedFeedback}</Badge>
              ) : (
                <span />
              )}
              <Button
                variant="primary"
                loading={replacePlayers.isPending}
                disabled={
                  hasIncompleteRow || !isDirty || replacePlayers.isPending
                }
                onClick={handleSavePlayers}
              >
                {t.actions.savePlayerList}
              </Button>
            </Inline>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
