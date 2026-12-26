import { useState } from 'react';
import {
  createEmptyGroups,
  evaluateTournamentTimeGuidelines,
} from '@pitcheetah/shared/domain/schedule';
import type { Group } from '@pitcheetah/shared/domain/types';
import { HttpApiError } from '../../api/client';
import { useI18n } from '../../i18n/I18nContext';
import { GroupAssignmentBoard } from '../../components/domain/GroupAssignmentBoard';
import { GroupPreviewGrid } from '../../components/domain/GroupPreviewGrid';
import { MatchRow } from '../../components/domain/MatchRow';
import { formatDurationHoursMinutes } from '../../components/domain/formatHelpers';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import type { Management } from './useTournamentManagement';
import { ScheduleFormatCard } from './ScheduleFormatCard';
import { ScheduleLinks } from './ScheduleLinks';

export function ScheduleTab({
  event,
  tournament,
  hasStarted,
  generateSchedule,
  publishSchedule,
  replaceGroups,
  updateTournament,
  previewSchedule,
  resolvedMatches,
  handleApiError,
}: Pick<
  Management,
  | 'event'
  | 'tournament'
  | 'hasStarted'
  | 'generateSchedule'
  | 'publishSchedule'
  | 'replaceGroups'
  | 'updateTournament'
  | 'previewSchedule'
  | 'resolvedMatches'
  | 'handleApiError'
>) {
  const { t, s2 } = useI18n();
  const [confirmPublish, setConfirmPublish] = useState(false);

  const handleMoveTeamToGroup = (
    teamId: string,
    targetGroupId: string,
    targetIndex?: number,
  ) => {
    const baseGroups: Group[] =
      tournament.groups.length > 0
        ? tournament.groups
        : createEmptyGroups(tournament.id, tournament.groupCount);
    const nextGroups = baseGroups.map((g) => {
      const cleaned = g.teamIds.filter((id) => id !== teamId);
      if (g.id !== targetGroupId) {
        return { id: g.id, name: g.name, teamIds: cleaned };
      }
      const insertAt =
        targetIndex !== undefined
          ? Math.max(0, Math.min(targetIndex, cleaned.length))
          : cleaned.length;
      const inserted = [...cleaned];
      inserted.splice(insertAt, 0, teamId);
      return { id: g.id, name: g.name, teamIds: inserted };
    });
    replaceGroups.mutate(nextGroups, { onError: handleApiError });
  };

  const handleSwapTeams = (teamIdA: string, teamIdB: string) => {
    const baseGroups: Group[] =
      tournament.groups.length > 0
        ? tournament.groups
        : createEmptyGroups(tournament.id, tournament.groupCount);
    const nextGroups = baseGroups.map((g) => ({
      id: g.id,
      name: g.name,
      teamIds: g.teamIds.map((id) =>
        id === teamIdA ? teamIdB : id === teamIdB ? teamIdA : id,
      ),
    }));
    replaceGroups.mutate(nextGroups, { onError: handleApiError });
  };

  const canEditFormat =
    !tournament.schedulePublished &&
    !hasStarted &&
    !(event.published && tournament.matches.length > 0);

  return (
    <Stack gap={5}>
      {(() => {
        const guidelines = evaluateTournamentTimeGuidelines(tournament);
        if (!guidelines.hasWarning) return null;
        const presenceText = formatDurationHoursMinutes(
          guidelines.maxPresenceMinutes,
        );
        const tg = s2.organizer.timeGuidelines;
        return (
          <Alert tone="warning">
            {guidelines.isPlayTimeTooShort &&
              tg.minPlayTimeShortBadge.replace(
                '{min}',
                String(guidelines.minPlayTimeMinutes),
              )}
            {guidelines.isPlayTimeTooShort &&
              guidelines.isPresenceTimeTooLong &&
              ' · '}
            {guidelines.isPresenceTimeTooLong &&
              tg.maxPresenceLongBadge.replace('{presence}', presenceText)}
          </Alert>
        );
      })()}

      {canEditFormat && (
        <ScheduleFormatCard
          event={event}
          tournament={tournament}
          previewSchedule={previewSchedule}
          updateTournament={updateTournament}
          handleApiError={handleApiError}
        />
      )}

      <Card>
        <CardBody compact>
          <Inline justify="between" wrap gap={3}>
            <Inline gap={2} wrap>
              <Button
                variant="primary"
                size="sm"
                loading={generateSchedule.isPending}
                disabled={
                  tournament.maxTeams < 2 ||
                  hasStarted ||
                  tournament.schedulePublished ||
                  publishSchedule.isPending
                }
                onClick={() =>
                  generateSchedule.mutate(undefined, {
                    onError: handleApiError,
                  })
                }
              >
                {s2.organizer.autoGenerateBtn}
              </Button>
              {tournament.matches.length > 0 &&
                !tournament.schedulePublished && (
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={publishSchedule.isPending}
                    disabled={generateSchedule.isPending || hasStarted}
                    onClick={() => {
                      publishSchedule.reset?.();
                      setConfirmPublish(true);
                    }}
                  >
                    {s2.organizer.publishScheduleBtn}
                  </Button>
                )}
            </Inline>
            {tournament.maxTeams < 2 && (
              <Text size="xs" tone="muted">
                {s2.organizer.needAtLeastTwoTeams}
              </Text>
            )}
          </Inline>
        </CardBody>
      </Card>

      {tournament.teams.length > 0 && (
        <GroupAssignmentBoard
          tournamentId={tournament.id}
          groupCount={tournament.groupCount}
          groups={tournament.groups}
          teams={tournament.teams}
          locked={hasStarted || replaceGroups.isPending}
          onMoveTeam={handleMoveTeamToGroup}
          onSwapTeams={handleSwapTeams}
        />
      )}

      {tournament.schedulePublished && (
        <ScheduleLinks tournament={tournament} />
      )}

      {resolvedMatches.length > 0 ? (
        <Card>
          <CardHeader>
            <Text as="h3" size="base" weight="bold">
              {t.publicTournament.tabMatches}
            </Text>
            <Badge tone="neutral">{resolvedMatches.length}</Badge>
          </CardHeader>
          {resolvedMatches.map((m) => (
            <MatchRow
              key={m.id}
              match={m}
              groups={tournament.groups}
              showScore
            />
          ))}
        </Card>
      ) : (
        previewSchedule && (
          <Stack gap={4}>
            <GroupPreviewGrid
              groups={previewSchedule.groups}
              teams={previewSchedule.teams}
            />

            <Card>
              <CardHeader>
                <Inline gap={2} wrap>
                  <Text as="h3" size="base" weight="bold">
                    {t.publicTournament.tabMatches}
                  </Text>
                  <Badge tone="warning">
                    {s2.organizer.schedulePreviewBadge}
                  </Badge>
                </Inline>
                <Badge tone="neutral">
                  {previewSchedule.matches.length} ·{' '}
                  {s2.organizer.estimatedEndLabel}:{' '}
                  {previewSchedule.estimatedEndTime}
                </Badge>
              </CardHeader>
              <CardBody compact>
                <Alert tone="info">{s2.organizer.schedulePreviewNote}</Alert>
              </CardBody>
              {previewSchedule.matches.map((m) => (
                <MatchRow
                  key={m.id}
                  match={m}
                  groups={previewSchedule.groups}
                  showScore={false}
                />
              ))}
            </Card>
          </Stack>
        )
      )}

      <ConfirmDialog
        open={confirmPublish}
        busy={publishSchedule.isPending}
        title={s2.organizer.publishScheduleConfirmTitle}
        confirmLabel={s2.organizer.publishScheduleBtn}
        cancelLabel={t.common.cancel}
        confirmVariant="primary"
        error={
          publishSchedule.error
            ? publishSchedule.error instanceof HttpApiError
              ? publishSchedule.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setConfirmPublish(false)}
        onConfirm={() => {
          publishSchedule.mutate(undefined, {
            onSuccess: () => setConfirmPublish(false),
            onError: handleApiError,
          });
        }}
      >
        <Text size="sm">{s2.organizer.publishScheduleConfirmBody}</Text>
      </ConfirmDialog>
    </Stack>
  );
}
