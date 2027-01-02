import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
} from '@pitcheetah/shared/domain/regulations';
import { I18nProvider } from '../../../i18n/I18nContext';
import type { ApiRegistrationDto, OrganizerTournamentDto } from '../../../api/types';
import { RegistrationsTab } from '../RegistrationsTab';

vi.mock('../../../api/queries', () => ({
  useRequestEmailVerification: () => ({
    isPending: false,
    error: null,
    mutate: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function makeTournament(): OrganizerTournamentDto {
  return {
    id: 'tour-1',
    eventId: 'ev-1',
    customName: 'Junioren E',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_1'],
    date: '2027-06-12',
    startTime: '09:00',
    maxTeams: 6,
    confirmedTeamsCount: 1,
    groupCount: 1,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: false,
    playTimeMinutes: 12,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: false,
    registrationOpen: true,
    registrationStatus: 'OPEN',
    rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
    teams: [],
    groups: [],
    matches: [],
  };
}

describe('RegistrationsTab', () => {
  it('filters out CANCELLED by default, exposes Annulliert tab, supports PAID -> CONFIRMED undo and cancel confirmation', () => {
    const onChangeStatus = vi.fn();
    const regs: ApiRegistrationDto[] = [
      {
        id: 'reg-paid',
        eventId: 'ev-1',
        tournamentId: 'tour-1',
        teamName: 'FC Belp a',
        clubName: 'FC Belp',
        trainerName: 'Sandra Moser',
        trainerEmail: 'sandra@fcbelp.ch',
        trainerEmailVerified: true,
        trainerPhone: '+41 79 111 22 33',
        status: 'PAID',
        createdAt: '2027-01-01T10:00:00Z',
        players: [],
      },
      {
        id: 'reg-cancelled',
        eventId: 'ev-1',
        tournamentId: 'tour-1',
        teamName: 'FC Cancelled',
        clubName: 'FC Cancelled',
        trainerName: 'Tom Test',
        trainerEmail: 'tom@test.ch',
        trainerEmailVerified: true,
        trainerPhone: '+41 79 222 33 44',
        status: 'CANCELLED',
        createdAt: '2027-01-01T10:00:00Z',
        players: [],
      },
    ];

    render(
      <I18nProvider>
        <RegistrationsTab
          active
          tournament={makeTournament()}
          list={{ items: regs, isLoading: false }}
          statusFlags={{
            isFull: false,
            hasStarted: false,
            isCancelled: false,
            capacityFullMsg: '',
          }}
          mutations={{
            manualAdd: { isPending: false, error: null, onAdd: vi.fn() },
            registration: {
              isPending: false,
              error: null,
              onResetError: vi.fn(),
              onChangeStatus,
              onUpdateCoach: vi.fn(),
              onToggleRefund: vi.fn(),
              onError: vi.fn(),
            },
          }}
        />
      </I18nProvider>,
    );

    expect(screen.getByText('FC Belp a')).toBeTruthy();
    expect(screen.queryByText('FC Cancelled')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Als unbezahlt markieren/i }));
    expect(onChangeStatus).toHaveBeenCalledWith('reg-paid', 'CONFIRMED');

    onChangeStatus.mockClear();
    fireEvent.click(screen.getByRole('button', { name: /^Annullieren$/i }));
    expect(onChangeStatus).not.toHaveBeenCalled();
    const dialog = within(screen.getByRole('dialog'));
    fireEvent.click(dialog.getByRole('button', { name: /^Annullieren$/i }));
    expect(onChangeStatus).toHaveBeenCalledWith(
      'reg-paid',
      'CANCELLED',
      expect.any(Function),
    );

    fireEvent.click(screen.getByRole('tab', { name: /Annulliert/i }));
    expect(screen.getByText('FC Cancelled')).toBeTruthy();
  });

  it('defaults to Cancelled tab on a cancelled tournament and toggles offline refund status', () => {
    const onToggleRefund = vi.fn();
    const cancelledRegs: ApiRegistrationDto[] = [
      {
        id: 'reg-refund',
        eventId: 'ev-1',
        tournamentId: 'tour-1',
        teamName: 'FC Rückzahlung',
        clubName: 'FC Test',
        trainerName: 'Anna Coach',
        trainerEmail: 'anna@test.ch',
        trainerEmailVerified: true,
        trainerPhone: '+41 79 333 44 55',
        status: 'CANCELLED',
        cancelledBy: 'TOURNAMENT_CANCELLED',
        cancellationReason: 'Zu wenige Anmeldungen',
        refundRequired: true,
        refundProcessed: false,
        createdAt: '2027-01-01T10:00:00Z',
        players: [],
      },
    ];

    render(
      <I18nProvider>
        <RegistrationsTab
          active
          tournament={{ ...makeTournament(), registrationStatus: 'CANCELLED', cancelled: true }}
          list={{ items: cancelledRegs, isLoading: false }}
          statusFlags={{
            isFull: false,
            hasStarted: false,
            isCancelled: true,
            capacityFullMsg: '',
          }}
          mutations={{
            manualAdd: { isPending: false, error: null, onAdd: vi.fn() },
            registration: {
              isPending: false,
              error: null,
              onResetError: vi.fn(),
              onChangeStatus: vi.fn(),
              onUpdateCoach: vi.fn(),
              onToggleRefund,
              onError: vi.fn(),
            },
          }}
        />
      </I18nProvider>,
    );

    expect(screen.getByText('FC Rückzahlung')).toBeTruthy();
    expect(screen.getByText('Turnier abgesagt')).toBeTruthy();
    expect(screen.getByText('Rückzahlung offen')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Team manuell hinzufügen/i })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Rückzahlung erledigt/i }));
    expect(onToggleRefund).toHaveBeenCalledWith('reg-refund', true);
  });
});
