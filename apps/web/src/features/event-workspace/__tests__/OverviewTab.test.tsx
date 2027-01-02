import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDefaultSurveyConfig } from '@pitcheetah/shared';
import type { OrganizerEventSurveyView } from '@pitcheetah/shared';
import type {
  ApiRegistrationDto,
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../../api/types';
import { ToastProvider } from '../../../components/ui';
import { I18nProvider } from '../../../i18n/I18nContext';
import { OverviewTab } from '../OverviewTab';
import { buildEventOverviewDashboard } from '../overview/overviewDashboardModel';

const mocks = vi.hoisted(() => ({
  regsByTour: {} as Record<string, ApiRegistrationDto[]>,
  surveyData: undefined as OrganizerEventSurveyView | undefined,
  deleteMutate: vi.fn(),
  cancelMutate: vi.fn(),
}));

vi.mock('../../../api/queries', () => ({
  useDeleteTournament: () => ({
    mutate: mocks.deleteMutate,
    reset: vi.fn(),
    isPending: false,
    error: null,
  }),
  useCancelTournament: () => ({
    mutate: mocks.cancelMutate,
    reset: vi.fn(),
    isPending: false,
    error: null,
  }),
  useEventTournamentRegistrations: (ids: string[]) =>
    ids.map((id) => ({
      data: mocks.regsByTour[id],
      isLoading: false,
      isError: false,
      error: null,
    })),
  useOrganizerEventSurvey: (_eventId: string, enabled: boolean) => ({
    data: enabled ? mocks.surveyData : undefined,
    isLoading: false,
    isError: false,
    error: null,
  }),
}));

function makeTournament(
  overrides: Partial<OrganizerTournamentDto> = {},
): OrganizerTournamentDto {
  return {
    id: 'tour-1',
    eventId: 'ev-1',
    customName: 'Junioren E',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_1'],
    date: '2027-01-16',
    startTime: '09:00',
    maxTeams: 6,
    confirmedTeamsCount: 4,
    pendingRegistrationsCount: 0,
    waitlistedRegistrationsCount: 0,
    groupCount: 1,
    fieldCount: 1,
    playersOnPitch: '5v5',
    maxSquadSize: 10,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: false,
    registrationOpen: true,
    registrationStatus: 'OPEN',
    rules: {
      templateId: 'indoor-hall',
      forfeitScore: { winner: 3, loser: 0 },
      overrides: [],
      customRules: [],
    },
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
    clubName: 'FC Buchsi',
    regionalAssociation: 'FVBJ',
    venue: 'Sporthalle Buchsi',
    contactEmail: 'ok@fcbuchsi.ch',
    contactEmailVerified: true,
    startDate: '2027-01-16',
    endDate: '2027-01-17',
    tournamentDays: ['2027-01-16', '2027-01-17'],
    dayStartTime: '08:00',
    dayEndTime: '19:00',
    published: true,
    registrationOpensAt: '2026-10-01T08:00:00.000Z',
    registrationClosesAt: '2027-01-05T18:00:00.000Z',
    organizers: [{ userId: 'u1', name: 'Marc Keller', email: 'ok@fcbuchsi.ch' }],
    pendingOrganizerInvitations: [],
    sharedDesk: { eventCode: 'BUCHSI' },
    regulations: { entries: [] },
    tournaments: [makeTournament()],
    ...overrides,
  };
}

function makeReg(
  overrides: Partial<ApiRegistrationDto> = {},
): ApiRegistrationDto {
  return {
    id: 'reg-1',
    eventId: 'ev-1',
    tournamentId: 'tour-1',
    teamName: 'FC Nord a',
    clubName: 'FC Nord',
    trainerName: 'Coach Eins',
    trainerEmail: 'coach@nord.ch',
    trainerEmailVerified: true,
    trainerPhone: '+41 79 111 11 11',
    status: 'CONFIRMED',
    createdAt: '2026-11-01T10:00:00.000Z',
    players: [],
    ...overrides,
  };
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.regsByTour = {};
  mocks.surveyData = undefined;
});

