import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type {
  VolunteerPersonalShiftsView,
  VolunteerShiftBoard,
} from '@pitcheetah/shared';
import { ToastProvider } from '../../components/ui';
import { EmailLinkBoundary } from '../../features/auth';
import { I18nProvider } from '../../i18n/I18nContext';
import { VolunteerPersonalPage } from '../VolunteerPersonalPage';
import { VolunteerSignupPage } from '../VolunteerSignupPage';
import { VolunteerVerifyPage } from '../VolunteerVerifyPage';

const mocks = vi.hoisted(() => ({
  boardData: null as VolunteerShiftBoard | null,
  boardTokenSeen: '',
  signupMutate: vi.fn(),
  verifyMutate: vi.fn(),
  verifyState: { isPending: false, isSuccess: false, isError: false, data: null as unknown, error: null as unknown },
  personalData: null as VolunteerPersonalShiftsView | null,
  personalTokenSeen: '',
  confirmPersonalMutate: vi.fn(),
  confirmMyShiftMutate: vi.fn(),
}));

vi.mock('../../api/queries', () => ({
  useVolunteerShiftBoard: (token: string) => {
    mocks.boardTokenSeen = token;
    return {
      data: mocks.boardData,
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    };
  },
  useSubmitVolunteerSignup: () => ({
    mutate: mocks.signupMutate,
    isPending: false,
  }),
  useVerifyVolunteerSignup: () => ({
    mutate: mocks.verifyMutate,
    ...mocks.verifyState,
  }),
  useVolunteerPersonalShifts: (token: string) => {
    mocks.personalTokenSeen = token;
    return {
      data: mocks.personalData,
      isLoading: false,
      isError: false,
      error: null,
    };
  },
  useConfirmVolunteerPersonalShift: () => ({
    mutate: mocks.confirmPersonalMutate,
    isPending: false,
  }),
  useCurrentUser: () => ({
    data: null,
    isLoading: false,
    isError: false,
    error: null,
  }),
  useMyShifts: () => ({
    data: [],
    isLoading: false,
    isError: false,
    error: null,
  }),
  useConfirmMyShift: () => ({
    mutate: mocks.confirmMyShiftMutate,
    isPending: false,
  }),
}));

function LocationSpy() {
  const loc = useLocation();
  return <div data-testid="loc-spy">{`${loc.pathname}${loc.search}${loc.hash}`}</div>;
}

function renderAt(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <EmailLinkBoundary>
        <I18nProvider>
          <ToastProvider dismissLabel="Schliessen">
            <LocationSpy />
            <Routes>
              <Route path="/shifts" element={<VolunteerSignupPage />} />
              <Route path="/shifts/verify" element={<VolunteerVerifyPage />} />
              <Route path="/my-shifts" element={<VolunteerPersonalPage />} />
            </Routes>
          </ToastProvider>
        </I18nProvider>
      </EmailLinkBoundary>
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.boardData = null;
  mocks.boardTokenSeen = '';
  mocks.personalData = null;
  mocks.personalTokenSeen = '';
  mocks.verifyState = {
    isPending: false,
    isSuccess: false,
    isError: false,
    data: null,
    error: null,
  };
});

