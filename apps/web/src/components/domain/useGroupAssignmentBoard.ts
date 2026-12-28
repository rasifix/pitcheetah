import { useMemo, useRef, useState } from 'react';
import type { DragEvent } from 'react';
import { createEmptyGroups } from '@pitcheetah/shared/domain/schedule';
import type { Group, Team } from '@pitcheetah/shared/domain/types';
import type { CardHoverState, GroupAssignmentBoardProps } from './groupAssignmentTypes';

export interface GroupColumnEntry {
  team: Pick<Team, 'id' | 'name' | 'clubName' | 'groupId'>;
  isClubClash: boolean;
}

export interface GroupBoardColumn {
  group: Group;
  entries: GroupColumnEntry[];
  hasSameClubClash: boolean;
}

export function useGroupAssignmentBoard({ board, locked, onMoveTeam, onSwapTeams }: GroupAssignmentBoardProps) {
  const { tournamentId, groupCount, groups, teams } = board;
  const draggingRef = useRef<string | null>(null);
  const [draggingTeamId, setDraggingTeamId] = useState<string | null>(null);
  const [dragOverZone, setDragOverZone] = useState<string | null>(null);
  const [cardHover, setCardHover] = useState<CardHoverState | null>(null);

  const effectiveGroups = useMemo(
    () =>
      groups.length > 0 ? groups : createEmptyGroups(tournamentId, groupCount),
    [groups, tournamentId, groupCount],
  );

  const assignedIds = useMemo(() => {
    const set = new Set<string>();
    for (const grp of effectiveGroups) {
      for (const id of grp.teamIds) set.add(id);
    }
    return set;
  }, [effectiveGroups]);

  const unassignedTeams = useMemo(
    () => teams.filter((tm) => !assignedIds.has(tm.id)),
    [teams, assignedIds],
  );

  const groupColumns = useMemo<GroupBoardColumn[]>(() => {
    const teamById = new Map(teams.map((tm) => [tm.id, tm]));
    return effectiveGroups.map((group) => {
      const groupTeams = group.teamIds
        .map((id) => teamById.get(id))
        .filter(
          (x): x is Pick<Team, 'id' | 'name' | 'clubName' | 'groupId'> =>
            Boolean(x),
        );
      const clubCounts = new Map<string, number>();
      for (const tm of groupTeams) {
        const norm = tm.clubName.trim().toLowerCase();
        if (norm) clubCounts.set(norm, (clubCounts.get(norm) ?? 0) + 1);
      }
      const hasSameClubClash = [...clubCounts.values()].some((c) => c > 1);
      const entries = groupTeams.map((team) => {
        const norm = team.clubName.trim().toLowerCase();
        return {
          team,
          isClubClash: Boolean(norm && (clubCounts.get(norm) ?? 0) > 1),
        };
      });
      return { group, entries, hasSameClubClash };
    });
  }, [effectiveGroups, teams]);

  const findGroupIdOfTeam = (teamId: string): string => {
    const grp = effectiveGroups.find((g) => g.teamIds.includes(teamId));
    return grp?.id ?? '';
  };

  const resetDragState = () => {
    draggingRef.current = null;
    setDraggingTeamId(null);
    setDragOverZone(null);
    setCardHover(null);
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, teamId: string) => {
    if (locked) {
      e.preventDefault();
      return;
    }
    draggingRef.current = teamId;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', teamId);
    // Defer visual state update by a tick so browser drag snapshot is never disrupted
    setDraggingTeamId(teamId);
  };

  const handleDragEnd = () => {
    resetDragState();
  };

  const handleDragOverZone = (e: DragEvent<HTMLDivElement>, zoneId: string) => {
    if (locked) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverZone !== zoneId) {
      setDragOverZone(zoneId);
    }
  };

  const handleDragLeaveZone = (e: DragEvent<HTMLDivElement>, zoneId: string) => {
    const related = e.relatedTarget as Node | null;
    if (related && e.currentTarget.contains(related)) return;
    if (dragOverZone === zoneId) {
      setDragOverZone(null);
    }
  };

  const handleDropOnZone = (
    e: DragEvent<HTMLDivElement>,
    targetGroupId: string,
  ) => {
    if (locked) return;
    e.preventDefault();
    const teamId = draggingRef.current || e.dataTransfer.getData('text/plain');
    if (teamId) {
      onMoveTeam(teamId, targetGroupId);
    }
    resetDragState();
  };

  const handleDragOverCard = (
    e: DragEvent<HTMLDivElement>,
    targetTeamId: string,
    targetGroupId: string,
  ) => {
    if (locked || !targetGroupId) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';

    const sourceTeamId = draggingRef.current;
    if (!sourceTeamId || sourceTeamId === targetTeamId) {
      setCardHover(null);
      return;
    }

    const sourceGroupId = findGroupIdOfTeam(sourceTeamId);
    let mode: CardHoverState['mode'];
    if (sourceGroupId === targetGroupId) {
      const rect = e.currentTarget.getBoundingClientRect();
      mode =
        rect.height > 0 && e.clientY < rect.top + rect.height / 2
          ? 'BEFORE'
          : 'AFTER';
    } else {
      mode = 'SWAP';
    }

    setDragOverZone(targetGroupId);
    setCardHover((prev) =>
      prev &&
      prev.teamId === targetTeamId &&
      prev.groupId === targetGroupId &&
      prev.mode === mode
        ? prev
        : { teamId: targetTeamId, groupId: targetGroupId, mode },
    );
  };

  const handleDropOnCard = (
    e: DragEvent<HTMLDivElement>,
    targetTeamId: string,
    targetGroupId: string,
  ) => {
    if (locked || !targetGroupId) return;
    e.preventDefault();
    e.stopPropagation();

    const sourceTeamId =
      draggingRef.current || e.dataTransfer.getData('text/plain');
    if (!sourceTeamId || sourceTeamId === targetTeamId) {
      resetDragState();
      return;
    }

    const sourceGroupId = findGroupIdOfTeam(sourceTeamId);
    if (sourceGroupId === targetGroupId) {
      // Reorder within the same group (up or down)
      const grp = effectiveGroups.find((g) => g.id === targetGroupId);
      if (grp) {
        const rect = e.currentTarget.getBoundingClientRect();
        const isTopHalf =
          cardHover?.teamId === targetTeamId
            ? cardHover.mode === 'BEFORE'
            : rect.height > 0
              ? e.clientY < rect.top + rect.height / 2
              : grp.teamIds.indexOf(sourceTeamId) >
                grp.teamIds.indexOf(targetTeamId);
        const withoutSource = grp.teamIds.filter((id) => id !== sourceTeamId);
        const targetPos = withoutSource.indexOf(targetTeamId);
        const insertIndex =
          targetPos === -1
            ? withoutSource.length
            : isTopHalf
              ? targetPos
              : targetPos + 1;
        onMoveTeam(sourceTeamId, targetGroupId, insertIndex);
      }
    } else {
      // Swap directly with target team in another group (or unassigned -> seated team)
      onSwapTeams(sourceTeamId, targetTeamId);
    }

    resetDragState();
  };

  return { draggingTeamId, dragOverZone, cardHover, setCardHover, effectiveGroups, groupColumns, unassignedTeams, handleDragStart, handleDragEnd, handleDragOverZone, handleDragLeaveZone, handleDropOnZone, handleDragOverCard, handleDropOnCard };
}
