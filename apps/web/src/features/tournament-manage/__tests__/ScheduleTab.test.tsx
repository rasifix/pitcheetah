import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RULE_PRESETS } from '@pitcheetah/shared/domain/regulations';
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
    rules: { ...RULE_PRESETS.SFV_INDOOR_FUTSAL },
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
      shinGuardsMandatory: true,
      oneTeamPerPlayerInCategory: true,
      maxCoachesOnBench: 2,
      noSmokingInVenue: true,
      noFoodInPlayingArea: true,
      cancellationPolicyText: '',
      liabilityDisclaimerText: '',
      awardsPolicyText: '',
    },
    tournaments: [tournament],
  };
}

describe('ScheduleTab (B-3)', () => {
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
});
