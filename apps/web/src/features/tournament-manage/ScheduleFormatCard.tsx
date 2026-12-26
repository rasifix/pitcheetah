import { getEventTournamentDays } from '@pitcheetah/shared/domain/planner';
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
}: Pick<
  Management,
  | 'event'
  | 'tournament'
  | 'previewSchedule'
  | 'updateTournament'
  | 'handleApiError'
>) {
  const { s2 } = useI18n();
  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {s2.organizer.editFormatHeading}
        </Text>
        {previewSchedule && (
          <Badge tone="neutral">
            {previewSchedule.matches.length} · {s2.organizer.estimatedEndLabel}:{' '}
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
