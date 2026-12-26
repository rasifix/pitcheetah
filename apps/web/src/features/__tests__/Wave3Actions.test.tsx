import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RULE_PRESETS } from '@pitcheetah/shared/domain/regulations';
import { I18nProvider } from '../../i18n/I18nContext';
import type {
  ApiRegistrationDto,
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
  TrainerRegistrationEntryDto,
} from '../../api/types';
import { ProfileForm } from '../profile';
import { EventHeader } from '../event-workspace/EventHeader';
import { RegistrationsTab } from '../tournament-manage/RegistrationsTab';
import { MatchOverrideCard } from '../tournament-manage/MatchOverrideCard';
import { TrainerRegistrations } from '../trainer/TrainerRegistrations';

const mocks = vi.hoisted(() => ({
  updateProfileMutate: vi.fn(),
  deleteEventMutate: vi.fn(),
  unpublishEventMutate: vi.fn(),
  publishEventMutate: vi.fn(),
  resendVerificationMutate: vi.fn(),
}));

vi.mock('../../api/queries', () => ({
  useUpdateProfile: () => ({
    isPending: false,
    error: null,
    mutate: mocks.updateProfileMutate,
  }),
  useDeleteEvent: () => ({
    isPending: false,
    error: null,
    reset: vi.fn(),
    mutate: mocks.deleteEventMutate,
  }),
  useUnpublishEvent: () => ({
    isPending: false,
    error: null,
    reset: vi.fn(),
    mutate: mocks.unpublishEventMutate,
  }),
  usePublishEvent: () => ({
    isPending: false,
    isError: false,
    error: null,
    mutate: mocks.publishEventMutate,
  }),
  useRequestEmailVerification: () => ({
    isPending: false,
    error: null,
    mutate: mocks.resendVerificationMutate,
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function makeTournament(
  overrides: Partial<OrganizerTournamentDto> = {},
): OrganizerTournamentDto {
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
    rules: { ...RULE_PRESETS.SFV_INDOOR_FUTSAL },
    teams: [],
    groups: [],
    matches: [],
    ...overrides,
  };
}

function makeEvent(
  overrides: Partial<OrganizerEventDetailDto> = {},
): OrganizerEventDetailDto {
  return {
    id: 'ev-1',
    name: '30. Buchsi-Cup 2027',
    clubName: 'SC Münchenbuchsee',
    regionalAssociation: 'FVBJ',
    venue: 'Bodenackerhalle',
    contactEmail: 'ok@scbuchsi.ch',
    contactEmailVerified: true,
    startDate: '2027-06-12',
    endDate: '2027-06-13',
    tournamentDays: ['2027-06-12', '2027-06-13'],
    dayStartTime: '08:00',
    dayEndTime: '19:00',
    published: false,
    organizers: [{ userId: 'u-1', name: 'Marc Keller', email: 'ok@scbuchsi.ch' }],
    pendingOrganizerInvitations: [],
    sharedDesk: { eventCode: 'BUCHSI27' },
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
    tournaments: [],
    ...overrides,
  };
}

describe('Wave 3 UI Actions & Safety', () => {
  it('ProfileForm disables submit when pristine and submits trimmed updates', () => {
    render(
      <I18nProvider>
        <ProfileForm
          initial={{
            firstName: 'Sandra',
            lastName: 'Moser',
            email: 'sandra@fcbelp.ch',
            phone: '+41 79 111 22 33',
            defaultClubName: 'FC Belp',
          }}
        />
      </I18nProvider>,
    );

    const saveBtn = screen.getByRole('button', {
      name: /Profil speichern/i,
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText(/Standardverein/i), {
      target: { value: '  FC Bern  ' },
    });
    expect(saveBtn.disabled).toBe(false);

    fireEvent.click(saveBtn);
    expect(mocks.updateProfileMutate).toHaveBeenCalledWith(
      {
        firstName: 'Sandra',
        lastName: 'Moser',
        phone: '+41 79 111 22 33',
        defaultClubName: 'FC Bern',
      },
      expect.any(Object),
    );
  });

  it('RegistrationsTab filters out CANCELLED by default, exposes Annulliert tab, supports PAID -> CONFIRMED undo and cancel confirmation', () => {
    const updateMutate = vi.fn();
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
          isFull={false}
          hasStarted={false}
          tournament={makeTournament()}
          registrations={regs}
          registrationsLoading={false}
          capacityFullMsg=""
          handleApiError={vi.fn()}
          addManualReg={{ isPending: false, mutate: vi.fn() } as never}
          updateReg={{
            isPending: false,
            error: null,
            variables: undefined,
            reset: vi.fn(),
            mutate: updateMutate,
          } as never}
        />
      </I18nProvider>,
    );

    // Default active tab shows PAID team and hides CANCELLED team
    expect(screen.getByText('FC Belp a')).toBeTruthy();
    expect(screen.queryByText('FC Cancelled')).toBeNull();

    // Undo PAID -> CONFIRMED works
    fireEvent.click(screen.getByRole('button', { name: /Als unbezahlt markieren/i }));
    expect(updateMutate).toHaveBeenCalledWith(
      { registrationId: 'reg-paid', patch: { status: 'CONFIRMED' } },
      expect.any(Object),
    );

    // Cancelling PAID team requires confirmation dialog
    updateMutate.mockClear();
    fireEvent.click(screen.getByRole('button', { name: /^Annullieren$/i }));
    expect(updateMutate).not.toHaveBeenCalled();
    const dialog = within(screen.getByRole('dialog'));
    fireEvent.click(dialog.getByRole('button', { name: /^Annullieren$/i }));
    expect(updateMutate).toHaveBeenCalledWith(
      { registrationId: 'reg-paid', patch: { status: 'CANCELLED' } },
      expect.any(Object),
    );

    // Switching to Annulliert tab reveals cancelled team
    fireEvent.click(screen.getByRole('tab', { name: /Annulliert/i }));
    expect(screen.getByText('FC Cancelled')).toBeTruthy();
  });

  it('TrainerRegistrations hides CANCELLED by default and displays them in the Annulliert tab', () => {
    const baseEvent = {
      id: 'ev-1',
      name: 'Buchsi-Cup',
      clubName: 'SC Buchsi',
      venue: 'Halle',
      startDate: '2027-06-12',
      endDate: '2027-06-12',
    };
    const baseTour = {
      id: 'tour-1',
      customName: 'Junioren E',
      sfvCategory: 'JUNIOREN_E' as const,
      date: '2027-06-12',
      startTime: '09:00',
      maxSquadSize: 9,
      playerListRequired: true,
      registrationStatus: 'OPEN' as const,
      schedulePublished: false,
      showScoresPublicly: true,
    };
    const entries: TrainerRegistrationEntryDto[] = [
      {
        role: 'COACH',
        event: baseEvent,
        tournament: baseTour,
        registration: {
          id: 'reg-1',
          eventId: 'ev-1',
          tournamentId: 'tour-1',
          teamName: 'FC Belp Aktiv',
          clubName: 'FC Belp',
          trainerName: 'Sandra',
          trainerEmail: 'sandra@fcbelp.ch',
          trainerEmailVerified: true,
          trainerPhone: '+41 79 111 22 33',
          status: 'CONFIRMED',
          createdAt: '2027-01-01T10:00:00Z',
          players: [],
        },
      },
      {
        role: 'COACH',
        event: baseEvent,
        tournament: { ...baseTour, id: 'tour-2' },
        registration: {
          id: 'reg-2',
          eventId: 'ev-1',
          tournamentId: 'tour-2',
          teamName: 'FC Belp Abgesagt',
          clubName: 'FC Belp',
          trainerName: 'Sandra',
          trainerEmail: 'sandra@fcbelp.ch',
          trainerEmailVerified: true,
          trainerPhone: '+41 79 111 22 33',
          status: 'CANCELLED',
          createdAt: '2027-01-01T10:00:00Z',
          players: [],
        },
      },
    ];

    render(
      <MemoryRouter>
        <I18nProvider>
          <TrainerRegistrations registrations={entries} />
        </I18nProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('FC Belp Aktiv')).toBeTruthy();
    expect(screen.queryByText('FC Belp Abgesagt')).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: /Annulliert/i }));
    expect(screen.getByText('FC Belp Abgesagt')).toBeTruthy();
  });

  it('EventHeader exposes Delete Draft on private events and Extend Deadline + Unpublish on published events', () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <EventHeader event={makeEvent({ published: false })} setActionError={vi.fn()} />
        </I18nProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Entwurf löschen/i }));
    const delDialog = within(screen.getByRole('dialog'));
    fireEvent.click(delDialog.getByRole('button', { name: /Entwurf löschen/i }));
    expect(mocks.deleteEventMutate).toHaveBeenCalledWith('ev-1', expect.any(Object));

    cleanup();
    render(
      <MemoryRouter>
        <I18nProvider>
          <EventHeader
            event={makeEvent({
              published: true,
              registrationOpensAt: '2026-01-01T10:00:00.000Z',
              registrationClosesAt: '2026-01-02T10:00:00.000Z',
            })}
            setActionError={vi.fn()}
          />
        </I18nProvider>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('button', { name: /Anmeldefrist verlängern/i }),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', { name: /Auf Privat zurücksetzen/i }),
    );
    const unpubDialog = within(screen.getByRole('dialog'));
    fireEvent.click(
      unpubDialog.getByRole('button', { name: /Auf Privat zurücksetzen/i }),
    );
    expect(mocks.unpublishEventMutate).toHaveBeenCalledTimes(1);
  });

  it('MatchOverrideCard renders penalty steppers on tied knockout matches and confirms forfeit', () => {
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
