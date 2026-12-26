import type { ResolvedMatch } from '@pitcheetah/shared';
import type { PublicTournamentSnapshotDto } from '../../api/types';
import { MatchRow } from '../../components/domain/MatchRow';
import { StandingsTable } from '../../components/domain/StandingsTable';
import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  Inline,
  Select,
  Stack,
  Text,
} from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import styles from './PublicTournamentSchedule.module.css';

export function PublicTournamentSchedule({
  snapshot,
  resolvedMatches,
  selectedTeamId,
  onSelectedTeamChange,
}: {
  snapshot: PublicTournamentSnapshotDto;
  resolvedMatches: ResolvedMatch[];
  selectedTeamId: string;
  onSelectedTeamChange: (teamId: string) => void;
}) {
  const { t } = useI18n();
  const { tournament } = snapshot;
  const filteredMatches =
    selectedTeamId === 'ALL'
      ? resolvedMatches
      : resolvedMatches.filter(
          (match) =>
            match.homeTeamId === selectedTeamId ||
            match.awayTeamId === selectedTeamId,
        );
  const nextMatch =
    selectedTeamId === 'ALL'
      ? undefined
      : filteredMatches.find(
          (match) => match.status === 'LIVE' || match.status === 'SCHEDULED',
        );
  const groupMatches = filteredMatches.filter((match) => match.stage === 'GROUP');
  const knockoutMatches = filteredMatches.filter((match) => match.stage !== 'GROUP');
  const teamNames = new Map(snapshot.teams.map((team) => [team.id, team.name]));
  const groupsWithTeams = snapshot.groups
    .map((group) => ({
      ...group,
      teamNames: group.teamIds
        .map((teamId) => teamNames.get(teamId))
        .filter((name): name is string => Boolean(name)),
    }))
    .filter((group) => group.teamNames.length > 0);

  if (resolvedMatches.length === 0) {
    return <EmptyState title={t.publicTournament.scheduleNotPublished} />;
  }

  const isFinished = tournament.registrationStatus === 'FINISHED';
  const finalStandings = snapshot.finalStandings ?? [];
  const promoteFinalStandings =
    isFinished && tournament.showScoresPublicly && finalStandings.length > 0;
  const highlightedTeamId =
    selectedTeamId !== 'ALL' ? selectedTeamId : undefined;
  const handleSelectTeam = (teamId: string) => {
    if (snapshot.teams.some((team) => team.id === teamId)) {
      onSelectedTeamChange(selectedTeamId === teamId ? 'ALL' : teamId);
    }
  };

  return (
    <Stack gap={4}>
      <div className={styles.stickyFilter}>
        <Select
          label={t.publicTournament.filterByTeam}
          value={selectedTeamId}
          onChange={(event) => onSelectedTeamChange(event.target.value)}
        >
          <option value="ALL">{t.common.allTeams}</option>
          {snapshot.teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </Select>
      </div>

      {promoteFinalStandings && (
        <StandingsTable
          groupStandings={[]}
          finalRankings={finalStandings}
          highlightedTeamId={highlightedTeamId}
        />
      )}

      {filteredMatches.length === 0 ? (
        <EmptyState title={t.publicTournament.noMatchesForTeam} />
      ) : (
        <>
          {nextMatch && (
            <Card tone={nextMatch.status === 'LIVE' ? 'live' : 'highlight'}>
              <CardBody compact>
                <Inline justify="between" wrap gap={3}>
                  <Stack gap={1}>
                    <Text size="xs" weight="semibold" tone="primary">
                      {nextMatch.status === 'LIVE'
                        ? t.common.live
                        : t.publicTournament.nextMatchEyebrow}
                    </Text>
                    <Text size="base" weight="bold">
                      {nextMatch.homeDisplayName} {t.publicTournament.nextMatchVs}{' '}
                      {nextMatch.awayDisplayName}
                    </Text>
                  </Stack>
                  <Inline gap={2}>
                    <Text size="lg" weight="bold" tabular>
                      {nextMatch.kickoffTime}
                    </Text>
                    <Badge tone="field">
                      {t.common.field} {nextMatch.fieldNumber}
                    </Badge>
                  </Inline>
                </Inline>
              </CardBody>
            </Card>
          )}

          {groupsWithTeams.length > 0 && (
            <section aria-label={t.publicTournament.groupsHeading}>
              <Text as="h2" size="lg" weight="bold">
                {t.publicTournament.groupsHeading}
              </Text>
              <div className={styles.groupGrid}>
                {groupsWithTeams.map((group) => (
                  <Card key={group.id}>
                    <CardHeader>
                      <Text as="h3" size="base" weight="bold">
                        {t.common.group} {group.name}
                      </Text>
                    </CardHeader>
                    <CardBody compact>
                      <Inline gap={2} wrap>
                        {group.teamNames.map((teamName) => (
                          <Badge key={`${group.id}:${teamName}`} tone="category">
                            {teamName}
                          </Badge>
                        ))}
                      </Inline>
                    </CardBody>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {groupMatches.length > 0 && (
            <Card>
              <CardHeader>
                <Text as="h2" size="base" weight="bold">
                  {t.stages.GROUP}
                </Text>
              </CardHeader>
              {groupMatches.map((match) => (
                <MatchRow
                  key={match.id}
                  match={match}
                  groups={snapshot.groups}
                  showScore={tournament.showScoresPublicly}
                  onSelectTeam={handleSelectTeam}
                />
              ))}
            </Card>
          )}
          {knockoutMatches.length > 0 && (
            <Card>
              <CardHeader>
                <Text as="h2" size="base" weight="bold">
                  {t.publicTournament.bracketHeading}
                </Text>
              </CardHeader>
              {knockoutMatches.map((match) => (
                <MatchRow
                  key={match.id}
                  match={match}
                  groups={snapshot.groups}
                  showScore={tournament.showScoresPublicly}
                  onSelectTeam={handleSelectTeam}
                />
              ))}
            </Card>
          )}
          {tournament.showScoresPublicly ? (
            <StandingsTable
              groupStandings={snapshot.groupStandings ?? []}
              finalRankings={promoteFinalStandings ? [] : finalStandings}
              highlightedTeamId={highlightedTeamId}
            />
          ) : (
            <Alert tone="info">{t.publicTournament.standingsHiddenNotice}</Alert>
          )}
        </>
      )}
    </Stack>
  );
}
