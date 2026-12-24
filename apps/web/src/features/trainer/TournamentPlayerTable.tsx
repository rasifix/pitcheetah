import {
  checkSfvPlayerAge,
  isSfvPlayerBirthYearValid,
} from '@pitcheetah/shared/domain/sfv';
import type { PrivatePlayer } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { Badge, Button, Input, Table, Text } from '../../components/ui';
import type { TableColumn } from '../../components/ui';
import type { TrainerRegistrationEntryDto } from '../../api/types';
import playerTableStyles from './PlayerTable.module.css';
import { AgeStatus } from './AgeStatus';

export function TournamentPlayerTable({
  tournament,
  players,
  setPlayers,
  setSavedFlag,
  tournamentStarted,
}: {
  tournament: TrainerRegistrationEntryDto['tournament'];
  players: PrivatePlayer[];
  setPlayers: React.Dispatch<React.SetStateAction<PrivatePlayer[]>>;
  setSavedFlag: (saved: boolean) => void;
  tournamentStarted: boolean;
}) {
  const { t, s2 } = useI18n();
  const playerColumns: TableColumn<PrivatePlayer>[] = [
    {
      key: 'jersey',
      header: s2.trainerPortal.jerseyNumber,
      render: (player) =>
        tournamentStarted ? (
          <Badge tone="neutral">#{player.jerseyNumber}</Badge>
        ) : (
          <div className={playerTableStyles.jerseyInput}>
            <Input
              size="sm"
              type="number"
              min={1}
              max={99}
              aria-label={s2.trainerPortal.jerseyNumber}
              value={player.jerseyNumber}
              onChange={(e) => {
                const jerseyNumber = Number.parseInt(e.target.value, 10) || 1;
                setPlayers((prev) =>
                  prev.map((p) =>
                    p.id === player.id
                      ? {
                          ...p,
                          jerseyNumber,
                        }
                      : p,
                  ),
                );
                setSavedFlag(false);
              }}
            />
          </div>
        ),
    },
    {
      key: 'name',
      header: t.desk.playerNameHeader,
      render: (player) => (
        <Text as="span" size="sm" weight="semibold">
          {player.firstName} {player.lastName}
        </Text>
      ),
    },
    {
      key: 'dob',
      header: s2.trainerPortal.dateOfBirth,
      numeric: true,
      render: (player) => (
        <Text as="span" size="sm" tabular>
          {player.dateOfBirth}
        </Text>
      ),
    },
    {
      key: 'sfv',
      header: 'SFV',
      render: (player) => {
        const ageStatus = player.dateOfBirth
          ? checkSfvPlayerAge(
              tournament.sfvCategory,
              player.dateOfBirth,
              tournament.date,
            )
          : null;
        return ageStatus ? <AgeStatus status={ageStatus} /> : null;
      },
    },
    ...(!tournamentStarted
      ? [
          {
            key: 'actions',
            header: '',
            numeric: true,
            render: (player: PrivatePlayer) => (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setPlayers((prev) => prev.filter((p) => p.id !== player.id));
                  setSavedFlag(false);
                }}
              >
                {s2.trainerPortal.remove}
              </Button>
            ),
          },
        ]
      : []),
  ];
  return (
    <div data-testid="tournament-player-list-table">
      <Table
        columns={playerColumns}
        rows={players}
        rowKey={(player) => player.id}
        isRowHighlighted={(player) =>
          Boolean(player.dateOfBirth) &&
          !isSfvPlayerBirthYearValid(
            checkSfvPlayerAge(
              tournament.sfvCategory,
              player.dateOfBirth,
              tournament.date,
            ),
          )
        }
      />
    </div>
  );
}
