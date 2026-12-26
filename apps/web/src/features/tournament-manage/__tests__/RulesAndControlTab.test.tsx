import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RULE_PRESETS } from '@pitcheetah/shared/domain/regulations';
import { I18nProvider } from '../../../i18n/I18nContext';
import type { ApiRegistrationDto, OrganizerTournamentDto } from '../../../api/types';
import { MatchOverrideCard } from '../MatchOverrideCard';
import { RulesAndControlTab } from '../RulesAndControlTab';

afterEach(() => {
  cleanup();
});

function makeTournament(): OrganizerTournamentDto {
  return {
    id: 'tour-1',
    eventId: 'ev-1',
    customName: 'Junioren E',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_2'],
    date: '2027-06-12',
    startTime: '09:00',
    maxTeams: 4,
    confirmedTeamsCount: 2,
    groupCount: 1,
    fieldCount: 1,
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
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'LIVE',
    rules: { ...RULE_PRESETS.SFV_INDOOR_FUTSAL },
    teams: [
      { id: 'tour-1-slot-001', name: 'FC Belp a', clubName: 'FC Belp', groupId: 'g1' },
      { id: 'tour-1-slot-002', name: 'SC Bern a', clubName: 'SC Bern', groupId: 'g1' },
      { id: 'tour-1-slot-003', name: 'Team 3', clubName: '', groupId: 'g1' },
    ],
    groups: [{ id: 'g1', name: 'A', teamIds: ['tour-1-slot-001', 'tour-1-slot-002'] }],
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
  };
}

function makeReg(overrides: Partial<ApiRegistrationDto>): ApiRegistrationDto {
  return {
    id: 'reg-1',
    eventId: 'ev-1',
    tournamentId: 'tour-1',
    teamName: 'FC Belp a',
    clubName: 'FC Belp',
    trainerName: 'Sandra Moser',
    trainerEmail: 'sandra@fcbelp.ch',
    trainerEmailVerified: true,
    trainerPhone: '+41 79 111 22 33',
    status: 'CONFIRMED',
    createdAt: '2027-05-01T10:00:00.000Z',
    players: [],
    ...overrides,
  };
}

describe('RulesAndControlTab', () => {
  it('submits the real registrationId rather than the slot ID and filters out non-active registrations', () => {
    const updateRegMutate = vi.fn();
    const registrations: ApiRegistrationDto[] = [
      makeReg({ id: 'reg-real-1', teamName: 'FC Belp a', status: 'CONFIRMED' }),
      makeReg({ id: 'reg-real-2', teamName: 'SC Bern a', status: 'PAID' }),
      makeReg({ id: 'reg-pending', teamName: 'FC Pending', status: 'PENDING' }),
      makeReg({ id: 'reg-cancelled', teamName: 'FC Cancelled', status: 'CANCELLED' }),
    ];

    render(
      <I18nProvider>
        <RulesAndControlTab
          tournament={makeTournament()}
          registrations={registrations}
          updateReg={{ isPending: false, mutate: updateRegMutate } as never}
          overrideMatch={{ isPending: false, mutate: vi.fn() } as never}
          handleApiError={vi.fn()}
          resolvedMatches={[]}
          updateGroupOrder={{ isPending: false, mutate: vi.fn() } as never}
          updateTournament={{ isPending: false, mutate: vi.fn() } as never}
          standings={[]}
          active
        />
      </I18nProvider>,
    );

    const select = screen.getByLabelText('Team auswählen') as HTMLSelectElement;
    const optionValues = Array.from(select.options).map((o) => o.value);
    expect(optionValues).toEqual(['', 'reg-real-1', 'reg-real-2']);

    fireEvent.change(select, { target: { value: 'reg-real-1' } });
    const markBtn = screen.getByRole('button', { name: /Nicht-Erscheinen/i });
    fireEvent.click(markBtn);

    expect(updateRegMutate).toHaveBeenCalledWith(
      { registrationId: 'reg-real-1', patch: { status: 'NO_SHOW' } },
      expect.any(Object),
    );
  });

  it('renders penalty steppers on tied knockout matches and confirms forfeit in MatchOverrideCard', () => {
    const overrideMutate = vi.fn();
    render(
      <I18nProvider>
        <MatchOverrideCard
          resolvedMatches={[
            {
              id: 'm-final',
              tournamentId: 'tour-1',
              stage: 'FINAL',
              fieldNumber: 1,
              kickoffTime: '11:30',
              homeSlot: { type: 'TEAM', teamId: 't1' },
              awaySlot: { type: 'TEAM', teamId: 't2' },
              homeDisplayName: 'FC Belp',
              awayDisplayName: 'SC Bern',
              status: 'FINISHED',
              regularScore: { home: 1, away: 1 },
              penaltyScore: { home: 3, away: 2 },
            },
          ]}
          overrideMatch={{
            isPending: false,
            error: null,
            variables: undefined,
            reset: vi.fn(),
            mutate: overrideMutate,
          } as never}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    expect(screen.getByText(/Penaltyschiessen/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Forfait Heim/i }));
    expect(overrideMutate).not.toHaveBeenCalled();
    const dialog = within(screen.getByRole('dialog'));
    fireEvent.click(dialog.getByRole('button', { name: /Forfait Heim/i }));
    expect(overrideMutate).toHaveBeenCalledWith(
      { matchId: 'm-final', body: { forfeitedSide: 'HOME' } },
      expect.any(Object),
    );
  });
});
