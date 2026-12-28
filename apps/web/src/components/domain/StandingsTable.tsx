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
import styles from './StandingsTable.module.css';

export interface StandingsTableProps {
  groupStandings: GroupStandingResult[];
  finalRankings?: FinalRankingRow[];
  highlightedTeamId?: string;
  display?: {
    layout?: 'stack' | 'grid';
    compact?: boolean;
  };
  onSelectTeam?: (teamId: string) => void;
}

export function StandingsTable({
  groupStandings,
  finalRankings = [],
  highlightedTeamId,
  display,
  onSelectTeam,
}: StandingsTableProps) {
  const layout = display?.layout ?? 'stack';
  const compact = display?.compact ?? false;
  const { t } = useI18n();

  const renderTeamCell = (teamId: string, teamName: string) => {
    if (onSelectTeam) {
      return (
        <button
          type="button"
          className={styles.teamButton}
          onClick={() => onSelectTeam(teamId)}
        >
          {teamName}
        </button>
      );
    }
    return (
      <Text as="span" weight="semibold">
        {teamName}
      </Text>
    );
  };

  const finalColumns: TableColumn<FinalRankingRow>[] = [
    {
      key: 'rank',
      header: t.publicTournament.tableHeaders.pos,
      numeric: true,
      render: (r) => (
        <Text as="span" weight="bold" tabular>
          {r.rank}.
        </Text>
      ),
    },
    {
      key: 'team',
      header: t.fields.team,
      render: (r) => renderTeamCell(r.teamId, r.teamName),
    },
  ];

  const groupColumns: TableColumn<StandingRow>[] = [
    { key: 'rank', header: t.publicTournament.tableHeaders.pos, numeric: true, render: (r) => r.rank },
    {
      key: 'team',
      header: t.fields.team,
      render: (r) => renderTeamCell(r.teamId, r.teamName),
    },
    { key: 'played', header: t.publicTournament.tableHeaders.played, mobileHeader: t.publicTournament.tableHeaders.played, numeric: true, render: (r) => r.played },
    { key: 'won', header: t.publicTournament.tableHeaders.won, numeric: true, render: (r) => r.won },
    { key: 'drawn', header: t.publicTournament.tableHeaders.drawn, numeric: true, render: (r) => r.drawn },
    { key: 'lost', header: t.publicTournament.tableHeaders.lost, numeric: true, render: (r) => r.lost },
    {
      key: 'goals',
      header: t.publicTournament.tableHeaders.goals,
      mobileHeader: t.publicTournament.tableHeaders.goalsMobile,
      numeric: true,
      render: (r) => `${r.goalsFor}:${r.goalsAgainst}`,
    },
    {
      key: 'gd',
      header: t.publicTournament.tableHeaders.gd,
      mobileHeader: t.publicTournament.tableHeaders.gd,
      numeric: true,
      render: (r) =>
        r.goalDifference > 0 ? `+${r.goalDifference}` : r.goalDifference,
    },
    {
      key: 'pts',
      header: t.publicTournament.tableHeaders.pts,
      mobileHeader: t.publicTournament.tableHeaders.pts,
      numeric: true,
      render: (r) => (
        <Text as="span" weight="bold" tabular>
          {r.points}
        </Text>
      ),
    },
  ];

  const groupCards = groupStandings.map((gs) => (
    <Card key={gs.groupId}>
      <CardHeader>
        <Text as="h3" size="base" weight="bold">
          {t.fields.group} {gs.groupName}
        </Text>
        {gs.hasUnresolvedTie && (
          <Badge tone="warning">{t.publicTournament.tieBadge}</Badge>
        )}
      </CardHeader>
      <CardBody compact>
        {gs.hasUnresolvedTie && (
          <div className={styles.tieNotice}>
            <Alert tone="warning">
              {t.publicTournament.unresolvedTieNotice}
            </Alert>
          </div>
        )}
        <div className={`${styles.tableBleed} ${styles.tableBleedMobileCompact}`}>
          <Table
            columns={groupColumns}
            rows={gs.rows}
            rowKey={(r) => r.teamId}
            compact={compact}
            mobileCompact
            isRowHighlighted={(r) => r.teamId === highlightedTeamId}
          />
        </div>
      </CardBody>
    </Card>
  ));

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
            <div className={styles.tableBleed}>
              <Table
                columns={finalColumns}
                rows={finalRankings}
                rowKey={(r) => r.teamId}
                compact={compact}
                isRowHighlighted={(r) => r.teamId === highlightedTeamId}
              />
            </div>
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
          {layout === 'grid' ? (
            <div
              className={`${styles.groupGrid} ${groupStandings.length > 1 ? styles.groupGridMulti : ''}`}
            >
              {groupCards}
            </div>
          ) : (
            groupCards
          )}
        </Stack>
      )}
    </Stack>
  );
}
