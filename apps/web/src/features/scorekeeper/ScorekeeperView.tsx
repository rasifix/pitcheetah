import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  buildTournamentRounds,
  getActiveRoundIndex,
  isMatchDone,
} from '@pitcheetah/shared/domain/rounds';
import { canFinishMatch } from '@pitcheetah/shared/domain/standings';
import type { ResolvedMatch, ScorePair } from '@pitcheetah/shared/domain/types';
import { resolveDtoMatches } from '../../api/projections';
import type { DeskTournamentViewDto } from '../../api/types';
import { formatSlotPlaceholder } from '../../components/domain/formatHelpers';
import {
  Alert,
  Badge,
  Button,
  Container,
  Inline,
  PageHeader,
  Stack,
} from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import { ScorekeeperCompletionNotice } from './ScorekeeperCompletionNotice';
import { ScorekeeperMatchGrid } from './ScorekeeperMatchGrid';
import { ScorekeeperRoundControls } from './ScorekeeperRoundControls';
import { ScorekeeperStandingsDrawer } from './ScorekeeperStandingsDrawer';

export interface ScorekeeperMatchUpdateInput {
  matchId: string;
  body: {
    status?: 'LIVE' | 'FINISHED';
    regularScore?: ScorePair;
    penaltyScore?: ScorePair | null;
  };
}

export interface ScorekeeperViewProps {
  eventName: string;
  backTo: string;
  backLabel: string;
  speakerTo: string;
  deskData: DeskTournamentViewDto;
  serverError: string | null;
  pendingRoundStatus?: 'LIVE' | 'COMPLETED';
  pendingMatchUpdate?: ScorekeeperMatchUpdateInput;
  onStartRound: (roundIndex: number) => void;
  onCompleteRound: (roundIndex: number) => void;
  onUpdateMatch: (
    input: ScorekeeperMatchUpdateInput,
    callbacks?: { onSuccess?: () => void },
  ) => void;
}

export function ScorekeeperView({
  eventName,
  backTo,
  backLabel,
  speakerTo,
  deskData,
  serverError,
  pendingRoundStatus,
  pendingMatchUpdate,
  onStartRound,
  onCompleteRound,
  onUpdateMatch,
}: ScorekeeperViewProps) {
  const { t } = useI18n();
  const activeTournament = deskData.tournament;

  const [standingsOpen, setStandingsOpen] = useState(false);
  const [editingFinishedId, setEditingFinishedId] = useState<string | null>(
    null,
  );
  const [validationErrorId, setValidationErrorId] = useState<string | null>(
    null,
  );

  const { standings, finalRankings, rounds, activeRoundIndex, hasAnyUnresolvedTie } =
    useMemo(() => {
      const gs = deskData.groupStandings;
      const resolved = resolveDtoMatches(
        activeTournament,
        gs,
        (slot, groups) => formatSlotPlaceholder(slot, groups, t),
      );
      const builtRounds = buildTournamentRounds(resolved);
      const idx = getActiveRoundIndex(activeTournament);
      return {
        standings: gs,
        finalRankings: deskData.finalStandings,
        rounds: builtRounds,
        activeRoundIndex: idx,
        hasAnyUnresolvedTie: gs.some((g) => g.hasUnresolvedTie),
      };
    }, [deskData, activeTournament, t]);

  const currentRound = rounds[activeRoundIndex];
  const hasNextRound = activeRoundIndex < rounds.length - 1;
  const allRoundsFinished =
    rounds.length > 0 &&
    rounds.every((r) => r.matches.every((m) => isMatchDone(m)));

  const currentRoundMatches = currentRound?.matches ?? [];
  const hasStartableMatches = currentRoundMatches.some(
    (m) => m.status === 'SCHEDULED' && Boolean(m.homeTeamId && m.awayTeamId),
  );
  const allCurrentRoundDone =
    currentRoundMatches.length > 0 &&
    currentRoundMatches.every((m) => isMatchDone(m));
  const finishedCount = currentRoundMatches.filter((m) => isMatchDone(m)).length;

  const handleFinishMatch = (match: ResolvedMatch) => {
    if (!canFinishMatch(match)) {
      setValidationErrorId(match.id);
      return;
    }
    onUpdateMatch(
      { matchId: match.id, body: { status: 'FINISHED' } },
      {
        onSuccess: () => {
          setEditingFinishedId(null);
          setValidationErrorId(null);
        },
      },
    );
  };

  const handleTerminateRound = () => {
    setEditingFinishedId(null);
    setValidationErrorId(null);
    onCompleteRound(activeRoundIndex);
  };

  const fieldNumbers = Array.from(
    { length: activeTournament.fieldCount },
    (_, i) => i + 1,
  );

  const gridColumns: 1 | 2 | 3 =
    activeTournament.fieldCount >= 3
      ? 3
      : activeTournament.fieldCount === 2
        ? 2
        : 1;

  const roundLabel = currentRound
    ? t.desk.roundLabel
        .replace('{current}', String(currentRound.roundNumber))
        .replace('{total}', String(rounds.length))
    : '';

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
              <Badge tone="primary">{t.desk.scorekeeperBadge}</Badge>
              <Badge tone="category">
                {t.categories[activeTournament.sfvCategory]}
              </Badge>
            </>
          }
          actions={
            <Inline gap={2} wrap>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setStandingsOpen(true)}
              >
                {t.desk.viewStandings}
              </Button>
              <Link to={speakerTo}>
                <Button variant="secondary" size="sm">
                  {t.desk.modeSpeaker}
                </Button>
              </Link>
            </Inline>
          }
        />

        {serverError && <Alert tone="danger">{serverError}</Alert>}
        {hasAnyUnresolvedTie && (
          <Alert tone="warning">{t.desk.tieWarningBanner}</Alert>
        )}

        {allRoundsFinished && !hasNextRound && allCurrentRoundDone ? (
          <ScorekeeperCompletionNotice
            onViewStandings={() => setStandingsOpen(true)}
          />
        ) : (
          currentRound && (
            <>
              <ScorekeeperRoundControls
                roundLabel={roundLabel}
                kickoffTime={currentRound.kickoffTime}
                finishedCount={finishedCount}
                matchCount={currentRoundMatches.length}
                hasStartableMatches={hasStartableMatches}
                hasNextRound={hasNextRound}
                allCurrentRoundDone={allCurrentRoundDone}
                pendingStatus={pendingRoundStatus}
                onStart={() => onStartRound(activeRoundIndex)}
                onAdvance={handleTerminateRound}
              />

              {allCurrentRoundDone && hasNextRound && (
                <Alert tone="success">{t.desk.allMatchesDoneHint}</Alert>
              )}

              <ScorekeeperMatchGrid
                fields={fieldNumbers}
                columns={gridColumns}
                matches={currentRoundMatches}
                groups={activeTournament.groups}
                editingFinishedId={editingFinishedId}
                validationErrorId={validationErrorId}
                pendingUpdate={pendingMatchUpdate}
                onScoreChange={(input) => {
                  setValidationErrorId(null);
                  onUpdateMatch(input);
                }}
                onFinishMatch={handleFinishMatch}
                onEditFinished={setEditingFinishedId}
              />
            </>
          )
        )}

        <ScorekeeperStandingsDrawer
          open={standingsOpen}
          onClose={() => setStandingsOpen(false)}
          tournamentName={activeTournament.customName}
          category={t.categories[activeTournament.sfvCategory]}
          groupStandings={standings}
          finalRankings={finalRankings}
        />
      </Stack>
    </Container>
  );
}
