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

import type {
  ApiRegistrationDto,
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../api/types';
import { useScheduleProjection } from './useScheduleProjection';

export function useTournamentManagement(
  event: OrganizerEventDetailDto,
  tournament: OrganizerTournamentDto,
) {
  const { t } = useI18n();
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
    setActionError(
      err instanceof HttpApiError ? err.message : t.common.saveChangeError,
    );
  };

  const projection = useScheduleProjection(tournament);
  return {
    event,
    tournament,
    actionError,
    handleApiError,
    hasStarted,
    isFull,
    capacityFullMsg,
    updateTournament,
    updateReg,
    addManualReg,
    generateSchedule,
    replaceGroups,
    ruleTemplates,
    updateGroupOrder,
    publishSchedule,
    overrideMatch,
    purgePlayerLists,
    ...projection,
  };
}
export type Management = ReturnType<typeof useTournamentManagement> & {
  registrations: ApiRegistrationDto[];
  registrationsLoading: boolean;
};
