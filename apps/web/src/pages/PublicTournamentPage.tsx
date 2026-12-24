import { failedRead, QueryFailure, QueryLoading } from '../features/query-feedback';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { resolveDtoMatches } from '../api/projections';
import { useTournamentSnapshot } from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import { MatchRow } from '../components/domain/MatchRow';
import { StandingsTable } from '../components/domain/StandingsTable';
import { formatSlotPlaceholder } from '../components/domain/formatHelpers';
import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  Container,
  EmptyState,
  Inline,
  PageHeader,
  Select,
  Stack,
  Tabs,
  Text,
} from '../components/ui';
import styles from './PublicTournamentPage.module.css';

export function PublicTournamentPage() {
  const { tournamentId } = useParams<{ tournamentId: string }>();
  const { t } = useI18n();
  const snapshotQuery = useTournamentSnapshot(tournamentId);
  const snapshot = snapshotQuery.data;

  const sessionKey = `pitcheetah_team_filter_${tournamentId ?? ''}`;

  const [selectedTeamId, setSelectedTeamId] = useState<string>(() => {
    try {
      return window.sessionStorage.getItem(sessionKey) ?? 'ALL';
    } catch {
      return 'ALL';
    }
  });

  const resolvedMatches = useMemo(() => {
    if (!snapshot) return [];
    const standings = snapshot.groupStandings ?? [];
    const resolved = resolveDtoMatches(snapshot, standings, (slot, groups) =>
      formatSlotPlaceholder(slot, groups, t),
    );
    if (snapshot.tournament.showScoresPublicly) {
      return resolved;
    }
    return resolved.map((m) => ({
      ...m,
      regularScore: undefined,
      penaltyScore: undefined,
    }));
  }, [snapshot, t]);

  const isCompleted = snapshot?.tournament.registrationStatus === 'FINISHED';
  const defaultTab: 'matches' | 'standings' =
    isCompleted && snapshot?.tournament.showScoresPublicly
      ? 'standings'
      : 'matches';

  const [activeTab, setActiveTab] = useState<'matches' | 'standings'>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [tournamentId, defaultTab]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(sessionKey, selectedTeamId);
    } catch {
      // ignore
    }
  }, [sessionKey, selectedTeamId]);

  if (failedRead(snapshotQuery, [404])) return <QueryFailure query={snapshotQuery} />;
  if (snapshotQuery.isLoading) return <QueryLoading />;

  if (!snapshot) {
    return (
      <Container size="md">
        <PageHeader
          backTo="/"
          backLabel={t.common.backToDirectory}
          title="Turnier nicht gefunden"
        />
        <EmptyState title="Turnier nicht gefunden" />
      </Container>
    );
  }

  const { event, tournament } = snapshot;

  const filteredMatches =
    selectedTeamId === 'ALL'
      ? resolvedMatches
      : resolvedMatches.filter(
          (m) =>
            m.homeTeamId === selectedTeamId || m.awayTeamId === selectedTeamId,
        );

  const nextMatchForSelectedTeam =
    selectedTeamId === 'ALL'
      ? undefined
      : filteredMatches.find(
          (m) => m.status === 'LIVE' || m.status === 'SCHEDULED',
        );

  const groupMatches = filteredMatches.filter((m) => m.stage === 'GROUP');
  const knockoutMatches = filteredMatches.filter((m) => m.stage !== 'GROUP');

  const effectiveTab = tournament.showScoresPublicly ? activeTab : 'matches';

  return (
    <Container size="md">
      <Stack gap={4}>
        <PageHeader
          backTo={`/events/${event.id}`}
          backLabel={t.common.backToEvent}
          eyebrow={event.name}
          title={tournament.customName}
          meta={
            <>
              <Badge tone="category">{t.categories[tournament.sfvCategory]}</Badge>
              {tournament.registrationStatus === 'LIVE' && (
                <Badge tone="live">{t.common.live}</Badge>
              )}
              <Badge tone="neutral">
                {tournament.date} · {tournament.startTime}
              </Badge>
              <Badge tone="neutral">{tournament.playersOnPitch}</Badge>
            </>
          }
        />

        {!tournament.schedulePublished ? (
          <EmptyState title={t.publicTournament.scheduleNotPublished} />
        ) : (
          <>
            <div className={styles.stickyFilter}>
              <Select
                label={t.publicTournament.filterByTeam}
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
              >
                <option value="ALL">{t.common.allTeams}</option>
                {snapshot.teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </Select>
            </div>

            {nextMatchForSelectedTeam && (
              <Card
                tone={
                  nextMatchForSelectedTeam.status === 'LIVE' ? 'live' : 'highlight'
                }
              >
                <CardBody compact>
                  <Inline justify="between" wrap gap={3}>
                    <Stack gap={1}>
                      <Text size="xs" weight="semibold" tone="primary">
                        {nextMatchForSelectedTeam.status === 'LIVE'
                          ? t.common.live
                          : t.publicTournament.nextMatchEyebrow}
                      </Text>
                      <Text size="base" weight="bold">
                        {nextMatchForSelectedTeam.homeDisplayName}{' '}
                        {t.publicTournament.nextMatchVs}{' '}
                        {nextMatchForSelectedTeam.awayDisplayName}
                      </Text>
                    </Stack>
                    <Inline gap={2}>
                      <Text size="lg" weight="bold" tabular>
                        {nextMatchForSelectedTeam.kickoffTime}
                      </Text>
                      <Badge tone="field">
                        {t.common.field} {nextMatchForSelectedTeam.fieldNumber}
                      </Badge>
                    </Inline>
                  </Inline>
                </CardBody>
              </Card>
            )}

            {!tournament.showScoresPublicly && (
              <Alert tone="info">{t.publicTournament.standingsHiddenNotice}</Alert>
            )}

            {tournament.showScoresPublicly && (
              <Tabs
                fullWidth
                activeId={effectiveTab}
                onChange={setActiveTab}
                items={[
                  {
                    id: 'matches',
                    label: t.publicTournament.tabMatches,
                    count: filteredMatches.length,
                  },
                  {
                    id: 'standings',
                    label: t.publicTournament.tabStandings,
                  },
                ]}
              />
            )}

            {effectiveTab === 'matches' ? (
              filteredMatches.length === 0 ? (
                <EmptyState title={t.publicTournament.noMatchesForTeam} />
              ) : (
                <Stack gap={4}>
                  {groupMatches.length > 0 && (
                    <Card>
                      <CardHeader>
                        <Text as="h2" size="base" weight="bold">
                          {t.stages.GROUP}
                        </Text>
                      </CardHeader>
                      {groupMatches.map((m) => (
                        <MatchRow
                          key={m.id}
                          match={m}
                          groups={snapshot.groups}
                          showScore={tournament.showScoresPublicly}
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
                      {knockoutMatches.map((m) => (
                        <MatchRow
                          key={m.id}
                          match={m}
                          groups={snapshot.groups}
                          showScore={tournament.showScoresPublicly}
                        />
                      ))}
                    </Card>
                  )}
                </Stack>
              )
            ) : (
              <StandingsTable
                groupStandings={snapshot.groupStandings ?? []}
                finalRankings={snapshot.finalStandings ?? []}
                highlightedTeamId={
                  selectedTeamId !== 'ALL' ? selectedTeamId : undefined
                }
              />
            )}
          </>
        )}

        <footer className={styles.footerLinks}>
          <Link to={`/events/${event.id}/regulations`}>
            <Text as="span" size="xs" tone="primary" weight="semibold">
              {t.publicTournament.regulationsFooterLink} →
            </Text>
          </Link>
          <Text size="xs" tone="subtle">
            {event.clubName} · {event.venue}
          </Text>
        </footer>
      </Stack>
    </Container>
  );
}
