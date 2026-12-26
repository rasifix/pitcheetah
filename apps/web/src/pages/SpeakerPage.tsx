import {
  failedRead,
  QueryFailure,
  QueryLoading,
  QueryRefreshNotice,
} from '../features/query-feedback';
import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  getFieldSnapshotsForSpeaker,
  isMatchDone,
} from '@pitcheetah/shared/domain/rounds';
import type { SpeakerPlayer } from '@pitcheetah/shared/domain/types';
import { resolveDtoMatches } from '../api/projections';
import {
  useDeskEvent,
  useDeskRosters,
  useDeskTournament,
} from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import { MatchRow } from '../components/domain/MatchRow';
import { StandingsTable } from '../components/domain/StandingsTable';
import {
  formatScoreDisplay,
  formatSlotPlaceholder,
  formatStageLabel,
} from '../components/domain/formatHelpers';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Container,
  Drawer,
  EmptyState,
  Grid,
  Inline,
  PageHeader,
  Stack,
  Table,
  Tabs,
  Text,
} from '../components/ui';
import type { TableColumn } from '../components/ui';
import styles from './SpeakerPage.module.css';

export function SpeakerPage() {
  const { tournamentId } = useParams<{ tournamentId?: string }>();
  const { t } = useI18n();
  const deskEventQuery = useDeskEvent();
  const event = deskEventQuery.data;

  const playableTournaments = useMemo(
    () => (event ? event.tournaments.filter((x) => x.schedulePublished) : []),
    [event],
  );

  const resolvedTournamentId =
    (tournamentId &&
    playableTournaments.some((x) => x.id === tournamentId)
      ? tournamentId
      : playableTournaments[0]?.id) ?? '';

  const deskTourQuery = useDeskTournament(resolvedTournamentId || undefined, {
    poll: true,
  });
  const deskData = deskTourQuery.data;
  const activeTournament = deskData?.tournament;

  const rostersQuery = useDeskRosters(
    resolvedTournamentId || undefined,
    Boolean(activeTournament?.playerListRequired),
  );

  const [rosterTeamId, setRosterTeamId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'matches' | 'standings'>(
    'matches',
  );
  const [matchFilter, setMatchFilter] = useState<'all' | 'past' | 'upcoming'>(
    'all',
  );

  const { fieldSnapshots, standings, finalRankings, resolvedMatches } = useMemo(() => {
    if (!deskData || !activeTournament) {
      return {
        fieldSnapshots: [],
        standings: [],
        finalRankings: [],
        resolvedMatches: [],
      };
    }
    const gs = deskData.groupStandings;
    const resolved = resolveDtoMatches(
      activeTournament,
      gs,
      (slot, groups) => formatSlotPlaceholder(slot, groups, t),
    );

    return {
      fieldSnapshots: getFieldSnapshotsForSpeaker(activeTournament, resolved),
      standings: gs,
      finalRankings: deskData.finalStandings,
      resolvedMatches: resolved,
    };
  }, [deskData, activeTournament, t]);

  if (failedRead(deskEventQuery, [401])) return <QueryFailure query={deskEventQuery} />;
  if (deskEventQuery.isLoading) return <QueryLoading />;

  if (!event) {
    return <Navigate to="/desk/login" replace />;
  }

  if (!resolvedTournamentId) {
    return (
      <Container size="lg">
        <EmptyState title={t.publicTournament.scheduleNotPublished} />
      </Container>
    );
  }

  if (failedRead(deskTourQuery)) return <QueryFailure query={deskTourQuery} />;
  if (deskTourQuery.isLoading || !activeTournament) return <QueryLoading />;

  const selectedTeam = rosterTeamId
    ? activeTournament.teams.find((team) => team.id === rosterTeamId)
    : undefined;

  const speakerRoster: SpeakerPlayer[] = rosterTeamId
    ? (rostersQuery.data?.items.find((r) => r.teamId === rosterTeamId)
        ?.players ?? [])
    : [];

  const rosterColumns: TableColumn<SpeakerPlayer>[] = [
    {
      key: 'jersey',
      header: t.desk.jerseyHeader,
      numeric: true,
      render: (p) => (
        <Text as="span" weight="bold" tabular>
          #{p.jerseyNumber}
        </Text>
      ),
    },
    {
      key: 'name',
      header: t.desk.playerNameHeader,
      render: (p) => `${p.firstName} ${p.lastName}`,
    },
  ];

  const handleSelectTeam = activeTournament.playerListRequired
    ? (teamId: string) => setRosterTeamId(teamId)
    : undefined;

  const renderTeam = (name: string, teamId?: string) => {
    if (handleSelectTeam && teamId) {
      return (
        <button
          type="button"
          className={styles.teamButton}
          onClick={() => handleSelectTeam(teamId)}
        >
          {name}
        </button>
      );
    }
    return <span className={styles.teamName}>{name}</span>;
  };

  const pastMatches = resolvedMatches.filter((m) => isMatchDone(m));
  const upcomingMatches = resolvedMatches.filter(
    (m) => m.status === 'SCHEDULED' || m.status === 'LIVE',
  );
  const filteredMatches =
    matchFilter === 'past'
      ? [...pastMatches].reverse()
      : matchFilter === 'upcoming'
        ? upcomingMatches
        : resolvedMatches;

  const gridColumns: 1 | 2 | 3 =
    activeTournament.fieldCount >= 3
      ? 3
      : activeTournament.fieldCount === 2
        ? 2
        : 1;

  return (
    <Container size="lg">
      <Stack gap={6}>
        <PageHeader
          backTo="/desk"
          backLabel={event.name}
          eyebrow={event.name}
          title={activeTournament.customName}
          meta={
            <>
              <Badge tone="warning">{t.desk.speakerBadge}</Badge>
              <Badge tone="category">
                {t.categories[activeTournament.sfvCategory]}
              </Badge>
            </>
          }
          actions={
            <Link to={`/desk/${activeTournament.id}/scorekeeper`}>
              <Button variant="secondary" size="sm">
                {t.desk.modeScorekeeper}
              </Button>
            </Link>
          }
        />

        <QueryRefreshNotice query={deskTourQuery} />

        {!activeTournament.showScoresPublicly && (
          <Alert tone="warning">{t.desk.speakerScoresHiddenNote}</Alert>
        )}

        <Grid columns={gridColumns} gap={5}>
          {fieldSnapshots.map(({ fieldNumber, currentMatch, nextMatch }) => {
            const scoreText = currentMatch
              ? formatScoreDisplay(currentMatch, t)
              : null;

            return (
              <Card
                key={fieldNumber}
                tone={currentMatch?.status === 'LIVE' ? 'live' : 'default'}
              >
                <CardHeader>
                  <Badge tone="field">
                    {t.common.field} {fieldNumber}
                  </Badge>
                  {currentMatch?.status === 'LIVE' && (
                    <Badge tone="live">{t.common.live}</Badge>
                  )}
                  {currentMatch?.status === 'SCHEDULED' && (
                    <Badge tone="neutral">{t.common.scheduled}</Badge>
                  )}
                </CardHeader>

                <div className={styles.currentZone}>
                  <Inline justify="between">
                    <span className={styles.sectionLabel}>
                      {t.desk.speakerNowPlaying}
                    </span>
                    {currentMatch && (
                      <span className={styles.kickoff}>
                        {currentMatch.kickoffTime}
                      </span>
                    )}
                  </Inline>

                  {currentMatch ? (
                    <>
                      <Text size="xs" tone="subtle" weight="semibold">
                        {formatStageLabel(
                          currentMatch,
                          activeTournament.groups,
                          t,
                        )}
                      </Text>
                      <div className={styles.matchupBlock}>
                        <div className={styles.teamsStack}>
                          {renderTeam(
                            currentMatch.homeDisplayName,
                            currentMatch.homeTeamId,
                          )}
                          {renderTeam(
                            currentMatch.awayDisplayName,
                            currentMatch.awayTeamId,
                          )}
                        </div>
                        {scoreText && (
                          <span
                            className={`${styles.scoreBox} ${currentMatch.status === 'LIVE' ? styles.scoreBoxLive : ''}`}
                          >
                            {scoreText}
                          </span>
                        )}
                      </div>
                    </>
                  ) : (
                    <Text tone="muted">{t.desk.noMatchOnField}</Text>
                  )}
                </div>

                <div className={styles.nextZone}>
                  <Inline justify="between">
                    <span className={styles.sectionLabel}>
                      {t.desk.speakerNextOnField}
                    </span>
                    {nextMatch && (
                      <span className={styles.nextKickoff}>
                        {nextMatch.kickoffTime}
                      </span>
                    )}
                  </Inline>

                  {nextMatch ? (
                    <>
                      <Text size="xs" tone="subtle" weight="semibold">
                        {formatStageLabel(nextMatch, activeTournament.groups, t)}
                      </Text>
                      <div className={styles.nextTeamLine}>
                        {renderTeam(
                          nextMatch.homeDisplayName,
                          nextMatch.homeTeamId,
                        )}
                        <Text as="span" size="xs" tone="subtle">
                          —
                        </Text>
                        {renderTeam(
                          nextMatch.awayDisplayName,
                          nextMatch.awayTeamId,
                        )}
                      </div>
                    </>
                  ) : (
                    <Text size="sm" tone="muted">
                      {t.desk.noNextMatchOnField}
                    </Text>
                  )}
                </div>
              </Card>
            );
          })}
        </Grid>

        <Stack gap={4}>
          <Inline justify="between" wrap gap={3}>
            <Tabs
              activeId={activeTab}
              onChange={setActiveTab}
              items={[
                {
                  id: 'matches',
                  label: t.desk.speakerTabMatches,
                  count: resolvedMatches.length,
                },
                {
                  id: 'standings',
                  label: t.desk.speakerTabStandings,
                },
              ]}
            />

            {activeTab === 'matches' && (
              <Tabs
                activeId={matchFilter}
                onChange={setMatchFilter}
                items={[
                  {
                    id: 'all',
                    label: t.desk.speakerFilterAll,
                    count: resolvedMatches.length,
                  },
                  {
                    id: 'past',
                    label: t.desk.speakerFilterPast,
                    count: pastMatches.length,
                  },
                  {
                    id: 'upcoming',
                    label: t.desk.speakerFilterUpcoming,
                    count: upcomingMatches.length,
                  },
                ]}
              />
            )}
          </Inline>

          {activeTab === 'matches' ? (
            <Card>
              {filteredMatches.length === 0 ? (
                <CardBody>
                  <Text tone="muted">—</Text>
                </CardBody>
              ) : (
                filteredMatches.map((m) => (
                  <MatchRow
                    key={m.id}
                    match={m}
                    groups={activeTournament.groups}
                    showScore
                    onSelectTeam={handleSelectTeam}
                  />
                ))
              )}
            </Card>
          ) : (
            <StandingsTable
              groupStandings={standings}
              finalRankings={finalRankings}
            />
          )}
        </Stack>

        <Text size="xs" tone="subtle">
          {activeTournament.playerListRequired
            ? t.desk.speakerRosterHintOn
            : t.desk.speakerRosterHintOff}
        </Text>

        <Drawer
          open={Boolean(selectedTeam && activeTournament.playerListRequired)}
          title={selectedTeam?.name ?? t.desk.speakerRosterDrawerTitle}
          subtitle={t.desk.speakerRosterDrawerTitle}
          closeLabel={t.common.close}
          onClose={() => setRosterTeamId(null)}
        >
          <Stack gap={4}>
            <Alert tone="info">{t.desk.speakerRosterPrivacyNote}</Alert>
            {failedRead(rostersQuery) ? <QueryFailure query={rostersQuery} /> : rostersQuery.isLoading ? <QueryLoading /> : speakerRoster.length === 0 ? (
              <EmptyState title={t.desk.speakerNoPlayers} />
            ) : (
              <Table
                columns={rosterColumns}
                rows={speakerRoster}
                rowKey={(p) => p.id}
              />
            )}
          </Stack>
        </Drawer>
      </Stack>
    </Container>
  );
}
