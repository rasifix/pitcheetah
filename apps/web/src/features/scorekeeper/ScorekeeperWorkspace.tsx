import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { HttpApiError } from '../../api/client';
import {
  useDeskEvent,
  useDeskTournament,
  useTransitionDeskRound,
  useUpdateDeskMatch,
} from '../../api/queries';
import { Container, EmptyState, Text } from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import { failedRead, QueryFailure } from '../query-feedback';
import { ScorekeeperView } from './ScorekeeperView';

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
  const [serverError, setServerError] = useState<string | null>(null);

  if (deskEventQuery.isLoading) {
    return (
      <Container size="lg">
        <Text tone="muted">{t.desk.loadingScorekeeper}</Text>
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
  const deskData = deskTourQuery.data;
  if (deskTourQuery.isLoading || !deskData) {
    return (
      <Container size="lg">
        <Text tone="muted">{t.desk.loadingTournament}</Text>
      </Container>
    );
  }

  const handleMutationError = (err: unknown) => {
    setServerError(
      err instanceof HttpApiError
        ? err.message
        : t.common.saveChangeError,
    );
  };

  return (
    <ScorekeeperView
      navigation={{
        breadcrumbs: [
          { to: '/desk', label: event.name },
          { label: t.desk.scorekeeperLabel },
        ],
        speakerTo: `/desk/${deskData.tournament.id}/speaker`,
      }}
      deskData={deskData}
      mutationState={{
        serverError,
        pendingRoundStatus: transitionRound.isPending
          ? transitionRound.variables.status
          : undefined,
        pendingMatchUpdate: updateMatch.isPending
          ? updateMatch.variables
          : undefined,
      }}
      actions={{
        onStartRound: (roundIndex) => {
          setServerError(null);
          transitionRound.mutate(
            { roundIndex, status: 'LIVE' },
            { onError: handleMutationError },
          );
        },
        onCompleteRound: (roundIndex) => {
          setServerError(null);
          transitionRound.mutate(
            { roundIndex, status: 'COMPLETED' },
            { onError: handleMutationError },
          );
        },
        onUpdateMatch: (input, callbacks) => {
          setServerError(null);
          updateMatch.mutate(input, {
            onSuccess: () => callbacks?.onSuccess?.(),
            onError: handleMutationError,
          });
        },
      }}
    />
  );
}
