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
} from '../../components/ui';
import type { TrainerTeam, TrainerRegistrationEntryDto } from '../../api/types';
import { SquadPicker } from './SquadPicker';
import { TournamentPlayerTable } from './TournamentPlayerTable';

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
  const { event, tournament, registration } = activeEntry;
  const replacePlayers = useReplaceRegistrationPlayers(registration.id);
  const [players, setPlayers] = useState<PrivatePlayer[]>(registration.players);
  const [savedFlag, setSavedFlag] = useState(false);
  const [showQuickNewPlayer, setShowQuickNewPlayer] = useState(false);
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

  const handleSavePlayers = async () => {
    if (hasIncompleteRow) return;
    setErrorMessage(null);
    try {
      await replacePlayers.mutateAsync(players);
      setSavedFlag(true);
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
        {!tournamentStarted && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowQuickNewPlayer(true)}
          >
            {t.actions.addPlayer}
          </Button>
        )}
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
              {t.organizer.wizard.allowedBirthYearsLabel} ({t.categories[tournament.sfvCategory]}{' '}
              · {allowedBirthYears.seasonLabel}):
            </strong>{' '}
            {allowedBirthYears.allowedSummary} ·{' '}
            {t.trainerPortal.privacyBanner} ({purgeDate})
          </Alert>
          {hasInvalidBirthYear && (
            <Alert tone="warning">{t.organizer.wizard.birthYearWarningBanner}</Alert>
          )}
          {players.length > tournament.maxSquadSize && (
            <Alert tone="warning">{t.trainerPortal.squadOverLimit}</Alert>
          )}
          {tournamentStarted && (
            <Alert tone="warning">{t.trainerPortal.lockedAfterKickoff}</Alert>
          )}
          {!tournamentStarted && (
            <SquadPicker
              tournament={tournament}
              players={players}
              setPlayers={setPlayers}
              setSavedFlag={setSavedFlag}
              savedTrainerTeams={savedTrainerTeams}
              showQuickNewPlayer={showQuickNewPlayer}
              setShowQuickNewPlayer={setShowQuickNewPlayer}
            />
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
                disabled={hasIncompleteRow || replacePlayers.isPending}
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
