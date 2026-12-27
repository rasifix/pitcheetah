import { useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  buildTournamentRounds,
  getActiveRoundIndex,
  getFieldSnapshotsForSpeaker,
  isMatchDone,
} from '@pitcheetah/shared/domain/rounds';
import type { SpeakerPlayer } from '@pitcheetah/shared/domain/types';
import { resolveDtoMatches } from '../../api/projections';
import type { DeskRostersDto, DeskTournamentViewDto } from '../../api/types';
import { MatchRow } from '../../components/domain/MatchRow';
import { StandingsTable } from '../../components/domain/StandingsTable';
import { formatSlotPlaceholder } from '../../components/domain/formatHelpers';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  Container,
  Inline,
  PageHeader,
  Stack,
  Tabs,
  Text,
} from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import { SpeakerConsoleBar } from './SpeakerConsoleBar';
import { SpeakerFieldGrid } from './SpeakerFieldGrid';
import { SpeakerNextUpPanel } from './SpeakerNextUpPanel';
import { SpeakerRosterDrawer } from './SpeakerRosterDrawer';
import styles from './SpeakerView.module.css';

export interface SpeakerViewProps {
  eventName: string;
  backTo: string;
  backLabel: string;
  scorekeeperTo: string;
  deskData: DeskTournamentViewDto;
  rosters?: DeskRostersDto;
  rosterStatusNode?: ReactNode;
  refreshNotice?: ReactNode;
}

