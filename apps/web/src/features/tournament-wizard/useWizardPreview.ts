import { useMemo } from 'react';
import {
  evaluateTournamentTimeGuidelines,
  generatePreviewSchedule,
} from '@pitcheetah/shared/domain/schedule';
import { resolveTournamentMatches } from '@pitcheetah/shared/domain/standings';
import type { Tournament } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import type { CreateTournamentInput } from '../../api/types';
import { formatSlotPlaceholder } from '../../components/domain/formatHelpers';
import type { WizardSchedulePreview } from './wizardTypes';

export function useWizardPreview(
  draft: CreateTournamentInput,
): WizardSchedulePreview {
  const { t } = useI18n();
  return useMemo(() => {
    const raw = generatePreviewSchedule({
      id: 'wizard-preview',
      ...draft,
    });
    const fakeTour: Tournament = {
      ...draft,
      id: 'wizard-preview',
      eventId: 'wizard-event',
      confirmedTeamsCount: 0,
      schedulePublished: false,
      registrationOpen: true,
      registrationStatus: 'OPEN',
      registrations: [],
      teams: raw.teams,
      groups: raw.groups,
      matches: raw.matches,
    };
    const guidelines = evaluateTournamentTimeGuidelines({
      id: 'wizard-preview',
      ...draft,
      groups: raw.groups,
      matches: raw.matches,
    });
    return {
      teams: raw.teams,
      groups: raw.groups,
      matches: resolveTournamentMatches(fakeTour, [], (slot, groups) =>
        formatSlotPlaceholder(slot, groups, t),
      ),
      totalDurationMinutes: raw.totalDurationMinutes,
      guidelines,
    };
  }, [draft, t]);
}
