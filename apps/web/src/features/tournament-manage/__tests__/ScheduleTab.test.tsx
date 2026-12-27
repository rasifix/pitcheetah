import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
} from '@pitcheetah/shared/domain/regulations';
import { I18nProvider } from '../../../i18n/I18nContext';
import type { OrganizerEventDetailDto, OrganizerTournamentDto } from '../../../api/types';
import { ScheduleTab } from '../ScheduleTab';

function makeTournament(
  overrides: Partial<OrganizerTournamentDto> = {},
): OrganizerTournamentDto {
  return {
    id: 'tour-1',
    eventId: 'ev-1',
    customName: 'Junioren E · 2. Stärkeklasse',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_2'],
    date: '2027-06-12',
    startTime: '09:00',
    maxTeams: 6,
    confirmedTeamsCount: 0,
    groupCount: 1,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    playTimeMinutes: 12,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: false,
    registrationOpen: true,
    registrationStatus: 'CLOSED',
    rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
    teams: [],
    groups: [],
    matches: [],
    ...overrides,
  };
}

function makeEvent(tournament: OrganizerTournamentDto): OrganizerEventDetailDto {
  return {
    id: 'ev-1',
    name: 'Testturnier',
    clubName: 'FC Test',
    regionalAssociation: 'FVBJ',
    venue: 'Sportplatz',
    contactEmail: 'ok@fctest.ch',
    contactEmailVerified: true,
    startDate: '2027-06-12',
    endDate: '2027-06-12',
    tournamentDays: ['2027-06-12'],
    dayStartTime: '08:00',
    dayEndTime: '19:00',
    published: false,
    organizers: [{ userId: 'u-1', name: 'Max Muster', email: 'ok@fctest.ch' }],
    pendingOrganizerInvitations: [],
    sharedDesk: { eventCode: 'TEST27' },
    regulations: {
      entries: [],
    },
    tournaments: [tournament],
  };
}

