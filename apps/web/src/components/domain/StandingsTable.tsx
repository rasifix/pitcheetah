import type {
  FinalRankingRow,
  GroupStandingResult,
  StandingRow,
} from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  Stack,
  Table,
  Text,
} from '../ui';
import type { TableColumn } from '../ui';

export interface StandingsTableProps {
  groupStandings: GroupStandingResult[];
  finalRankings?: FinalRankingRow[];
  highlightedTeamId?: string;
}

export function StandingsTable({
  groupStandings,
  finalRankings = [],
  highlightedTeamId,
}: StandingsTableProps) {
  const { t } = useI18n();
  const th = t.publicTournament.tableHeaders;

  const finalColumns: TableColumn<FinalRankingRow>[] = [
    {
      key: 'rank',
      header: th.pos,
      numeric: true,
      render: (r) => (
        <Text as="span" weight="bold" tabular>
          {r.rank}.
        </Text>
      ),
    },
    {
      key: 'team',
      header: th.team,
      render: (r) => (
        <Text as="span" weight="semibold">
          {r.teamName}
        </Text>
      ),
    },
  ];

  const groupColumns: TableColumn<StandingRow>[] = [
    { key: 'rank', header: th.pos, numeric: true, render: (r) => r.rank },
    {
      key: 'team',
      header: th.team,
      render: (r) => (
        <Text as="span" weight="semibold">
          {r.teamName}
        </Text>
      ),
    },
    { key: 'played', header: th.played, numeric: true, render: (r) => r.played },
    { key: 'won', header: th.won, numeric: true, render: (r) => r.won },
    { key: 'drawn', header: th.drawn, numeric: true, render: (r) => r.drawn },
    { key: 'lost', header: th.lost, numeric: true, render: (r) => r.lost },
    {
      key: 'goals',
      header: th.goals,
      numeric: true,
      render: (r) => `${r.goalsFor}:${r.goalsAgainst}`,
    },
    {
      key: 'gd',
      header: th.gd,
      numeric: true,
      render: (r) =>
        r.goalDifference > 0 ? `+${r.goalDifference}` : r.goalDifference,
    },
    {
      key: 'pts',
      header: th.pts,
      numeric: true,
      render: (r) => (
        <Text as="span" weight="bold" tabular>
          {r.points}
        </Text>
      ),
    },
  ];

  return (
    <Stack gap={5}>
      {finalRankings.length > 0 && (
        <Card tone="highlight">
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {t.publicTournament.finalStandingsTitle}
            </Text>
            <Badge tone="primary">{finalRankings.length}</Badge>
          </CardHeader>
          <CardBody compact>
            <Table
              columns={finalColumns}
              rows={finalRankings}
              rowKey={(r) => r.teamId}
              isRowHighlighted={(r) => r.teamId === highlightedTeamId}
            />
          </CardBody>
        </Card>
      )}

      {groupStandings.length > 0 && (
        <Stack gap={4}>
          {finalRankings.length > 0 && (
            <Text as="h2" size="base" weight="bold" tone="muted">
              {t.publicTournament.groupStandingsTitle}
            </Text>
          )}
          {groupStandings.map((gs) => (
            <Card key={gs.groupId}>
              <CardHeader>
                <Text as="h3" size="base" weight="bold">
                  {t.common.group} {gs.groupName}
                </Text>
                {gs.hasUnresolvedTie && (
                  <Badge tone="warning">{t.publicTournament.tieBadge}</Badge>
                )}
              </CardHeader>
              <CardBody compact>
                <Stack gap={3}>
                  {gs.hasUnresolvedTie && (
                    <Alert tone="warning">
                      {t.publicTournament.unresolvedTieNotice}
                    </Alert>
                  )}
                  <Table
                    columns={groupColumns}
                    rows={gs.rows}
                    rowKey={(r) => r.teamId}
                    isRowHighlighted={(r) => r.teamId === highlightedTeamId}
                  />
                </Stack>
              </CardBody>
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
