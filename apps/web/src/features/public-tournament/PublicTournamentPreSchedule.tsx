import type { PublicTournamentSnapshotDto } from '../../api/types';
import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';

export interface PublicTournamentPreScheduleProps {
  snapshot: PublicTournamentSnapshotDto;
}

export function PublicTournamentPreSchedule({
  snapshot,
}: PublicTournamentPreScheduleProps) {
  const { t } = useI18n();
  const { tournament, teams } = snapshot;
  const openSpots = Math.max(0, tournament.maxTeams - tournament.confirmedTeamsCount);

  const groupsLine = t.publicTournament.groupsSummary
    .replace('{groups}', String(tournament.groupCount ?? 1))
    .replace('{max}', String(tournament.maxTeams));
  const matchTimingLine = t.publicTournament.matchTimingSummary
    .replace('{play}', String(tournament.playTimeMinutes))
    .replace('{pause}', String(tournament.pauseMinutes))
    .replace('{fields}', String(tournament.fieldCount));
  const timeWindowLine =
    tournament.startTime &&
    tournament.estimatedEndTime &&
    tournament.totalDurationMinutes
      ? t.publicTournament.estimatedTimeWindow
          .replace('{start}', tournament.startTime)
          .replace('{end}', tournament.estimatedEndTime)
          .replace('{duration}', String(tournament.totalDurationMinutes))
      : null;
  const minPlayLine =
    tournament.minPlayTimeMinutes !== undefined &&
    tournament.minMatchesPerTeam !== undefined
      ? t.publicTournament.minPlayTimeSummary
          .replace('{minutes}', String(tournament.minPlayTimeMinutes))
          .replace('{matches}', String(tournament.minMatchesPerTeam))
      : null;
  const confirmedSummary = t.publicTournament.confirmedTeamsCount
    .replace('{confirmed}', String(tournament.confirmedTeamsCount))
    .replace('{max}', String(tournament.maxTeams));

  return (
    <Stack gap={4}>
      <Card>
        <CardHeader>
          <Text as="h2" size="base" weight="bold">
            {t.publicTournament.formatSummaryHeading}
          </Text>
        </CardHeader>
        <CardBody>
          <Stack gap={2}>
            <Inline gap={2} wrap>
              <Badge tone="neutral">{groupsLine}</Badge>
              {tournament.playingMode && (
                <Badge tone="neutral">
                  {t.playingModes[tournament.playingMode]}
                </Badge>
              )}
              <Badge tone="neutral">{matchTimingLine}</Badge>
            </Inline>
            {timeWindowLine && (
              <Text size="sm" tone="muted">
                {timeWindowLine}
              </Text>
            )}
            {minPlayLine && (
              <Text size="sm" tone="muted">
                {minPlayLine}
              </Text>
            )}
            <Alert tone="info">{t.publicTournament.schedulePendingHint}</Alert>
          </Stack>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <Inline justify="between" align="center" wrap gap={2}>
            <Text as="h2" size="base" weight="bold">
              {t.publicTournament.confirmedTeamsHeading}
            </Text>
            <Inline gap={2} wrap>
              <Badge tone="neutral">{confirmedSummary}</Badge>
              {openSpots > 0 && (
                <Badge tone="success">
                  {t.publicTournament.openSpotsCount.replace(
                    '{open}',
                    String(openSpots),
                  )}
                </Badge>
              )}
            </Inline>
          </Inline>
        </CardHeader>
        <CardBody>
          {teams.length === 0 ? (
            <Text size="sm" tone="muted">
              {t.publicTournament.noConfirmedTeamsYet}
            </Text>
          ) : (
            <Inline gap={2} wrap>
              {teams.map((team) => (
                <Badge key={team.id} tone="neutral">
                  {team.name}
                </Badge>
              ))}
            </Inline>
          )}
        </CardBody>
      </Card>
    </Stack>
  );
}
