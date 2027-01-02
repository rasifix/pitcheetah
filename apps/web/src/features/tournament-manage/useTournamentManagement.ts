import { useState } from 'react';
import { HttpApiError } from '../../api/client';
import {
  useAddManualRegistration,
  useGenerateSchedule,
  useOverrideMatch,
  usePublishSchedule,
  usePurgeEventPlayerLists,
  useReplaceGroups,
  useRuleTemplates,
  useUpdateGroupOrder,
  useUpdateOrganizerRegistration,
  useUpdateTournament,
} from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { useToast } from '../../components/ui';
import type {
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../api/types';
import { useScheduleProjection } from './useScheduleProjection';
import type {
  ManualRegistrationActions,
  MatchdayTabActions,
  MatchOverrideActions,
  MutationCallbacks,
  PurgePlayerListsActions,
  RegistrationMutationActions,
  ScheduleTabActions,
  TournamentPatch,
} from './types';

function formatMutationError(err: unknown, fallback: string): string | null {
  if (!err) return null;
  if (err instanceof HttpApiError || err instanceof Error) return err.message;
  return fallback;
}

export function useTournamentManagement(
  event: OrganizerEventDetailDto,
  tournament: OrganizerTournamentDto,
) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const eventId = event.id;
  const tournamentId = tournament.id;
  const addManualReg = useAddManualRegistration(eventId, tournamentId);
  const updateReg = useUpdateOrganizerRegistration(eventId, tournamentId);
  const updateTournament = useUpdateTournament(eventId);
  const generateSchedule = useGenerateSchedule(eventId, tournamentId);
  const replaceGroups = useReplaceGroups(eventId, tournamentId);
  const updateGroupOrder = useUpdateGroupOrder(eventId, tournamentId);
  const publishSchedule = usePublishSchedule(eventId, tournamentId);
  const overrideMatch = useOverrideMatch(eventId, tournamentId);
  const purgePlayerLists = usePurgeEventPlayerLists(eventId);
  const ruleTemplates = useRuleTemplates('de').data?.tournamentTemplates;
  const [actionError, setActionError] = useState<string | null>(null);
  const hasStarted = tournament.matches.some((m) => m.status !== 'SCHEDULED');
  const isFull = tournament.confirmedTeamsCount >= tournament.maxTeams;
  const capacityFullMsg = t.organizer.capacityFullWarning
    .replace('{confirmed}', String(tournament.confirmedTeamsCount))
    .replace('{max}', String(tournament.maxTeams));

  const handleApiError = (err: unknown) => {
    setActionError(err instanceof HttpApiError ? err.message : t.common.saveChangeError);
  };

  const withSavedFeedback = (onSuccess?: () => void) => ({
    onSuccess: () => {
      notifySuccess(t.common.changesSaved);
      onSuccess?.();
    },
    onError: handleApiError,
  });

  const onUpdateTournament = (patch: TournamentPatch, callbacks?: MutationCallbacks) => {
    setActionError(null);
    updateTournament.mutate(
      { tournamentId: tournament.id, patch },
      {
        onSuccess: () => {
          notifySuccess(t.common.changesSaved);
          callbacks?.onSuccess?.();
        },
        onError: (err) => {
          handleApiError(err);
          callbacks?.onError?.(err);
        },
      },
    );
  };

  const registrationActions: RegistrationMutationActions = {
    isPending: updateReg.isPending,
    pendingRegId: updateReg.isPending ? updateReg.variables?.registrationId : undefined,
    pendingStatus: updateReg.isPending ? updateReg.variables?.patch.status : undefined,
    error: formatMutationError(updateReg.error, t.common.actionFailed),
    onResetError: () => updateReg.reset(),
    onChangeStatus: (registrationId, status, onSuccess) =>
      updateReg.mutate({ registrationId, patch: { status } }, withSavedFeedback(onSuccess)),
    onUpdateCoach: (registrationId, patch, onSuccess) =>
      updateReg.mutate(
        { registrationId, patch },
        {
          onSuccess: () => {
            notifySuccess(t.trainerPortal.responsibleSavedFeedback);
            onSuccess?.();
          },
          onError: handleApiError,
        },
      ),
    onToggleRefund: (registrationId, refundProcessed) =>
      updateReg.mutate(
        { registrationId, patch: { refundProcessed } },
        {
          onSuccess: () =>
            notifySuccess(
              refundProcessed
                ? t.organizer.refundMarkedDoneFeedback
                : t.organizer.refundReopenedFeedback,
            ),
          onError: handleApiError,
        },
      ),
    onError: handleApiError,
  };

  const manualAdd: ManualRegistrationActions = {
    isPending: addManualReg.isPending,
    error: formatMutationError(addManualReg.error, t.common.actionFailed),
    onAdd: (input, onSuccess) => addManualReg.mutate(input, withSavedFeedback(onSuccess)),
  };

  const purge: PurgePlayerListsActions = {
    isPending: purgePlayerLists.isPending,
    error: formatMutationError(purgePlayerLists.error, t.common.actionFailed),
    onPurge: (onSuccess) => purgePlayerLists.mutate(undefined, withSavedFeedback(onSuccess)),
  };

  const scheduleActions: ScheduleTabActions = {
    isGenerating: generateSchedule.isPending,
    isPublishing: publishSchedule.isPending,
    publishError: formatMutationError(publishSchedule.error, t.common.actionFailed),
    isReplacingGroups: replaceGroups.isPending,
    onGenerate: () => generateSchedule.mutate(undefined, withSavedFeedback()),
    onResetPublishError: () => publishSchedule.reset(),
    onPublish: (onSuccess) => publishSchedule.mutate(undefined, withSavedFeedback(onSuccess)),
    onReplaceGroups: (nextGroups) => replaceGroups.mutate(nextGroups, withSavedFeedback()),
  };

  const overrideActions: MatchOverrideActions = {
    isPending: overrideMatch.isPending,
    pendingMatchId: overrideMatch.isPending
      ? overrideMatch.variables?.matchId
      : undefined,
    pendingRegularScore: overrideMatch.isPending
      ? overrideMatch.variables?.body.regularScore
      : undefined,
    pendingPenaltyScore: overrideMatch.isPending
      ? overrideMatch.variables?.body.penaltyScore
      : undefined,
    error: formatMutationError(overrideMatch.error, t.common.actionFailed),
    onResetError: () => overrideMatch.reset(),
    onOverride: (matchId, body, onSuccess) =>
      overrideMatch.mutate(
        { matchId, body },
        {
          onSuccess: () => {
            notifySuccess(t.common.changesSaved);
            onSuccess?.();
          },
          onError: handleApiError,
        },
      ),
  };

  const matchdayActions: MatchdayTabActions = {
    isMarkingNoShow:
      updateReg.isPending && updateReg.variables?.patch.status === 'NO_SHOW',
    isUpdatingGroupOrder: updateGroupOrder.isPending,
    pendingGroupOrderId: updateGroupOrder.isPending
      ? updateGroupOrder.variables?.groupId
      : undefined,
    onMarkNoShow: (registrationId, onSuccess) =>
      updateReg.mutate(
        { registrationId, patch: { status: 'NO_SHOW' } },
        {
          onSuccess: () => {
            notifySuccess(t.common.changesSaved);
            onSuccess?.();
          },
          onError: handleApiError,
        },
      ),
    onUpdateGroupOrder: (groupId, manualRankOrder) =>
      updateGroupOrder.mutate(
        { groupId, manualRankOrder },
        {
          onSuccess: () => notifySuccess(t.common.changesSaved),
          onError: handleApiError,
        },
      ),
    override: overrideActions,
  };

  const projection = useScheduleProjection(tournament);

  return {
    actionError,
    hasStarted,
    isFull,
    capacityFullMsg,
    ruleTemplates,
    isUpdatingTournament: updateTournament.isPending,
    onUpdateTournament,
    registrationActions,
    manualAdd,
    purge,
    scheduleActions,
    matchdayActions,
    ...projection,
  };
}
