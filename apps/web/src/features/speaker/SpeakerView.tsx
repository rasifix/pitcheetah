import { useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { DeskRostersDto, DeskTournamentViewDto } from '../../api/types';
import { MatchRow } from '../../components/domain/MatchRow';
import { StandingsTable } from '../../components/domain/StandingsTable';
import {
  formatSlotPlaceholder,
  formatTournamentLabel,
} from '../../components/domain/formatHelpers';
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
import {
  filterSpeakerMatches,
  selectSpeakerRoster,
  selectSpeakerView,
  type SpeakerMatchFilter,
} from './selectSpeakerView';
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
  const [matchFilter, setMatchFilter] = useState<SpeakerMatchFilter>('all');

  const fieldsSectionRef = useRef<HTMLElement>(null);
  const nextSectionRef = useRef<HTMLElement>(null);
  const workspaceSectionRef = useRef<HTMLElement>(null);

  const {
    fieldSnapshots,
    standings,
    finalRankings,
    resolvedMatches,
    rounds,
    currentRound,
    nextRound,
    currentRoundMatches,
    liveCount,
    hasLiveGroupMatch,
    finishedCount,
    allRoundsFinished,
    earliestNextKickoff,
    pastMatches,
    upcomingMatches,
  } = useMemo(
    () =>
      selectSpeakerView(deskData, (slot, groups) =>
        formatSlotPlaceholder(slot, groups, t),
      ),
    [deskData, t],
  );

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

  const { selectedTeamName, players: speakerRoster } = selectSpeakerRoster(
    deskData,
    rosters,
    rosterTeamId,
  );

  const handleSelectTeam = activeTournament.playerListRequired
    ? (teamId: string) => setRosterTeamId(teamId)
    : undefined;

  const filteredMatches = filterSpeakerMatches(
    matchFilter,
    resolvedMatches,
    pastMatches,
    upcomingMatches,
  );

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
          title={formatTournamentLabel(activeTournament, t)}
          meta={<Badge tone="warning">{t.desk.speakerBadge}</Badge>}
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
          open={Boolean(selectedTeamName && activeTournament.playerListRequired)}
          teamName={selectedTeamName}
          players={speakerRoster}
          rosterStatusNode={rosterStatusNode}
          onClose={() => setRosterTeamId(null)}
        />
      </Stack>
    </Container>
  );
}
