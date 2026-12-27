import { getEventTournamentDays } from '@pitcheetah/shared/domain/planner';
import type { TournamentRuleTemplate } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { TournamentFormFields } from '../../components/domain/TournamentFormFields';
import { Badge, Card, CardBody, CardHeader, Text } from '../../components/ui';
import type { Management } from './useTournamentManagement';

export function ScheduleFormatCard({
  event,
  tournament,
  previewSchedule,
  updateTournament,
  handleApiError,
  ruleTemplates,
}: Pick<
  Management,
  | 'event'
  | 'tournament'
  | 'previewSchedule'
  | 'updateTournament'
  | 'handleApiError'
> & { ruleTemplates?: TournamentRuleTemplate[] }) {
  const { t } = useI18n();
  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {t.organizer.editFormatHeading}
        </Text>
        {previewSchedule && (
          <Badge tone="neutral">
            {previewSchedule.matches.length} · {t.organizer.estimatedEndLabel}:{' '}
            {previewSchedule.estimatedEndTime}
          </Badge>
        )}
      </CardHeader>
      <CardBody>
        <TournamentFormFields
          value={{
            customName: tournament.customName,
            sfvCategory: tournament.sfvCategory,
            strengthLevels: tournament.strengthLevels,
            date: tournament.date,
            startTime: tournament.startTime,
            maxTeams: tournament.maxTeams,
            groupCount: tournament.groupCount,
            fieldCount: tournament.fieldCount,
            playersOnPitch: tournament.playersOnPitch,
            maxSquadSize: tournament.maxSquadSize,
            withReferee: tournament.withReferee,
            entryFeeChf: tournament.entryFeeChf,
            playingMode: tournament.playingMode,
            includeLowerPlacementGames: tournament.includeLowerPlacementGames,
            playTimeMinutes: tournament.playTimeMinutes,
            pauseMinutes: tournament.pauseMinutes,
            tiebreakers: tournament.tiebreakers,
            showScoresPublicly: tournament.showScoresPublicly,
            playerListRequired: tournament.playerListRequired,
            rules: tournament.rules,
          }}
          existingTournaments={event.tournaments}
          excludeTournamentId={tournament.id}
          eventDays={getEventTournamentDays(event)}
          minDate={event.startDate}
          maxDate={event.endDate}
          ruleTemplates={ruleTemplates}
          onChange={(next) =>
            updateTournament.mutate(
              { tournamentId: tournament.id, patch: next },
              { onError: handleApiError },
            )
          }
        />
      </CardBody>
    </Card>
  );
}
