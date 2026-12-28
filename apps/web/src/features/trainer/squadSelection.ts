import type { PrivatePlayer, SfvCategory } from '@pitcheetah/shared/domain/types';
import type { TrainerTeam } from '../../api/types';

type SquadPlayer = TrainerTeam['players'][number];

export function resolveActiveSquadTeam(
  savedTrainerTeams: TrainerTeam[],
  selectedSquadTeamId: string,
  sfvCategory: SfvCategory,
): TrainerTeam | null {
  return (
    savedTrainerTeams.find((tm) => tm.id === selectedSquadTeamId) ??
    savedTrainerTeams.find((tm) => tm.sfvCategory === sfvCategory) ??
    savedTrainerTeams[0] ??
    null
  );
}

function samePlayer(a: PrivatePlayer, b: SquadPlayer): boolean {
  return (
    a.firstName.trim().toLowerCase() === b.firstName.trim().toLowerCase() &&
    a.lastName.trim().toLowerCase() === b.lastName.trim().toLowerCase() &&
    a.dateOfBirth.trim() === b.dateOfBirth.trim()
  );
}

export function isSquadPlayerSelected(
  players: PrivatePlayer[],
  candidate: SquadPlayer,
): boolean {
  return players.some((p) => samePlayer(p, candidate));
}

export function toggleSquadPlayerSelection(
  players: PrivatePlayer[],
  candidate: SquadPlayer,
  maxSquadSize: number,
): PrivatePlayer[] | null {
  if (isSquadPlayerSelected(players, candidate)) {
    return players.filter((p) => !samePlayer(p, candidate));
  }
  if (players.length >= maxSquadSize) return null;
  const { firstName, lastName, dateOfBirth, jerseyNumber } = candidate;
  return [
    ...players,
    {
      id: crypto.randomUUID(),
      firstName,
      lastName,
      dateOfBirth,
      jerseyNumber,
    },
  ];
}
