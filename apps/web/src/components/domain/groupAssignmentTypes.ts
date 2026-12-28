import type { Group, Team } from '@pitcheetah/shared/domain/types';

export interface GroupBoardData {
  tournamentId: string;
  groupCount: number;
  groups: Group[];
  teams: Array<Pick<Team, 'id' | 'name' | 'clubName' | 'groupId'>>;
}

export interface GroupAssignmentBoardProps {
  board: GroupBoardData;
  locked: boolean;
  onMoveTeam: (teamId: string, targetGroupId: string, targetIndex?: number) => void;
  onSwapTeams: (teamIdA: string, teamIdB: string) => void;
}

export interface CardHoverState {
  teamId: string;
  groupId: string;
  mode: 'BEFORE' | 'AFTER' | 'SWAP';
}