describe('ScheduleTab', () => {
  it('enables schedule generation with 0 registered teams so private Events can be published', () => {
    const tournament = makeTournament({ teams: [], matches: [], maxTeams: 6 });
    const mutate = vi.fn();

    render(
      <I18nProvider>
        <ScheduleTab
          event={makeEvent(tournament)}
          tournament={tournament}
          hasStarted={false}
          generateSchedule={{ isPending: false, mutate } as never}
          publishSchedule={{ isPending: false, mutate: vi.fn() } as never}
          replaceGroups={{ isPending: false, mutate: vi.fn() } as never}
          updateTournament={{ isPending: false, mutate: vi.fn() } as never}
          previewSchedule={{ teams: [], groups: [], matches: [], estimatedEndTime: '11:00' }}
          resolvedMatches={[]}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const generateBtn = screen.getByRole('button', {
      name: /Gruppen & Spielplan/i,
    }) as HTMLButtonElement;
    expect(generateBtn.disabled).toBe(false);
    fireEvent.click(generateBtn);
    expect(mutate).toHaveBeenCalledTimes(1);
  });

  it('disables schedule generation once schedule is published or tournament has started', () => {
    const tournament = makeTournament({ schedulePublished: true });

    render(
      <I18nProvider>
        <ScheduleTab
          event={makeEvent(tournament)}
          tournament={tournament}
          hasStarted={false}
          generateSchedule={{ isPending: false, mutate: vi.fn() } as never}
          publishSchedule={{ isPending: false, mutate: vi.fn() } as never}
          replaceGroups={{ isPending: false, mutate: vi.fn() } as never}
          updateTournament={{ isPending: false, mutate: vi.fn() } as never}
          previewSchedule={{ teams: [], groups: [], matches: [], estimatedEndTime: '11:00' }}
          resolvedMatches={[]}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const generateBtn = screen.getByRole('button', {
      name: /Gruppen & Spielplan/i,
    }) as HTMLButtonElement;
    expect(generateBtn.disabled).toBe(true);
  });

  it('renders Spielerliste as a checkbox in tournament settings and toggles playerListRequired', () => {
    const tournament = makeTournament({ playerListRequired: true });
    const updateMutate = vi.fn();

    render(
      <I18nProvider>
        <ScheduleTab
          event={makeEvent(tournament)}
          tournament={tournament}
          hasStarted={false}
          generateSchedule={{ isPending: false, mutate: vi.fn() } as never}
          publishSchedule={{ isPending: false, mutate: vi.fn() } as never}
          replaceGroups={{ isPending: false, mutate: vi.fn() } as never}
          updateTournament={{ isPending: false, mutate: updateMutate } as never}
          previewSchedule={{ teams: [], groups: [], matches: [], estimatedEndTime: '11:00' }}
          resolvedMatches={[]}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const checkbox = screen.getByRole('checkbox', {
      name: 'Spielerliste',
    }) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);

    fireEvent.click(checkbox);
    expect(updateMutate).toHaveBeenCalledWith(
      {
        tournamentId: tournament.id,
        patch: expect.objectContaining({ playerListRequired: false }),
      },
      expect.any(Object),
    );
  });

  it('keeps the format editor available after the Event is published until the schedule is published', () => {
    const tournament = makeTournament({
      maxTeams: 6,
      groupCount: 2,
      playingMode: 'GROUP_AND_PLACEMENT',
      schedulePublished: false,
      matches: [
        {
          id: 'm1',
          tournamentId: 'tour-1',
          stage: 'GROUP',
          groupId: 'g1',
          fieldNumber: 1,
          kickoffTime: '09:00',
          homeSlot: { type: 'TEAM', teamId: 'tour-1-slot-001' },
          awaySlot: { type: 'TEAM', teamId: 'tour-1-slot-002' },
          status: 'SCHEDULED',
        },
      ],
    });
    const publishedEvent = { ...makeEvent(tournament), published: true };
    const updateMutate = vi.fn();

    render(
      <I18nProvider>
        <ScheduleTab
          event={publishedEvent}
          tournament={tournament}
          hasStarted={false}
          generateSchedule={{ isPending: false, mutate: vi.fn() } as never}
          publishSchedule={{ isPending: false, mutate: vi.fn() } as never}
          replaceGroups={{ isPending: false, mutate: vi.fn() } as never}
          updateTournament={{ isPending: false, mutate: updateMutate } as never}
          previewSchedule={{ teams: [], groups: [], matches: [], estimatedEndTime: '11:00' }}
          resolvedMatches={[]}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const maxTeamsInput = screen.getByLabelText('Anzahl Teams') as HTMLInputElement;
    fireEvent.change(maxTeamsInput, { target: { value: '5' } });
    expect(updateMutate).toHaveBeenCalledWith(
      {
        tournamentId: tournament.id,
        patch: expect.objectContaining({
          maxTeams: 5,
          groupCount: 1,
        }),
      },
      expect.any(Object),
    );
  });

  it('keeps the public scores toggle accessible on Gruppen & Spielplan after schedule publication', () => {
    const tournament = makeTournament({
      schedulePublished: true,
      showScoresPublicly: true,
    });
    const updateMutate = vi.fn();

    render(
      <I18nProvider>
        <ScheduleTab
          event={makeEvent(tournament)}
          tournament={tournament}
          hasStarted={false}
          generateSchedule={{ isPending: false, mutate: vi.fn() } as never}
          publishSchedule={{ isPending: false, mutate: vi.fn() } as never}
          replaceGroups={{ isPending: false, mutate: vi.fn() } as never}
          updateTournament={{ isPending: false, mutate: updateMutate } as never}
          previewSchedule={{ teams: [], groups: [], matches: [], estimatedEndTime: '11:00' }}
          resolvedMatches={[]}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const checkbox = screen.getByLabelText(
      'Resultate & Rangliste öffentlich anzeigen',
    );
    fireEvent.click(checkbox);
    expect(updateMutate).toHaveBeenCalledWith(
      {
        tournamentId: tournament.id,
        patch: { showScoresPublicly: false },
      },
      expect.any(Object),
    );
  });
});
