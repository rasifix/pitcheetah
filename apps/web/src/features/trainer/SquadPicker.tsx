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
  Checkbox,
  Grid,
  Inline,
  Select,
  Stack,
  Text,
} from '../../components/ui';
import type { TrainerTeam, TrainerRegistrationEntryDto } from '../../api/types';
import {
  isSquadPlayerSelected,
  toggleSquadPlayerSelection,
} from './squadSelection';

export function SquadPicker({
  tournament,
  roster,
  savedTrainerTeams,
  squadSelection,
}: {
  tournament: TrainerRegistrationEntryDto['tournament'];
  roster: {
    players: PrivatePlayer[];
    setPlayers: React.Dispatch<React.SetStateAction<PrivatePlayer[]>>;
    setSavedFlag: (saved: boolean) => void;
  };
  savedTrainerTeams: TrainerTeam[];
  squadSelection: {
    activeSquadTeam: TrainerTeam | null;
    onSelectTeamId: (teamId: string) => void;
  };
}) {
  const { players, setPlayers, setSavedFlag } = roster;
  const { activeSquadTeam, onSelectTeamId } = squadSelection;
  const { t } = useI18n();

  const handleToggleSquadPlayer = (sp: TrainerTeam['players'][number]) => {
    const next = toggleSquadPlayerSelection(
      players,
      sp,
      tournament.maxSquadSize,
    );
    if (!next) return;
    setPlayers(next);
    setSavedFlag(false);
  };

  if (!activeSquadTeam) {
    return (
      <Alert tone="info">
        <Inline justify="between" wrap gap={2}>
          <span>{t.trainerWorkspace.pickerNoTeamsHint}</span>
          <Link to="/trainer/teams">
            <Button variant="secondary" size="sm">
              {t.trainerWorkspace.pickerManageTeamsLink}
            </Button>
          </Link>
        </Inline>
      </Alert>
    );
  }

  return (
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
            players.length >= tournament.maxSquadSize ? 'warning' : 'primary'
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
              onChange={(e) => onSelectTeamId(e.target.value)}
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
                const checked = isSquadPlayerSelected(players, sp);
                const disabled =
                  !checked && players.length >= tournament.maxSquadSize;
                const ageStatus = checkSfvPlayerAge(
                  tournament.sfvCategory,
                  sp.dateOfBirth,
                  tournament.date,
                );
                const invalid = !isSfvPlayerBirthYearValid(ageStatus);
                return (
                  <Card key={sp.id} tone={checked ? 'highlight' : 'default'}>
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

          <Inline justify="end">
            <Link to="/trainer/teams">
              <Button variant="ghost" size="sm">
                {t.trainerWorkspace.pickerManageTeamsLink}
              </Button>
            </Link>
          </Inline>
        </Stack>
      </CardBody>
    </Card>
  );
}
