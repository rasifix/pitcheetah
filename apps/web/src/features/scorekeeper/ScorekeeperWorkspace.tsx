import { failedRead, QueryFailure } from '../query-feedback';
import { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  buildTournamentRounds,
  getActiveRoundIndex,
  isMatchDone,
} from '@pitcheetah/shared/domain/rounds';
import { canFinishMatch } from '@pitcheetah/shared/domain/standings';
import type { ResolvedMatch } from '@pitcheetah/shared/domain/types';
import { HttpApiError } from '../../api/client';
import { resolveDtoMatches } from '../../api/projections';
import {
  useDeskEvent,
  useDeskTournament,
  useTransitionDeskRound,
  useUpdateDeskMatch,
} from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { ScorekeeperCompletionNotice } from './ScorekeeperCompletionNotice';
import { ScorekeeperStandingsDrawer } from './ScorekeeperStandingsDrawer';
import { ScorekeeperMatchGrid } from './ScorekeeperMatchGrid';
import { ScorekeeperRoundControls } from './ScorekeeperRoundControls';
import { formatSlotPlaceholder } from '../../components/domain/formatHelpers';
import {
  Alert,
  Badge,
  Button,
  Container,
  EmptyState,
  Inline,
  PageHeader,
  Stack,
  Text,
} from '../../components/ui';

export function ScorekeeperWorkspace({ tournamentId }: { tournamentId?: string }) {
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

  const deskTourQuery = useDeskTournament(resolvedTournamentId || undefined);
  const transitionRound = useTransitionDeskRound(resolvedTournamentId);
  const updateMatch = useUpdateDeskMatch(resolvedTournamentId);

  const [standingsOpen, setStandingsOpen] = useState(false);
  const [editingFinishedId, setEditingFinishedId] = useState<string | null>(
    null,
  );
  const [validationErrorId, setValidationErrorId] = useState<string | null>(
    null,
  );
  const [serverError, setServerError] = useState<string | null>(null);

  const deskData = deskTourQuery.data;
  const activeTournament = deskData?.tournament;

  const { standings, finalRankings, rounds, activeRoundIndex, hasAnyUnresolvedTie } =
    useMemo(() => {
      if (!deskData || !activeTournament) {
        return {
          standings: [],
          finalRankings: [],
          rounds: [],
          activeRoundIndex: 0,
          hasAnyUnresolvedTie: false,
        };
      }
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

  if (deskEventQuery.isLoading) {
    return (
      <Container size="lg">
        <Text tone="muted">Resultatdienst wird geladen…</Text>
      </Container>
    );
  }

  if (failedRead(deskEventQuery, [401])) return <QueryFailure query={deskEventQuery} />;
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
  if (deskTourQuery.isLoading || !activeTournament) {
    return (
      <Container size="lg">
        <Text tone="muted">Turnierdaten werden geladen…</Text>
      </Container>
    );
  }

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

  const handleMutationError = (err: unknown) => {
    setServerError(
      err instanceof HttpApiError
        ? err.message
        : 'Änderung konnte nicht gespeichert werden.',
    );
  };

  const handleFinishMatch = (match: ResolvedMatch) => {
    if (!canFinishMatch(match)) {
      setValidationErrorId(match.id);
      return;
    }
    setServerError(null);
    updateMatch.mutate(
      { matchId: match.id, body: { status: 'FINISHED' } },
      {
        onSuccess: () => {
          setEditingFinishedId(null);
          setValidationErrorId(null);
        },
        onError: handleMutationError,
      },
    );
  };

  const handleStartRound = () => {
    setServerError(null);
    transitionRound.mutate(
      { roundIndex: activeRoundIndex, status: 'LIVE' },
      { onError: handleMutationError },
    );
  };

  const handleTerminateRound = () => {
    setEditingFinishedId(null);
    setValidationErrorId(null);
    setServerError(null);
    transitionRound.mutate(
      { roundIndex: activeRoundIndex, status: 'COMPLETED' },
      { onError: handleMutationError },
    );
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
          backTo="/desk"
          backLabel={event.name}
          eyebrow={event.name}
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
              <Link to={`/desk/${activeTournament.id}/speaker`}>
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
          <ScorekeeperCompletionNotice onViewStandings={() => setStandingsOpen(true)} />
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
                pendingStatus={transitionRound.isPending ? transitionRound.variables.status : undefined}
                onStart={handleStartRound}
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
                pendingUpdate={updateMatch.isPending ? updateMatch.variables : undefined}
                onScoreChange={(input) => { setServerError(null); setValidationErrorId(null); updateMatch.mutate(input, { onError: handleMutationError }); }}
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