export function SpeakerView({
  eventName,
  backTo,
  backLabel,
  scorekeeperTo,
  deskData,
  rosters,
  rosterStatusNode,
  refreshNotice,
}: SpeakerViewProps) {
  const { t } = useI18n();
  const activeTournament = deskData.tournament;

  const [rosterTeamId, setRosterTeamId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'standings' | 'matches'>(
    'standings',
  );
  const [matchFilter, setMatchFilter] = useState<'all' | 'past' | 'upcoming'>(
    'all',
  );

  const fieldsSectionRef = useRef<HTMLElement>(null);
  const nextSectionRef = useRef<HTMLElement>(null);
  const workspaceSectionRef = useRef<HTMLElement>(null);

  const {
    fieldSnapshots,
    standings,
    finalRankings,
    resolvedMatches,
    rounds,
    activeRoundIndex,
  } = useMemo(() => {
    const gs = deskData.groupStandings;
    const resolved = resolveDtoMatches(activeTournament, gs, (slot, groups) =>
      formatSlotPlaceholder(slot, groups, t),
    );
    const builtRounds = buildTournamentRounds(resolved);
    const idx = getActiveRoundIndex(activeTournament);
    return {
      fieldSnapshots: getFieldSnapshotsForSpeaker(activeTournament, resolved),
      standings: gs,
      finalRankings: deskData.finalStandings,
      resolvedMatches: resolved,
      rounds: builtRounds,
      activeRoundIndex: idx,
    };
  }, [deskData, activeTournament, t]);

  const currentRound = rounds[activeRoundIndex];
  const nextRound = rounds[activeRoundIndex + 1];
  const currentRoundMatches = currentRound?.matches ?? [];
  const liveCount = currentRoundMatches.filter((m) => m.status === 'LIVE').length;
  const hasLiveGroupMatch = resolvedMatches.some(
    (m) => m.stage === 'GROUP' && m.status === 'LIVE',
  );
  const finishedCount = currentRoundMatches.filter((m) => isMatchDone(m)).length;
  const allRoundsFinished =
    rounds.length > 0 &&
    rounds.every((r) => r.matches.every((m) => isMatchDone(m)));

  const roundLabel = currentRound
    ? t.desk.roundLabel
        .replace('{current}', String(currentRound.roundNumber))
        .replace('{total}', String(rounds.length))
    : undefined;

  const nextRoundLabel = nextRound
    ? t.desk.roundLabel
        .replace('{current}', String(nextRound.roundNumber))
        .replace('{total}', String(rounds.length))
    : undefined;

  const earliestNextKickoff = useMemo(() => {
    const times = fieldSnapshots
      .map((f) => f.nextMatch?.kickoffTime)
      .filter((time): time is string => Boolean(time))
      .sort((a, b) => a.localeCompare(b));
    return times[0];
  }, [fieldSnapshots]);

  const selectedTeam = rosterTeamId
    ? activeTournament.teams.find((team) => team.id === rosterTeamId)
    : undefined;

  const speakerRoster: SpeakerPlayer[] = rosterTeamId
    ? (rosters?.items.find((r) => r.teamId === rosterTeamId)?.players ?? [])
    : [];

  const handleSelectTeam = activeTournament.playerListRequired
    ? (teamId: string) => setRosterTeamId(teamId)
    : undefined;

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

  const scrollToRef = (ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  const handleJumpStandings = () => {
    setActiveTab('standings');
    scrollToRef(workspaceSectionRef);
  };

  const handleJumpMatches = () => {
    setActiveTab('matches');
    scrollToRef(workspaceSectionRef);
  };

  return (
    <Container size="lg">
      <Stack gap={5}>
        <PageHeader
          backTo={backTo}
          backLabel={backLabel}
          eyebrow={eventName}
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
            <Link to={scorekeeperTo}>
              <Button variant="secondary" size="sm">
                {t.desk.modeScorekeeper}
              </Button>
            </Link>
          }
        />

        {refreshNotice}

        {!activeTournament.showScoresPublicly && (
          <Alert tone="warning">{t.desk.speakerScoresHiddenNote}</Alert>
        )}

        <SpeakerConsoleBar
          roundLabel={roundLabel}
          kickoffTime={currentRound?.kickoffTime}
          liveCount={liveCount}
          finishedCount={finishedCount}
          matchCount={currentRoundMatches.length}
          allRoundsFinished={allRoundsFinished}
          nextKickoffTime={earliestNextKickoff}
          activeTab={activeTab}
          onJumpFields={() => scrollToRef(fieldsSectionRef)}
          onJumpNext={() => scrollToRef(nextSectionRef)}
          onJumpStandings={handleJumpStandings}
          onJumpMatches={handleJumpMatches}
        />

        <section ref={fieldsSectionRef} className={styles.sectionAnchor}>
          <SpeakerFieldGrid
            fieldSnapshots={fieldSnapshots}
            groups={activeTournament.groups}
            onSelectTeam={handleSelectTeam}
          />
        </section>

        <section ref={nextSectionRef} className={styles.sectionAnchor}>
          <SpeakerNextUpPanel
            fieldSnapshots={fieldSnapshots}
            groups={activeTournament.groups}
            nextRoundLabel={nextRoundLabel}
            onSelectTeam={handleSelectTeam}
          />
        </section>

        <section ref={workspaceSectionRef} className={styles.sectionAnchor}>
          <Stack gap={4}>
            <Inline justify="between" wrap gap={3}>
              <Tabs
                activeId={activeTab}
                onChange={setActiveTab}
                items={[
                  {
                    id: 'standings',
                    label: t.desk.speakerTabStandings,
                  },
                  {
                    id: 'matches',
                    label: t.desk.speakerTabMatches,
                    count: resolvedMatches.length,
                  },
                ]}
              />

              {activeTab === 'standings' && hasLiveGroupMatch && (
                <Text size="xs" tone="subtle">
                  {t.desk.speakerLiveStandingsNote}
                </Text>
              )}

              {activeTab === 'matches' && (
                <Tabs
                  activeId={matchFilter}
                  onChange={setMatchFilter}
                  items={[
                    {
                      id: 'all',
                      label: t.common.all,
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

            {activeTab === 'standings' ? (
              <StandingsTable
                groupStandings={standings}
                finalRankings={finalRankings}
                layout="grid"
                compact
                onSelectTeam={handleSelectTeam}
              />
            ) : (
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
            )}
          </Stack>
        </section>

        <Text size="xs" tone="subtle">
          {activeTournament.playerListRequired
            ? t.desk.speakerRosterHintOn
            : t.desk.speakerRosterHintOff}
        </Text>

        <SpeakerRosterDrawer
          open={Boolean(selectedTeam && activeTournament.playerListRequired)}
          teamName={selectedTeam?.name}
          players={speakerRoster}
          rosterStatusNode={rosterStatusNode}
          onClose={() => setRosterTeamId(null)}
        />
      </Stack>
    </Container>
  );
}
