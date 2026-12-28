import { useState } from 'react';
import { createEmptyGroups } from '@pitcheetah/shared/domain/schedule';
import type { Group, ResolvedMatch } from '@pitcheetah/shared/domain/types';
import type { OrganizerTournamentDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import { GroupAssignmentBoard } from '../../components/domain/GroupAssignmentBoard';
import { GroupPreviewGrid } from '../../components/domain/GroupPreviewGrid';
import { MatchRow } from '../../components/domain/MatchRow';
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
import type { SchedulePreviewData, ScheduleTabActions } from './types';
import { ScheduleLinks } from './ScheduleLinks';

export function ScheduleTab({
  tournament,
  hasStarted,
  previewSchedule,
  resolvedMatches,
  actions,
}: {
  tournament: OrganizerTournamentDto;
  hasStarted: boolean;
  previewSchedule: SchedulePreviewData | null;
  resolvedMatches: ResolvedMatch[];
  actions: ScheduleTabActions;
}) {
  const { t } = useI18n();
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
    actions.onReplaceGroups(nextGroups);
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
    actions.onReplaceGroups(nextGroups);
  };

  return (
    <Stack gap={5}>
      <Card>
        <CardBody compact>
          <Inline justify="between" wrap gap={3}>
            <Inline gap={2} wrap>
              <Button
                variant="primary"
                size="sm"
                loading={actions.isGenerating}
                disabled={
                  tournament.maxTeams < 2 ||
                  hasStarted ||
                  tournament.schedulePublished ||
                  actions.isPublishing
                }
                onClick={actions.onGenerate}
              >
                {t.organizer.autoGenerateBtn}
              </Button>
              {tournament.matches.length > 0 &&
                !tournament.schedulePublished && (
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={actions.isPublishing}
                    disabled={actions.isGenerating || hasStarted}
                    onClick={() => {
                      actions.onResetPublishError();
                      setConfirmPublish(true);
                    }}
                  >
                    {t.organizer.publishScheduleBtn}
                  </Button>
                )}
            </Inline>
            {tournament.maxTeams < 2 && (
              <Text size="xs" tone="muted">
                {t.organizer.needAtLeastTwoTeams}
              </Text>
            )}
          </Inline>
        </CardBody>
      </Card>

      {tournament.teams.length > 0 && (
        <GroupAssignmentBoard
          board={{
            tournamentId: tournament.id,
            groupCount: tournament.groupCount,
            groups: tournament.groups,
            teams: tournament.teams,
          }}
          locked={hasStarted || actions.isReplacingGroups}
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
              {t.fields.schedule}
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
                    {t.fields.schedule}
                  </Text>
                  <Badge tone="warning">
                    {t.organizer.schedulePreviewBadge}
                  </Badge>
                </Inline>
                <Badge tone="neutral">
                  {previewSchedule.matches.length} ·{' '}
                  {t.organizer.estimatedEndLabel}:{' '}
                  {previewSchedule.estimatedEndTime}
                </Badge>
              </CardHeader>
              <CardBody compact>
                <Alert tone="info">{t.organizer.schedulePreviewNote}</Alert>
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
        busy={actions.isPublishing}
        title={t.organizer.publishScheduleConfirmTitle}
        confirm={{ label: t.organizer.publishScheduleBtn, variant: "primary", onConfirm: () => {
          actions.onPublish(() => setConfirmPublish(false));
        } }}
        cancelLabel={t.actions.cancel}
        error={actions.publishError}
        onClose={() => setConfirmPublish(false)}
      >
        <Text size="sm">{t.organizer.publishScheduleConfirmBody}</Text>
      </ConfirmDialog>
    </Stack>
  );
}
