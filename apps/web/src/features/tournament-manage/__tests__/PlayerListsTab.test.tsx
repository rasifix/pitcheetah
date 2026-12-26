import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RULE_PRESETS } from '@pitcheetah/shared/domain/regulations';
import { I18nProvider } from '../../../i18n/I18nContext';
import type { OrganizerEventDetailDto, OrganizerTournamentDto } from '../../../api/types';
import { PlayerListsTab } from '../PlayerListsTab';
import { TournamentManage } from '../TournamentManage';

afterEach(() => {
  cleanup();
});

function makeTournament(
  overrides: Partial<OrganizerTournamentDto> = {},
): OrganizerTournamentDto {
  return {
    id: 'tour-1',
    eventId: 'ev-1',
    customName: 'Junioren E',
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
    registrationStatus: 'OPEN',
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

describe('PlayerListsTab', () => {
  it('renders Spielerliste as a checkbox and toggles playerListRequired', () => {
    const tournament = makeTournament({ playerListRequired: true });
    const updateMutate = vi.fn();

    render(
      <I18nProvider>
        <PlayerListsTab
          event={makeEvent(tournament)}
          tournament={tournament}
          registrations={[]}
          hasStarted={false}
          updateTournament={{ isPending: false, mutate: updateMutate } as never}
          purgePlayerLists={{ isPending: false, mutate: vi.fn() } as never}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const checkbox = screen.getByRole('checkbox', {
      name: 'Spielerliste',
    }) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
    expect(checkbox.disabled).toBe(false);

    fireEvent.click(checkbox);
    expect(updateMutate).toHaveBeenCalledWith(
      {
        tournamentId: tournament.id,
        patch: { playerListRequired: false },
      },
      expect.any(Object),
    );
  });

  it('disables the Spielerliste checkbox after kickoff', () => {
    const tournament = makeTournament({ playerListRequired: false });

    render(
      <I18nProvider>
        <PlayerListsTab
          event={makeEvent(tournament)}
          tournament={tournament}
          registrations={[]}
          hasStarted
          updateTournament={{ isPending: false, mutate: vi.fn() } as never}
          purgePlayerLists={{ isPending: false, mutate: vi.fn() } as never}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const checkbox = screen.getByRole('checkbox', {
      name: 'Spielerliste',
    }) as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
    expect(checkbox.disabled).toBe(true);
  });

  it('hides the Spielerlisten tab in TournamentManage when playerListRequired is false', () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const withoutPlayerList = makeTournament({ playerListRequired: false });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <I18nProvider>
            <TournamentManage
              event={makeEvent(withoutPlayerList)}
              tournament={withoutPlayerList}
              registrations={[]}
              registrationsLoading={false}
            />
          </I18nProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.queryByRole('tab', { name: 'Spielerlisten' })).toBeNull();

    cleanup();

    const withPlayerList = makeTournament({ playerListRequired: true });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <I18nProvider>
            <TournamentManage
              event={makeEvent(withPlayerList)}
              tournament={withPlayerList}
              registrations={[]}
              registrationsLoading={false}
            />
          </I18nProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByRole('tab', { name: 'Spielerlisten' })).toBeTruthy();
  });
});