describe('Volunteer Pages (UI-08, /shifts/verify, UI-09)', () => {
  it('renders anonymous remaining spot counts on UI-08, warns on overlapping selection, and submits guest signup', () => {
    const token = 'unlisted_board_token_1234567890';
    mocks.boardData = {
      state: 'OPEN',
      event: {
        id: 'ev-1',
        name: 'Hallenturnier FC Muster',
        clubName: 'FC Muster',
        venue: 'Sporthalle',
        contactEmail: 'ok@fcmuster.ch',
        startDate: '2026-06-13',
        endDate: '2026-06-14',
        tournamentDays: ['2026-06-13', '2026-06-14'],
      },
      tasks: [
        {
          id: 'st-1',
          title: 'Festwirtschaft / Kiosk',
          category: 'FESTWIRTSCHAFT',
          location: 'Halle A',
          sortOrder: 0,
        },
      ],
      shifts: [
        {
          id: 'sh-1',
          taskId: 'st-1',
          date: '2026-06-13',
          arrivalTime: '08:45',
          startTime: '09:00',
          endTime: '12:00',
          headcountNeeded: 4,
          remainingSpots: 2,
        },
        {
          id: 'sh-2',
          taskId: 'st-1',
          date: '2026-06-13',
          arrivalTime: '10:45',
          startTime: '11:00',
          endTime: '14:00',
          headcountNeeded: 2,
          remainingSpots: 1,
        },
      ],
    };

    mocks.signupMutate.mockImplementation((_body, opts) => {
      opts?.onSuccess?.({
        mode: 'PENDING_VERIFICATION',
        shiftCount: 2,
        expiresAt: '2026-06-10T10:30:00.000Z',
      });
    });

    renderAt(`/shifts#token=${token}`);

    // Bookmarkable token stays in hash fragment; task starts collapsed in accordion style
    expect(screen.getByTestId('loc-spy').textContent).toBe(`/shifts#token=${token}`);
    expect(mocks.boardTokenSeen).toBe(token);
    expect(screen.getByText('3 von 6 Plätzen frei')).toBeTruthy();
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0);

    // Expand the task accordion to see individual shifts
    fireEvent.click(screen.getByRole('button', { name: /Festwirtschaft \/ Kiosk/i }));
    expect(screen.getByText('2 von 4 Plätzen frei')).toBeTruthy();

    // Select both overlapping shifts
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]!);
    fireEvent.click(checkboxes[1]!);

    // Overlap warning appears immediately
    expect(screen.getByText('Zeitliche Überschneidung erkannt')).toBeTruthy();
    expect(screen.getByText(/können nicht online storniert werden/i)).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Vor- und Nachname'), {
      target: { value: 'Familie Keller' },
    });
    fireEvent.change(screen.getByLabelText('E-Mail-Adresse'), {
      target: { value: 'keller@example.ch' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Verbindlich anmelden' }));

    expect(mocks.signupMutate).toHaveBeenCalledTimes(1);
    expect(mocks.signupMutate.mock.calls[0]?.[0]).toMatchObject({
      token,
      shiftIds: ['sh-1', 'sh-2'],
      volunteerName: 'Familie Keller',
      volunteerEmail: 'keller@example.ch',
      allowOverlaps: true,
    });
    expect(screen.getByText('Noch ein Klick: Bitte E-Mail bestätigen')).toBeTruthy();
  });

  it('strips single-use verification token on /shifts/verify via EmailLinkBoundary and calls verification mutation', () => {
    const verifyToken = 'guest_verify_token_1234567890';
    renderAt(`/shifts/verify#token=${verifyToken}`);

    expect(screen.getByTestId('loc-spy').textContent).toBe('/shifts/verify');
    expect(mocks.verifyMutate).toHaveBeenCalledTimes(1);
    expect(mocks.verifyMutate).toHaveBeenCalledWith(verifyToken);
  });

  it('renders read-only UI-09 personal shift page with emphasized arrival time, no self-cancel, and 1-click acknowledge', () => {
    const personalToken = 'personal_shift_token_1234567890';
    mocks.personalData = {
      event: {
        id: 'ev-1',
        name: 'Hallenturnier FC Muster',
        clubName: 'FC Muster',
        venue: 'Dreifachturnhalle',
        contactEmail: 'ok@fcmuster.ch',
        startDate: '2026-06-13',
        endDate: '2026-06-14',
        tournamentDays: ['2026-06-13', '2026-06-14'],
      },
      volunteerName: 'Reto Schmid',
      shifts: [
        {
          assignmentId: 'sa-1',
          shiftId: 'sh-1',
          taskId: 'st-1',
          taskTitle: 'Schiedsrichter',
          category: 'SPIELBETRIEB',
          date: '2026-06-13',
          arrivalTime: '08:40',
          startTime: '09:00',
          endTime: '12:00',
          location: 'Halle A',
          contact: { name: 'Marco Frei', phone: '+41 79 111 22 33' },
          status: 'ASSIGNED',
        },
      ],
    };

    renderAt(`/my-shifts#token=${personalToken}`);

    expect(mocks.personalTokenSeen).toBe(personalToken);
    expect(screen.getByText('Eintreffen bis 08:40 Uhr')).toBeTruthy();
    expect(screen.getByText(/Marco Frei/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /stornieren|abmelden/i })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Einsatz bestätigen' }));
    expect(mocks.confirmPersonalMutate).toHaveBeenCalledWith(
      { token: personalToken, assignmentId: 'sa-1' },
      expect.any(Object),
    );
  });
});
