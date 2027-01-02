import { useState } from 'react';
import type { ReactNode } from 'react';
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
  Tabs,
  Text,
} from '../../components/ui';
import type { TabItem } from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import { PublicTournamentPreSchedule } from './PublicTournamentPreSchedule';
import { selectPublicSchedule } from './selectPublicSchedule';
import styles from './PublicTournamentSchedule.module.css';

type PublicTournamentTab = 'schedule' | 'standings' | 'rules';

export function PublicTournamentSchedule({
  snapshot,
  resolvedMatches,
  selectedTeamId,
  onSelectedTeamChange,
  rulesContent,
}: {
  snapshot: PublicTournamentSnapshotDto;
  resolvedMatches: ResolvedMatch[];
  selectedTeamId: string;
  onSelectedTeamChange: (teamId: string) => void;
  rulesContent?: ReactNode;
}) {
  const { t } = useI18n();
  const { tournament } = snapshot;
  const [activeTab, setActiveTab] = useState<PublicTournamentTab>('schedule');
  const {
    filteredMatches,
    nextMatch,
    groupMatches,
    knockoutMatches,
    hasTeam,
  } = selectPublicSchedule(snapshot, resolvedMatches, selectedTeamId);

  const hasPublishedSchedule =
    tournament.schedulePublished && resolvedMatches.length > 0;
  const showStandingsTab =
    hasPublishedSchedule &&
    tournament.showScoresPublicly &&
    Boolean(snapshot.groupStandings && snapshot.groupStandings.length > 0);
  const showRulesTab = Boolean(rulesContent);
  const tabs: TabItem<PublicTournamentTab>[] = [
    {
      id: 'schedule',
      label: hasPublishedSchedule
        ? t.fields.schedule
        : t.publicTournament.overviewTab,
    },
    ...(showStandingsTab
      ? [{ id: 'standings' as const, label: t.publicTournament.standingsTab }]
      : []),
    ...(showRulesTab
      ? [{ id: 'rules' as const, label: t.publicTournament.tabRules }]
      : []),
  ];
  const effectiveTab: PublicTournamentTab =
    (activeTab === 'standings' && !showStandingsTab) ||
    (activeTab === 'rules' && !showRulesTab)
      ? 'schedule'
      : activeTab;

  const isFinished = tournament.registrationStatus === 'FINISHED';
  const isCancelled =
    Boolean(tournament.cancelled) ||
    tournament.registrationStatus === 'CANCELLED' ||
    (Boolean(snapshot.event.cancelled) && !isFinished);
  const cancelReason =
    tournament.cancellationReason ?? snapshot.event.cancellationReason;
  const finalStandings = snapshot.finalStandings ?? [];
  const highlightedTeamId =
    selectedTeamId !== 'ALL' ? selectedTeamId : undefined;
  const handleSelectTeam = (teamId: string) => {
    if (hasTeam(teamId)) {
      onSelectedTeamChange(selectedTeamId === teamId ? 'ALL' : teamId);
    }
  };

  return (
    <Stack gap={4}>
      {isCancelled && (
        <Alert
          tone="danger"
          title={
            snapshot.event.cancelled
              ? t.publicTournament.cancelledByEventBannerTitle
              : t.publicTournament.cancelledBannerTitle
          }
        >
          {cancelReason
            ? `${t.event.cancellationReasonPrefix}: ${cancelReason}`
            : t.publicTournament.cancelledBannerFallback}
        </Alert>
      )}
      {tabs.length > 1 && (
        <Tabs
          fullWidth
          activeId={effectiveTab}
          onChange={setActiveTab}
          items={tabs}
        />
      )}

      {effectiveTab === 'rules' ? (
        rulesContent
      ) : !hasPublishedSchedule ? (
        <PublicTournamentPreSchedule snapshot={snapshot} />
      ) : (
        <>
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

          {effectiveTab === 'standings' ? (
            <StandingsTable
              groupStandings={snapshot.groupStandings ?? []}
              finalRankings={isFinished ? finalStandings : []}
              highlightedTeamId={highlightedTeamId}
            />
          ) : filteredMatches.length === 0 ? (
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
                          {nextMatch.homeDisplayName}{' '}
                          {t.publicTournament.nextMatchVs}{' '}
                          {nextMatch.awayDisplayName}
                        </Text>
                      </Stack>
                      <Inline gap={2}>
                        <Text size="lg" weight="bold" tabular>
                          {nextMatch.kickoffTime}
                        </Text>
                        <Badge tone="field">
                          {t.fields.field} {nextMatch.fieldNumber}
                        </Badge>
                      </Inline>
                    </Inline>
                  </CardBody>
                </Card>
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
              {!tournament.showScoresPublicly && (
                <Alert tone="info">
                  {t.publicTournament.standingsHiddenNotice}
                </Alert>
              )}
            </>
          )}
        </>
      )}
    </Stack>
  );
}
