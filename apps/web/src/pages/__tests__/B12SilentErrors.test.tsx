import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpApiError } from '../../api/client';
import { I18nProvider } from '../../i18n/I18nContext';
import { PlatformAdminPage } from '../PlatformAdminPage';
import { RegulationsTab } from '../../features/event-workspace/RegulationsTab';
import { CoachEditor } from '../../features/trainer/CoachEditor';

const queryMocks = vi.hoisted(() => ({
  revokeMutate: vi.fn(),
  appointMutate: vi.fn(),
  updateEventState: {
    isPending: false,
    isError: false,
    error: null as Error | null,
    mutate: vi.fn(),
  },
  resendMutate: vi.fn(),
}));

vi.mock('../../api/queries', () => ({
  useCurrentUser: () => ({
    data: {
      id: 'admin-1',
      email: 'admin@pitcheetah.ch',
      firstName: 'Admin',
      lastName: 'One',
      name: 'Admin One',
      emailVerified: true,
      platformAdmin: true,
      canCreateEvents: true,
    },
    error: null,
    isLoading: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
  usePlatformAdminInvitations: () => ({
    data: {
      items: [
        {
          id: 'inv-1',
          email: 'pilot1@club.ch',
          status: 'PENDING',
          createdAt: '2027-01-01T00:00:00Z',
          expiresAt: '2027-02-01T00:00:00Z',
          invitedBy: 'Admin One',
        },
        {
          id: 'inv-2',
          email: 'pilot2@club.ch',
          status: 'PENDING',
          createdAt: '2027-01-01T00:00:00Z',
          expiresAt: '2027-02-01T00:00:00Z',
          invitedBy: 'Admin One',
        },
      ],
    },
    error: null,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
  usePlatformAdminUsers: () => ({
    data: {
      items: [
        {
          id: 'u-2',
          name: 'Marco Duss',
          email: 'marco@club.ch',
          emailVerified: true,
          platformAdmin: false,
          canCreateEvents: false,
          createdAt: '2027-01-01T00:00:00Z',
          eventRoles: [],
        },
      ],
    },
    error: null,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
  useCreatePilotInvitation: () => ({
    isPending: false,
    isError: false,
    error: null,
    mutate: vi.fn(),
  }),
  useRevokePilotInvitation: () => ({
    isPending: false,
    variables: undefined,
    mutate: queryMocks.revokeMutate,
  }),
  useAppointPlatformAdmin: () => ({
    isPending: false,
    variables: undefined,
    mutate: queryMocks.appointMutate,
  }),
  useUpdateEvent: () => queryMocks.updateEventState,
  useUpdateRegistrationCoach: () => ({
    isPending: false,
    mutateAsync: vi.fn(),
  }),
  useRequestEmailVerification: () => ({
    isPending: false,
    mutate: queryMocks.resendMutate,
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  queryMocks.updateEventState = {
    isPending: false,
    isError: false,
    error: null,
    mutate: vi.fn(),
  };
});

describe('Silent mutation error surfacing (B-12)', () => {
  it('displays errors on PlatformAdminPage when revoke or appoint fails', () => {
    queryMocks.revokeMutate.mockImplementation((_id, opts) => {
      opts?.onError?.(new HttpApiError(409, 'INVALID_STATE_TRANSITION', 'Einladung bereits verwendet.'));
    });

    render(
      <MemoryRouter>
        <I18nProvider>
          <PlatformAdminPage />
        </I18nProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Widerrufen/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Einladung widerrufen/i }));
    expect(screen.getByText('Einladung bereits verwendet.')).toBeTruthy();
  });

  it('displays save errors in RegulationsTab', () => {
    queryMocks.updateEventState.isError = true;
    queryMocks.updateEventState.error = new HttpApiError(
      400,
      'VALIDATION_ERROR',
      'Reglement enthält unzulässige Zeichen.',
    );

    render(
      <MemoryRouter>
        <I18nProvider>
          <RegulationsTab
            active
            event={{
              id: 'ev-1',
              name: 'Cup',
              clubName: 'FC Test',
              regionalAssociation: 'FVBJ',
              venue: 'Halle',
              contactEmail: 'ok@fctest.ch',
              contactEmailVerified: true,
              startDate: '2027-06-12',
              endDate: '2027-06-12',
              tournamentDays: ['2027-06-12'],
              dayStartTime: '08:00',
              dayEndTime: '19:00',
              published: false,
              organizers: [],
              pendingOrganizerInvitations: [],
              sharedDesk: { eventCode: 'CUP27' },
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
            }}
          />
        </I18nProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Reglement enthält unzulässige Zeichen.')).toBeTruthy();
  });

  it('surfaces errors in CoachEditor when resending coach verification fails', () => {
    const setErrorMessage = vi.fn();
    queryMocks.resendMutate.mockImplementation((_payload, opts) => {
      opts?.onError?.(new HttpApiError(429, 'RATE_LIMITED', 'Zu viele Versuche.'));
    });

    render(
      <I18nProvider>
        <CoachEditor
          tournamentStarted={false}
          setErrorMessage={setErrorMessage}
          activeEntry={{
            role: 'SUBMITTER',
            event: {
              id: 'ev-1',
              name: 'Cup',
              clubName: 'FC Test',
              venue: 'Halle',
              startDate: '2027-06-12',
              endDate: '2027-06-12',
            },
            tournament: {
              id: 't-1',
              customName: 'Junioren E',
              sfvCategory: 'JUNIOREN_E',
              date: '2027-06-12',
              startTime: '09:00',
              maxSquadSize: 9,
              playerListRequired: true,
              registrationStatus: 'OPEN',
              schedulePublished: false,
              showScoresPublicly: true,
            },
            registration: {
              id: 'reg-1',
              eventId: 'ev-1',
              tournamentId: 't-1',
              teamName: 'FC Belp a',
              clubName: 'FC Belp',
              trainerName: 'Laura Muster',
              trainerEmail: 'laura@fcbelp.ch',
              trainerEmailVerified: false,
              trainerPhone: '+41 79 111 22 33',
              status: 'CONFIRMED',
              createdAt: '2027-05-01T10:00:00Z',
              players: [],
            },
          }}
        />
      </I18nProvider>,
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Bestätigungs-E-Mail erneut senden/i }),
    );
    expect(setErrorMessage).toHaveBeenCalledWith('Zu viele Versuche.');
  });
});