describe('OverviewTab OK Action Dashboard', () => {
  it('surfaces pending registrations, missing rosters, SFV age issues, unpaid fees, and underfilled tournaments', () => {
    const event = makeEvent();
    const dashboard = buildEventOverviewDashboard({
      event,
      nowMs: Date.parse('2027-01-01T10:00:00.000Z'), // 4 days before deadline
      registrationsByTournament: {
        'tour-1': [
          makeReg({ id: 'r1', status: 'PENDING' }),
          makeReg({ id: 'r2', status: 'CONFIRMED', players: [] }), // missing roster + unpaid CHF 120
          makeReg({
            id: 'r3',
            status: 'PAID',
            trainerEmailVerified: false,
            players: [
              {
                id: 'p1',
                firstName: 'Max',
                lastName: 'Muster',
                dateOfBirth: '2010-01-01', // too old for Junioren E in 2026/27
                jerseyNumber: 7,
              },
            ],
          }),
        ],
      },
    });

    expect(dashboard.phase).toBe('REGISTRATION_OPEN');
    expect(dashboard.kpis.confirmedTeams).toBe(2);
    expect(dashboard.kpis.pendingCount).toBe(1);
    expect(dashboard.kpis.unpaidCount).toBe(1);
    expect(dashboard.kpis.unpaidAmountChf).toBe(120);
    expect(dashboard.kpis.submittedRosters).toBe(1);
    expect(dashboard.kpis.requiredRosters).toBe(2);

    const kinds = dashboard.actionItems.map((item) => item.kind);
    expect(kinds).toContain('PENDING_REGISTRATIONS');
    expect(kinds).not.toContain('MISSING_ROSTERS');
    expect(kinds).toContain('ROSTER_WARNINGS');
    expect(kinds).toContain('UNPAID_TEAMS');
    expect(kinds).toContain('UNDERFILLED_BEFORE_DEADLINE');
    expect(kinds).toContain('UNVERIFIED_COACHES');
    expect(dashboard.rows[0]?.rosterMissingCount).toBe(0);

    // After registrationClosesAt, missing player lists are surfaced
    const afterDeadline = buildEventOverviewDashboard({
      event,
      nowMs: Date.parse('2027-01-06T10:00:00.000Z'),
      registrationsByTournament: {
        'tour-1': [
          makeReg({ id: 'r2', status: 'CONFIRMED', players: [] }),
        ],
      },
    });
    expect(afterDeadline.phase).toBe('PRE_MATCHDAY');
    expect(afterDeadline.rows[0]?.rosterMissingCount).toBe(1);
    expect(afterDeadline.actionItems.map((item) => item.kind)).toContain(
      'MISSING_ROSTERS',
    );
  });

  it('renders KPIs, prioritized actions with section navigation, and compact readiness table', () => {
    const event = makeEvent({
      tournaments: [
        makeTournament({
          id: 'tour-1',
          registrationStatus: 'FINISHED',
          schedulePublished: true,
          confirmedTeamsCount: 6,
        }),
      ],
    });
    mocks.regsByTour = {
      'tour-1': [
        makeReg({
          id: 'r1',
          status: 'PAID',
          players: [
            {
              id: 'p1',
              firstName: 'Leo',
              lastName: 'Meier',
              dateOfBirth: '2016-05-10',
              jerseyNumber: 10,
            },
          ],
        }),
      ],
    };
    mocks.surveyData = {
      eventId: 'ev-1',
      status: 'DRAFT',
      config: createDefaultSurveyConfig(),
      eligibility: {
        allTournamentsFinished: true,
        activeTournamentsCount: 1,
        finishedTournamentsCount: 1,
        eligibleCoachCount: 4,
        unverifiedCoachCount: 0,
        canSend: true,
      },
      invitedCount: 0,
      submittedCount: 0,
    };

    const onSelectSection = vi.fn();
    render(
      <MemoryRouter>
        <I18nProvider>
          <ToastProvider dismissLabel="Schliessen">
            <OverviewTab event={event} onSelectSection={onSelectSection} />
          </ToastProvider>
        </I18nProvider>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('overview-kpi-strip')).toBeTruthy();
    expect(screen.getByTestId('dashboard-action-SURVEY_READY_TO_SEND')).toBeTruthy();
    expect(screen.getByTestId('overview-readiness-table')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Zur Umfrage/i }));
    expect(onSelectSection).toHaveBeenCalledWith('survey');
  });

  it('supports individual tournament cancellation and surfaces open refunds in the action queue', () => {
    const event = makeEvent({
      tournaments: [
        makeTournament({
          id: 'tour-open',
          registrationStatus: 'OPEN',
        }),
      ],
    });
    mocks.regsByTour = {
      'tour-open': [
        makeReg({
          id: 'r-paid',
          tournamentId: 'tour-open',
          status: 'PAID',
        }),
        makeReg({
          id: 'r-refund',
          tournamentId: 'tour-open',
          status: 'CANCELLED',
          refundRequired: true,
          refundProcessed: false,
        }),
      ],
    };

    render(
      <MemoryRouter>
        <I18nProvider>
          <ToastProvider dismissLabel="Schliessen">
            <OverviewTab event={event} onSelectSection={vi.fn()} />
          </ToastProvider>
        </I18nProvider>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('dashboard-action-OPEN_REFUNDS')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /^Absagen$/i }));
    const dialog = within(screen.getByRole('dialog'));
    fireEvent.change(dialog.getByLabelText(/Begründung/i), {
      target: { value: 'Zu wenige Teams' },
    });
    fireEvent.click(dialog.getByRole('button', { name: /Turnier absagen/i }));
    expect(mocks.cancelMutate).toHaveBeenCalledWith(
      { tournamentId: 'tour-open', reason: 'Zu wenige Teams' },
      expect.any(Object),
    );
  });
});
