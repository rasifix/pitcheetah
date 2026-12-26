import type { Team } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { useGroupAssignmentBoard } from './useGroupAssignmentBoard';
import { Alert, Badge, Grid, Inline, Select, Stack, Text } from '../ui';
import styles from './GroupAssignmentBoard.module.css';

import type { GroupAssignmentBoardProps } from './groupAssignmentTypes';

export { type GroupAssignmentBoardProps } from './groupAssignmentTypes';

export function GroupAssignmentBoard({
  tournamentId,
  groupCount,
  groups,
  teams,
  locked,
  onMoveTeam,
  onSwapTeams,
}: GroupAssignmentBoardProps) {
  const { t, s2 } = useI18n();
  const {
    draggingTeamId, dragOverZone, cardHover, setCardHover, effectiveGroups, unassignedTeams,
    handleDragStart, handleDragEnd, handleDragOverZone, handleDragLeaveZone,
    handleDropOnZone, handleDragOverCard, handleDropOnCard,
  } = useGroupAssignmentBoard({ tournamentId, groupCount, groups, teams, locked, onMoveTeam, onSwapTeams });

  const renderTeamCard = (
    tm: Pick<Team, 'id' | 'name' | 'clubName' | 'groupId'>,
    groupId: string,
    positionNumber: number | null,
    isClubClash: boolean,
  ) => {
    const hoverForThis =
      cardHover && cardHover.teamId === tm.id && cardHover.groupId === groupId
        ? cardHover.mode
        : null;

    const classes = [
      styles.teamCard,
      locked ? styles.teamCardLocked : '',
      isClubClash ? styles.teamCardClash : '',
      draggingTeamId === tm.id ? styles.teamCardDragging : '',
      hoverForThis === 'BEFORE' ? styles.teamCardInsertBefore : '',
      hoverForThis === 'AFTER' ? styles.teamCardInsertAfter : '',
      hoverForThis === 'SWAP' ? styles.teamCardSwapTarget : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        key={tm.id}
        data-testid={`group-team-card-${tm.id}`}
        draggable={!locked}
        onDragStart={(e) => handleDragStart(e, tm.id)}
        onDragEnd={handleDragEnd}
        onDragOver={
          groupId ? (e) => handleDragOverCard(e, tm.id, groupId) : undefined
        }
        onDrop={
          groupId ? (e) => handleDropOnCard(e, tm.id, groupId) : undefined
        }
        className={classes}
      >
        <div className={styles.teamLeft}>
          {!locked && (
            <span className={styles.dragHandle} aria-hidden="true">
              ⋮⋮
            </span>
          )}
          {positionNumber !== null && (
            <span className={styles.positionStamp}>{positionNumber}</span>
          )}
          <Stack gap={1}>
            <Text size="sm" weight="semibold">
              {tm.name}
            </Text>
            <Text size="xs" tone="subtle">
              {tm.clubName}
            </Text>
          </Stack>
        </div>

        {hoverForThis === 'SWAP' ? (
          <Badge tone="primary">{s2.organizer.swapBadge}</Badge>
        ) : !locked ? (
          <Select
            size="sm"
            aria-label={`${s2.organizer.moveToGroupLabel} ${tm.name}`}
            value={groupId}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onMoveTeam(tm.id, e.target.value)}
          >
            <option value="">{s2.organizer.unassignedOption}</option>
            {effectiveGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {t.common.group} {g.name}
              </option>
            ))}
          </Select>
        ) : null}
      </div>
    );
  };

  const gridCols = (
    effectiveGroups.length >= 4
      ? 2
      : effectiveGroups.length === 3
        ? 3
        : effectiveGroups.length === 2
          ? 2
          : 1
  ) as 1 | 2 | 3;

  return (
    <Stack gap={4}>
      <Stack gap={1}>
        <Inline justify="between" wrap gap={2}>
          <Text as="h3" size="base" weight="bold">
            {s2.organizer.groupBoardHeading}
          </Text>
          {unassignedTeams.length > 0 && (
            <Badge tone="warning">
              {unassignedTeams.length} {s2.organizer.unassignedOption}
            </Badge>
          )}
        </Inline>
        {!locked && (
          <Text size="xs" tone="muted">
            {s2.organizer.groupBoardHint}
          </Text>
        )}
      </Stack>

      {/* Unassigned Teams Pool (only shown while unassigned teams exist — never toggled on dragstart!) */}
      {unassignedTeams.length > 0 && (
        <div
          data-testid="group-dropzone-unassigned"
          className={`${styles.dropZone} ${
            dragOverZone === '__UNASSIGNED__' ? styles.dropZoneActive : ''
          }`}
          onDragOver={(e) => handleDragOverZone(e, '__UNASSIGNED__')}
          onDragLeave={(e) => handleDragLeaveZone(e, '__UNASSIGNED__')}
          onDrop={(e) => handleDropOnZone(e, '')}
        >
          <div className={styles.dropZoneHeader}>
            <Text as="h4" size="sm" weight="bold">
              {s2.organizer.unassignedTeamsHeading}
            </Text>
            <Badge tone="warning">{unassignedTeams.length}</Badge>
          </div>
          <div className={styles.dropZoneBody}>
            <div className={styles.unassignedRow}>
              {unassignedTeams.map((tm) => renderTeamCard(tm, '', null, false))}
            </div>
          </div>
        </div>
      )}

      {/* Group Drop Columns */}
      <Grid columns={gridCols} gap={4}>
        {effectiveGroups.map((grp) => {
          const groupTeams = grp.teamIds
            .map((id) => teams.find((x) => x.id === id))
            .filter(
              (x): x is Pick<Team, 'id' | 'name' | 'clubName' | 'groupId'> =>
                Boolean(x),
            );

          const clubCounts = new Map<string, number>();
          for (const tm of groupTeams) {
            const norm = tm.clubName.trim().toLowerCase();
            if (norm) {
              clubCounts.set(norm, (clubCounts.get(norm) ?? 0) + 1);
            }
          }
          const hasSameClubClash = [...clubCounts.values()].some((c) => c > 1);
          const isOver = dragOverZone === grp.id;

          return (
            <div
              key={grp.id}
              data-testid={`group-dropzone-${grp.id}`}
              className={`${styles.dropZone} ${
                isOver ? styles.dropZoneActive : ''
              }`}
              onDragOver={(e) => {
                handleDragOverZone(e, grp.id);
                if (cardHover && cardHover.groupId !== grp.id) {
                  setCardHover(null);
                }
              }}
              onDragLeave={(e) => {
                handleDragLeaveZone(e, grp.id);
                const related = e.relatedTarget as Node | null;
                if (!related || !e.currentTarget.contains(related)) {
                  setCardHover((prev) =>
                    prev?.groupId === grp.id ? null : prev,
                  );
                }
              }}
              onDrop={(e) => handleDropOnZone(e, grp.id)}
            >
              <div className={styles.dropZoneHeader}>
                <Text as="h4" size="base" weight="bold">
                  {t.common.group} {grp.name}
                </Text>
                <Badge tone="neutral">{groupTeams.length}</Badge>
              </div>
              <div className={styles.dropZoneBody}>
                {hasSameClubClash && (
                  <Alert tone="warning">{s2.organizer.sameClubWarning}</Alert>
                )}

                {groupTeams.length === 0 ? (
                  <div
                    className={`${styles.emptyDropHint} ${
                      isOver ? styles.emptyDropHintActive : ''
                    }`}
                  >
                    {s2.organizer.dropTeamHere}
                  </div>
                ) : (
                  groupTeams.map((tm, idx) => {
                    const norm = tm.clubName.trim().toLowerCase();
                    const clash = Boolean(
                      norm && (clubCounts.get(norm) ?? 0) > 1,
                    );
                    return renderTeamCard(tm, grp.id, idx + 1, clash);
                  })
                )}
              </div>
            </div>
          );
        })}
      </Grid>

      {/* Fixed bottom unassign drop strip when all teams are assigned (zero layout shift on dragstart!) */}
      {unassignedTeams.length === 0 && !locked && (
        <div
          data-testid="group-dropzone-unassigned"
          className={`${styles.unassignStrip} ${
            dragOverZone === '__UNASSIGNED__' ? styles.unassignStripActive : ''
          }`}
          onDragOver={(e) => handleDragOverZone(e, '__UNASSIGNED__')}
          onDragLeave={(e) => handleDragLeaveZone(e, '__UNASSIGNED__')}
          onDrop={(e) => handleDropOnZone(e, '')}
        >
          {s2.organizer.unassignDropHint}
        </div>
      )}
    </Stack>
  );
}
