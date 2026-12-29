import { useNavigate } from 'react-router-dom';
import {
  DEFAULT_DAY_END_TIME,
  DEFAULT_DAY_START_TIME,
  getEventTournamentDays,
} from '@pitcheetah/shared/domain/planner';
import {
  useUpdateEvent,
  useUpdateTournament,
} from '../../api/queries';
import { EventSchedulePlanner } from './planner/EventSchedulePlanner';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Stack, useToast } from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';

export function DayPlannerTab({ event }: { event: OrganizerEventDetailDto }) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const navigate = useNavigate();
  const updateEvent = useUpdateEvent(event.id);
  const updateTournament = useUpdateTournament(event.id);
  const eventDays = getEventTournamentDays(event);
  return (
    <Stack gap={4}>
      {(updateEvent.error || updateTournament.error) && <Alert tone="danger">{t.common.actionFailed}</Alert>}
      <EventSchedulePlanner
        scheduleWindow={{
          startDate: event.startDate,
          endDate: event.endDate,
          days: eventDays,
          onChangeDays: (nextDays) =>
            updateEvent
              .mutateAsync({ tournamentDays: nextDays })
              .then(
                () => {
                  notifySuccess(t.common.changesSaved);
                  return true;
                },
                () => false,
              ),
          dayStartTime: event.dayStartTime ?? DEFAULT_DAY_START_TIME,
          dayEndTime: event.dayEndTime ?? DEFAULT_DAY_END_TIME,
        }}
        getTournamentHref={(tournamentId) =>
          `/organizer/events/${event.id}/tournaments/${tournamentId}?tab=format`
        }
        items={event.tournaments.map((tour) => ({
          id: tour.id,
          locked:
            tour.schedulePublished ||
            tour.matches.some((m) => m.status !== 'SCHEDULED'),
          customName: tour.customName,
          sfvCategory: tour.sfvCategory,
          strengthLevels: tour.strengthLevels,
          date: tour.date,
          startTime: tour.startTime,
          maxTeams: tour.maxTeams,
          groupCount: tour.groupCount,
          fieldCount: tour.fieldCount,
          playersOnPitch: tour.playersOnPitch,
          maxSquadSize: tour.maxSquadSize,
          withReferee: tour.withReferee,
          entryFeeChf: tour.entryFeeChf,
          playingMode: tour.playingMode,
          includeLowerPlacementGames: tour.includeLowerPlacementGames,
          playTimeMinutes: tour.playTimeMinutes,
          pauseMinutes: tour.pauseMinutes,
          tiebreakers: tour.tiebreakers,
          showScoresPublicly: tour.showScoresPublicly,
          playerListRequired: tour.playerListRequired,
          rules: tour.rules,
        }))}
        onUpdateItem={(id, next) => {
          const { sfvCategory: _fixedCategory, ...patch } = next;
          return updateTournament
            .mutateAsync({ tournamentId: id, patch })
            .then(
              () => {
                notifySuccess(t.common.changesSaved);
                return true;
              },
              () => false,
            );
        }}
        onAddAnother={
          event.published
            ? undefined
            : () => navigate(`/organizer/events/${event.id}/tournaments/new`)
        }
      />
    </Stack>
  );
}
