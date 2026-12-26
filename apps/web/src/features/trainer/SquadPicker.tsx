import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  checkSfvPlayerAge,
  formatFullTeamName,
  isSfvPlayerBirthYearValid,
} from '@pitcheetah/shared/domain/sfv';
import type { PrivatePlayer } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Grid,
  Inline,
  Select,
  Stack,
  Text,
  Checkbox,
} from '../../components/ui';
import type { TrainerTeam, TrainerRegistrationEntryDto } from '../../api/types';
import { QuickPlayer } from './QuickPlayer';

export function SquadPicker({
  tournament,
  players,
  setPlayers,
  setSavedFlag,
  savedTrainerTeams,
  showQuickNewPlayer,
  setShowQuickNewPlayer,
}: {
  tournament: TrainerRegistrationEntryDto['tournament'];
  players: PrivatePlayer[];
  setPlayers: React.Dispatch<React.SetStateAction<PrivatePlayer[]>>;
  setSavedFlag: (saved: boolean) => void;
  savedTrainerTeams: TrainerTeam[];
  showQuickNewPlayer: boolean;
  setShowQuickNewPlayer: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { t } = useI18n();
  const [selectedSquadTeamId, setSelectedSquadTeamId] = useState<string>('');
  const activeSquadTeam =
    savedTrainerTeams.find((tm) => tm.id === selectedSquadTeamId) ??
    savedTrainerTeams.find((tm) => tm.sfvCategory === tournament.sfvCategory) ??
    savedTrainerTeams[0] ??
    null;

  function matchesSquadPlayer(sp: TrainerTeam['players'][number]) {
    return (p: PrivatePlayer) =>
      p.firstName.trim().toLowerCase() === sp.firstName.trim().toLowerCase() &&
      p.lastName.trim().toLowerCase() === sp.lastName.trim().toLowerCase() &&
      p.dateOfBirth.trim() === sp.dateOfBirth.trim();
  }

  const handleToggleSquadPlayer = (sp: TrainerTeam['players'][number]) => {
    const matches = matchesSquadPlayer(sp);
    if (players.some(matches)) {
      setPlayers((prev) => prev.filter((p) => !matches(p)));
    } else {
      if (players.length >= tournament.maxSquadSize) return;
      const { firstName, lastName, dateOfBirth, jerseyNumber } = sp;
      const player = {
        id: crypto.randomUUID(),
        firstName,
        lastName,
        dateOfBirth,
        jerseyNumber,
      };
      setPlayers((prev) => [...prev, player]);
    }
    setSavedFlag(false);
  };
  return (
    <>
      {activeSquadTeam ? (
        <Card tone="subtle" data-testid="trainer-squad-picker">
          <CardHeader>
            <Stack gap={1}>
              <Text as="h4" size="base" weight="bold">
                {t.trainerWorkspace.pickerTitle}
              </Text>
              <Text size="xs" tone="muted">
                {t.trainerWorkspace.pickerDesc}
              </Text>
            </Stack>
            <Badge
              tone={
                players.length >= tournament.maxSquadSize
                  ? 'warning'
                  : 'primary'
              }
            >
              {t.trainerWorkspace.pickerSelectedCounter
                .replace('{selected}', String(players.length))
                .replace('{max}', String(tournament.maxSquadSize))}
            </Badge>
          </CardHeader>
          <CardBody>
            <Stack gap={3}>
              {savedTrainerTeams.length > 1 && (
                <Select
                  size="sm"
                  label={t.trainerWorkspace.pickerTeamSelectLabel}
                  value={activeSquadTeam.id}
                  onChange={(e) => setSelectedSquadTeamId(e.target.value)}
                >
                  {savedTrainerTeams.map((tm) => (
                    <option key={tm.id} value={tm.id}>
                      {formatFullTeamName(tm.clubName, tm.teamSuffix)} (
                      {t.categories[tm.sfvCategory]} · {tm.players.length})
                    </option>
                  ))}
                </Select>
              )}

              {players.length >= tournament.maxSquadSize && (
                <Alert tone="info">
                  {t.trainerWorkspace.pickerMaxReachedNote.replace(
                    '{max}',
                    String(tournament.maxSquadSize),
                  )}
                </Alert>
              )}

              {activeSquadTeam.players.length === 0 ? (
                <Text size="xs" tone="muted">
                  {t.trainerWorkspace.noSquadPlayersYet}
                </Text>
              ) : (
                <Grid columns={2} gap={2}>
                  {activeSquadTeam.players.map((sp) => {
                    const checked = players.some(matchesSquadPlayer(sp));
                    const disabled =
                      !checked && players.length >= tournament.maxSquadSize;
                    const ageStatus = checkSfvPlayerAge(
                      tournament.sfvCategory,
                      sp.dateOfBirth,
                      tournament.date,
                    );
                    const invalid = !isSfvPlayerBirthYearValid(ageStatus);
                    return (
                      <Card
                        key={sp.id}
                        tone={checked ? 'highlight' : 'default'}
                      >
                        <CardBody compact>
                          <Inline justify="between" gap={2} wrap>
                            <Checkbox
                              checked={checked}
                              disabled={disabled}
                              label={`#${sp.jerseyNumber} ${sp.firstName} ${sp.lastName}`}
                              description={sp.dateOfBirth}
                              onChange={() => handleToggleSquadPlayer(sp)}
                            />
                            {invalid && (
                              <Badge tone="warning">
                                {t.organizer.wizard.ageInvalidWarning}
                              </Badge>
                            )}
                          </Inline>
                        </CardBody>
                      </Card>
                    );
                  })}
                </Grid>
              )}

              <Inline justify="between" wrap gap={2}>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowQuickNewPlayer((prev) => !prev)}
                >
                  {t.trainerWorkspace.pickerAddNewToggle}
                </Button>
                <Link to="/trainer">
                  <Button variant="ghost" size="sm">
                    {t.trainerWorkspace.pickerManageTeamsLink}
                  </Button>
                </Link>
              </Inline>

              {showQuickNewPlayer && (
                <QuickPlayer
                  players={players}
                  activeSquadTeam={activeSquadTeam}
                  setPlayers={setPlayers}
                  setSavedFlag={setSavedFlag}
                  setShowQuickNewPlayer={setShowQuickNewPlayer}
                />
              )}
            </Stack>
          </CardBody>
        </Card>
      ) : (
        <>
          <Alert tone="info">
            <Inline justify="between" wrap gap={2}>
              <span>{t.trainerWorkspace.pickerNoTeamsHint}</span>
              <Link to="/trainer">
                <Button variant="secondary" size="sm">
                  {t.trainerWorkspace.pickerManageTeamsLink}
                </Button>
              </Link>
            </Inline>
          </Alert>

          {showQuickNewPlayer && (
            <QuickPlayer
              players={players}
              activeSquadTeam={activeSquadTeam}
              setPlayers={setPlayers}
              setSavedFlag={setSavedFlag}
              setShowQuickNewPlayer={setShowQuickNewPlayer}
            />
          )}
        </>
      )}
    </>
  );
}
