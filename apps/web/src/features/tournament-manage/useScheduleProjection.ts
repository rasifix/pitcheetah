import { useMemo } from 'react';
import { generatePreviewSchedule } from '@pitcheetah/shared/domain/schedule';
import { calculateGroupStandings } from '@pitcheetah/shared/domain/standings';
import { resolveDtoMatches } from '../../api/projections';
import { useI18n } from '../../i18n/I18nContext';
import { formatSlotPlaceholder } from '../../components/domain/formatHelpers';

import type { OrganizerTournamentDto } from '../../api/types';

export function useScheduleProjection(tournament: OrganizerTournamentDto) {
  const { t } = useI18n();
  return useMemo(() => {
    const teamsWithPlayers = tournament.teams.map((tm) => ({
      ...tm,
      players: [],
    }));
    const gs = tournament.groups.map((g) =>
      calculateGroupStandings(
        g,
        teamsWithPlayers,
        tournament.matches,
        tournament.tiebreakers,
      ),
    );
    const resolved = resolveDtoMatches(tournament, gs, (slot, groups) =>
      formatSlotPlaceholder(slot, groups, t),
    );

    const previewRaw = generatePreviewSchedule(tournament, teamsWithPlayers);
    const previewResolved = resolveDtoMatches(
      {
        teams: previewRaw.teams,
        groups: previewRaw.groups,
        matches: previewRaw.matches,
      },
      [],
      (slot, groups) => formatSlotPlaceholder(slot, groups, t),
    );

    return {
      standings: gs,
      resolvedMatches: resolved,
      previewSchedule: {
        teams: previewRaw.teams,
        groups: previewRaw.groups,
        matches: previewResolved,
        estimatedEndTime: previewRaw.estimatedEndTime,
      },
    };
  }, [tournament, t]);
}
