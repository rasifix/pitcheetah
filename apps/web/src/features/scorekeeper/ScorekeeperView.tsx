import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { canFinishMatch } from '@pitcheetah/shared/domain/standings';
import type { ResolvedMatch } from '@pitcheetah/shared/domain/types';
import type { DeskTournamentViewDto } from '../../api/types';
import {
  formatSlotPlaceholder,
  formatTournamentLabel,
} from '../../components/domain/formatHelpers';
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
import { selectScorekeeperView } from './selectScorekeeperView';

import type { ScorekeeperMatchUpdateInput } from './types';

export type { ScorekeeperMatchUpdateInput };

export interface ScorekeeperNavigation {
  eventName: string;
  backTo: string;
  backLabel: string;
  speakerTo: string;
}

export interface ScorekeeperMutationState {
  serverError: string | null;
  pendingRoundStatus?: 'LIVE' | 'COMPLETED';
  pendingMatchUpdate?: ScorekeeperMatchUpdateInput;
}

export interface ScorekeeperActions {
  onStartRound: (roundIndex: number) => void;
  onCompleteRound: (roundIndex: number) => void;
  onUpdateMatch: (
    input: ScorekeeperMatchUpdateInput,
    callbacks?: { onSuccess?: () => void },
  ) => void;
}

export interface ScorekeeperViewProps {
  navigation: ScorekeeperNavigation;
  deskData: DeskTournamentViewDto;
  mutationState: ScorekeeperMutationState;
  actions: ScorekeeperActions;
}

export function ScorekeeperView({
  navigation,
  deskData,
  mutationState,
  actions,
}: ScorekeeperViewProps) {
  const { eventName, backTo, backLabel, speakerTo } = navigation;
  const { serverError, pendingRoundStatus, pendingMatchUpdate } = mutationState;
  const { onStartRound, onCompleteRound, onUpdateMatch } = actions;
  const { t } = useI18n();
  const activeTournament = deskData.tournament;
  const tournamentLabel = formatTournamentLabel(activeTournament, t);

  const [standingsOpen, setStandingsOpen] = useState(false);
  const [editingFinishedId, setEditingFinishedId] = useState<string | null>(
    null,
  );
  const [validationErrorId, setValidationErrorId] = useState<string | null>(
    null,
  );

  const {
    standings,
    finalRankings,
    rounds,
    activeRoundIndex,
    currentRound,
    currentRoundMatches,
    finishedCount,
    allRoundsFinished,
    hasAnyUnresolvedTie,
    hasNextRound,
    hasStartableMatches,
    allCurrentRoundDone,
  } = useMemo(
    () =>
      selectScorekeeperView(deskData, (slot, groups) =>
        formatSlotPlaceholder(slot, groups, t),
      ),
    [deskData, t],
  );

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

  const roundLabel = currentRound
    ? t.desk.roundLabel
        .replace('{current}', String(currentRound.roundNumber))
        .replace('{total}', String(rounds.length))
    : '';

  return (
    <Container size="lg">
      <Stack gap={5}>
        <PageHeader
          back={{ to: backTo, label: backLabel }}
          eyebrow={eventName}
          title={tournamentLabel}
          meta={<Badge tone="primary">{t.desk.scorekeeperBadge}</Badge>}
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
                round={{
                  roundLabel,
                  kickoffTime: currentRound.kickoffTime,
                  finishedCount,
                  matchCount: currentRoundMatches.length,
                  hasStartableMatches,
                  hasNextRound,
                  allCurrentRoundDone,
                }}
                pendingStatus={pendingRoundStatus}
                onStart={() => onStartRound(activeRoundIndex)}
                onAdvance={handleTerminateRound}
              />

              {allCurrentRoundDone && hasNextRound && (
                <Alert tone="success">{t.desk.allMatchesDoneHint}</Alert>
              )}

              <ScorekeeperMatchGrid
                fieldCount={activeTournament.fieldCount}
                matches={currentRoundMatches}
                groups={activeTournament.groups}
                editState={{
                  editingFinishedId,
                  validationErrorId,
                  pendingUpdate: pendingMatchUpdate,
                }}
                actions={{
                  onScoreChange: (input) => {
                    setValidationErrorId(null);
                    onUpdateMatch(input);
                  },
                  onFinishMatch: handleFinishMatch,
                  onEditFinished: setEditingFinishedId,
                }}
              />
            </>
          )
        )}

        <ScorekeeperStandingsDrawer
          open={standingsOpen}
          onClose={() => setStandingsOpen(false)}
          tournamentLabel={tournamentLabel}
          groupStandings={standings}
          finalRankings={finalRankings}
        />
      </Stack>
    </Container>
  );
}
