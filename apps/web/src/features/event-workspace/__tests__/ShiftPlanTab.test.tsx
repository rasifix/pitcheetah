import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OrganizerEventShiftPlan } from '@pitcheetah/shared';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { ToastProvider } from '../../../components/ui';
import { I18nProvider } from '../../../i18n/I18nContext';
import { ShiftPlanTab } from '../shifts/ShiftPlanTab';

const mocks = vi.hoisted(() => ({
  planData: null as OrganizerEventShiftPlan | null,
  updatePlanMutate: vi.fn(),
  rotateTokenMutate: vi.fn(),
  purgeMutate: vi.fn(),
  createTaskMutate: vi.fn(),
  updateTaskMutate: vi.fn(),
  deleteTaskMutate: vi.fn(),
  createShiftsMutate: vi.fn(),
  updateShiftMutate: vi.fn(),
  deleteShiftMutate: vi.fn(),
  assignMutate: vi.fn(),
  removeMutate: vi.fn(),
}));

vi.mock('../../../api/queries', () => ({
  useOrganizerShiftPlan: () => ({
    data: mocks.planData,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
  useUpdateShiftPlan: () => ({
    mutate: mocks.updatePlanMutate,
    isPending: false,
  }),
  useRotateShiftSignupToken: () => ({
    mutate: mocks.rotateTokenMutate,
    isPending: false,
  }),
  usePurgeShiftVolunteers: () => ({
    mutate: mocks.purgeMutate,
    isPending: false,
  }),
  useCreateShiftTask: () => ({
    mutate: mocks.createTaskMutate,
    isPending: false,
  }),
  useUpdateShiftTask: () => ({
    mutate: mocks.updateTaskMutate,
    isPending: false,
  }),
  useDeleteShiftTask: () => ({
    mutate: mocks.deleteTaskMutate,
    isPending: false,
  }),
  useCreateShifts: () => ({
    mutate: mocks.createShiftsMutate,
    mutateAsync: mocks.createShiftsMutate,
    isPending: false,
  }),
  useUpdateShift: () => ({
    mutate: mocks.updateShiftMutate,
    isPending: false,
  }),
  useDeleteShift: () => ({
    mutate: mocks.deleteShiftMutate,
    isPending: false,
  }),
  useAssignVolunteer: () => ({
    mutate: mocks.assignMutate,
    isPending: false,
  }),
  useRemoveVolunteerAssignment: () => ({
    mutate: mocks.removeMutate,
    isPending: false,
  }),
}));

const sampleEvent: OrganizerEventDetailDto = {
  id: 'ev-1',
  name: 'Hallenturnier FC Muster',
  clubName: 'FC Muster',
  regionalAssociation: 'FVRZ',
  venue: 'Dreifachturnhalle',
  contactEmail: 'ok@fcmuster.ch',
  contactEmailVerified: true,
  startDate: '2026-06-13',
  endDate: '2026-06-14',
  tournamentDays: ['2026-06-13', '2026-06-14'],
  dayStartTime: '08:00',
  dayEndTime: '19:00',
  published: false,
  organizers: [{ userId: 'u1', name: 'Lukas Meier', email: 'ok@fcmuster.ch' }],
  pendingOrganizerInvitations: [],
  sharedDesk: { eventCode: 'MUSTER01' },
  regulations: { entries: [] },
  tournaments: [],
};

function renderTab(event: OrganizerEventDetailDto = sampleEvent) {
  return render(
    <I18nProvider>
      <ToastProvider dismissLabel="Schliessen">
        <ShiftPlanTab event={event} active />
      </ToastProvider>
    </I18nProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.planData = null;
});

describe('ShiftPlanTab (UI-16)', () => {
  it('allows creating a task from a Swiss club preset on a private draft event', () => {
    mocks.planData = {
      config: {
        eventId: 'ev-1',
        shiftSignupOpen: false,
        shiftSignupToken: 'unlisted_token_1234567890',
      },
      tasks: [],
      shifts: [],
      summary: {
        totalSlots: 0,
        filledSlots: 0,
        confirmedSlots: 0,
        assignedSlots: 0,
        pendingVerificationSlots: 0,
        openSlots: 0,
        taskCount: 0,
        shiftCount: 0,
      },
    };
    mocks.createTaskMutate.mockImplementation((_body, opts) => {
      opts?.onSuccess?.();
    });

    renderTab();

    expect(screen.getByText('Noch keine Helferaufgaben angelegt')).toBeTruthy();

    fireEvent.click(screen.getAllByRole('button', { name: '+ Aufgabe erstellen' })[0]!);
    fireEvent.click(screen.getByRole('button', { name: 'Grill' }));
    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));

    expect(mocks.createTaskMutate).toHaveBeenCalledTimes(1);
    expect(mocks.createTaskMutate.mock.calls[0]?.[0]).toMatchObject({
      title: 'Grill',
      category: 'FESTWIRTSCHAFT',
      assignmentMode: 'OPEN_SELF_SIGNUP',
      defaultArrivalOffsetMinutes: 15,
    });
  });

  it('renders tasks, toggles signup open, switches to chronological view, and opens direct assignment', () => {
    mocks.planData = {
      config: {
        eventId: 'ev-1',
        shiftSignupOpen: false,
        shiftSignupToken: 'unlisted_token_1234567890',
      },
      tasks: [
        {
          id: 'st-1',
          eventId: 'ev-1',
          title: 'Festwirtschaft / Kiosk',
          category: 'FESTWIRTSCHAFT',
          location: 'Halle A',
          assignmentMode: 'OPEN_SELF_SIGNUP',
          defaultArrivalOffsetMinutes: 15,
          sortOrder: 0,
          createdAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-06-01T00:00:00.000Z',
        },
      ],
      shifts: [
        {
          id: 'sh-1',
          eventId: 'ev-1',
          taskId: 'st-1',
          date: '2026-06-13',
          arrivalTime: '08:45',
          startTime: '09:00',
          endTime: '12:00',
          headcountNeeded: 2,
          assignments: [
            {
              id: 'sa-1',
              eventId: 'ev-1',
              taskId: 'st-1',
              shiftId: 'sh-1',
              volunteerName: 'Sandra Keller',
              volunteerEmail: 'sandra@club.ch',
              source: 'SELF_SIGNUP',
              status: 'CONFIRMED',
              createdAt: '2026-06-01T00:00:00.000Z',
              updatedAt: '2026-06-01T00:00:00.000Z',
            },
          ],
          createdAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-06-01T00:00:00.000Z',
        },
      ],
      summary: {
        totalSlots: 2,
        filledSlots: 1,
        confirmedSlots: 1,
        assignedSlots: 0,
        pendingVerificationSlots: 0,
        openSlots: 1,
        taskCount: 1,
        shiftCount: 1,
      },
    };

    renderTab();

    // Collapsed by default in accordion style; header shows task title & coverage badge
    expect(screen.getByText('Festwirtschaft / Kiosk')).toBeTruthy();
    expect(screen.getByText('1/2 besetzt')).toBeTruthy();
    expect(screen.queryByText('Sandra Keller')).toBeNull();

    // Expand the task accordion to inspect shifts & assignments
    fireEvent.click(screen.getByRole('button', { name: /Festwirtschaft \/ Kiosk/i }));
    expect(screen.getByText('Sandra Keller')).toBeTruthy();
    expect(screen.getByText('Eintreffen 08:45')).toBeTruthy();

    // Open self-signup
    fireEvent.click(screen.getByRole('button', { name: 'Anmeldung öffnen' }));
    expect(mocks.updatePlanMutate).toHaveBeenCalledWith(true, expect.any(Object));

    // Switch to chronological view
    fireEvent.click(screen.getByRole('button', { name: 'Chronologisch nach Tag' }));
    expect(screen.getByRole('heading', { name: '13.06.2026' })).toBeTruthy();

    // Direct assignment modal
    fireEvent.click(screen.getByRole('button', { name: '+ Helfer/in einteilen' }));
    fireEvent.change(screen.getByLabelText('Vor- und Nachname'), {
      target: { value: 'Reto Schmid' },
    });
    fireEvent.change(screen.getByLabelText('E-Mail-Adresse'), {
      target: { value: 'reto@club.ch' },
    });
    fireEvent.click(
      screen.getAllByRole('button', { name: '+ Helfer/in einteilen' }).at(-1)!,
    );
    expect(mocks.assignMutate).toHaveBeenCalledTimes(1);
    expect(mocks.assignMutate.mock.calls[0]?.[0]).toMatchObject({
      shiftId: 'sh-1',
      body: {
        volunteerName: 'Reto Schmid',
        volunteerEmail: 'reto@club.ch',
        allowOverlaps: false,
      },
    });
  });

  it('bulk-creates tournament-linked shifts via "Für Turniere" pre-selecting referee tournaments and warning on unscheduled ones', async () => {
    const baseTour = {
      eventId: 'ev-1',
      strengthLevels: ['LEVEL_1' as const],
      maxTeams: 6,
      confirmedTeamsCount: 0,
      groupCount: 1,
      fieldCount: 2,
      playersOnPitch: '5v5' as const,
      maxSquadSize: 9,
      playingMode: 'GROUP_ONLY' as const,
      includeLowerPlacementGames: false,
      playTimeMinutes: 10,
      pauseMinutes: 2,
      tiebreakers: ['POINTS' as const],
      showScoresPublicly: true,
      playerListRequired: false,
      schedulePublished: false,
      registrationOpen: true,
      registrationStatus: 'OPEN' as const,
      rules: {
        templateId: 'indoor-hall',
        forfeitScore: { winner: 3, loser: 0 },
        overrides: [],
        customRules: [],
      },
      teams: [],
      groups: [],
      matches: [],
    };
    const eventWithTournaments: OrganizerEventDetailDto = {
      ...sampleEvent,
      tournaments: [
        {
          ...baseTour,
          id: 't-d7',
          customName: 'Junioren D7 · 1. Stärkeklasse',
          sfvCategory: 'JUNIOREN_D7',
          date: '2026-06-13',
          startTime: '09:00',
          withReferee: true,
        },
        {
          ...baseTour,
          id: 't-g',
          customName: 'Junioren G · 1. Stärkeklasse',
          sfvCategory: 'JUNIOREN_G',
          date: '2026-06-13',
          startTime: '13:00',
          withReferee: false,
        },
        {
          ...baseTour,
          id: 't-unsched',
          customName: 'Junioren E · 1. Stärkeklasse',
          sfvCategory: 'JUNIOREN_E',
          date: '',
          startTime: '',
          withReferee: true,
        },
      ],
    };

    mocks.planData = {
      config: {
        eventId: 'ev-1',
        shiftSignupOpen: false,
        shiftSignupToken: 'unlisted_token_1234567890',
      },
      tasks: [
        {
          id: 'st-ref',
          eventId: 'ev-1',
          title: 'Schiedsrichter',
          category: 'SPIELBETRIEB',
          assignmentMode: 'ORGANIZER_ASSIGNED_ONLY',
          defaultArrivalOffsetMinutes: 20,
          sortOrder: 0,
          createdAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-06-01T00:00:00.000Z',
        },
      ],
      shifts: [],
      summary: {
        totalSlots: 0,
        filledSlots: 0,
        confirmedSlots: 0,
        assignedSlots: 0,
        pendingVerificationSlots: 0,
        openSlots: 0,
        taskCount: 1,
        shiftCount: 0,
      },
    };
    mocks.createShiftsMutate.mockResolvedValue({ items: [] });

    renderTab(eventWithTournaments);

    fireEvent.click(screen.getByRole('button', { name: /Schiedsrichter/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Für Turniere' }));

    expect(
      screen.getByText(/1 Turnier\(e\) sind noch nicht im Tagesplaner platziert/),
    ).toBeTruthy();
    expect(screen.getByText('Ohne Schiedsrichter')).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: '1 Turnier-Schichten erstellen' }),
    );

    expect(mocks.createShiftsMutate).toHaveBeenCalledTimes(1);
    expect(mocks.createShiftsMutate.mock.calls[0]?.[0]).toMatchObject({
      taskId: 'st-ref',
      shifts: [
        {
          tournamentId: 't-d7',
          date: '2026-06-13',
          startTime: '09:00',
          arrivalTime: '08:40',
          headcountNeeded: 2,
        },
      ],
    });
  });

  it('displays deduplicated Helferliste with shift totals/search and autocompletes existing volunteers when assigning', () => {
    mocks.planData = {
      config: {
        eventId: 'ev-1',
        shiftSignupOpen: true,
        shiftSignupToken: 'unlisted_token_1234567890',
      },
      tasks: [
        {
          id: 'st-1',
          eventId: 'ev-1',
          title: 'Festwirtschaft / Kiosk',
          category: 'FESTWIRTSCHAFT',
          assignmentMode: 'OPEN_SELF_SIGNUP',
          defaultArrivalOffsetMinutes: 15,
          sortOrder: 0,
          createdAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-06-01T00:00:00.000Z',
        },
        {
          id: 'st-2',
          eventId: 'ev-1',
          title: 'Grill',
          category: 'FESTWIRTSCHAFT',
          assignmentMode: 'OPEN_SELF_SIGNUP',
          defaultArrivalOffsetMinutes: 15,
          sortOrder: 1,
          createdAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-06-01T00:00:00.000Z',
        },
      ],
      shifts: [
        {
          id: 'sh-1',
          eventId: 'ev-1',
          taskId: 'st-1',
          date: '2026-06-13',
          arrivalTime: '08:45',
          startTime: '09:00',
          endTime: '12:00',
          headcountNeeded: 2,
          assignments: [
            {
              id: 'sa-1',
              eventId: 'ev-1',
              taskId: 'st-1',
              shiftId: 'sh-1',
              volunteerName: 'Sandra Keller',
              volunteerEmail: 'sandra@club.ch',
              volunteerPhone: '+41 79 111 22 33',
              clubTeamAffiliation: 'Junioren E1',
              source: 'SELF_SIGNUP',
              status: 'CONFIRMED',
              createdAt: '2026-06-01T00:00:00.000Z',
              updatedAt: '2026-06-01T00:00:00.000Z',
            },
          ],
          createdAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-06-01T00:00:00.000Z',
        },
        {
          id: 'sh-2',
          eventId: 'ev-1',
          taskId: 'st-2',
          date: '2026-06-13',
          arrivalTime: '12:45',
          startTime: '13:00',
          endTime: '16:00',
          headcountNeeded: 2,
          assignments: [
            {
              id: 'sa-2',
              eventId: 'ev-1',
              taskId: 'st-2',
              shiftId: 'sh-2',
              volunteerName: 'Sandra Keller',
              volunteerEmail: 'sandra@club.ch',
              volunteerPhone: '+41 79 111 22 33',
              clubTeamAffiliation: 'Junioren E1',
              source: 'ORGANIZER_ASSIGNED',
              status: 'ASSIGNED',
              createdAt: '2026-06-01T00:00:00.000Z',
              updatedAt: '2026-06-01T00:00:00.000Z',
            },
            {
              id: 'sa-3',
              eventId: 'ev-1',
              taskId: 'st-2',
              shiftId: 'sh-2',
              volunteerName: 'Reto Schmid',
              volunteerEmail: 'reto@club.ch',
              source: 'ORGANIZER_ASSIGNED',
              status: 'CONFIRMED',
              createdAt: '2026-06-01T00:00:00.000Z',
              updatedAt: '2026-06-01T00:00:00.000Z',
            },
          ],
          createdAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-06-01T00:00:00.000Z',
        },
      ],
      summary: {
        totalSlots: 4,
        filledSlots: 3,
        confirmedSlots: 2,
        assignedSlots: 1,
        pendingVerificationSlots: 0,
        openSlots: 1,
        taskCount: 2,
        shiftCount: 2,
      },
    };

    renderTab();

    // Open Helferliste view
    fireEvent.click(screen.getByRole('button', { name: 'Helferliste (2)' }));
    expect(screen.getByTestId('volunteer-card-sandra@club.ch')).toBeTruthy();
    expect(screen.getByTestId('volunteer-card-reto@club.ch')).toBeTruthy();
    expect(screen.getByText('2 Schichten · 6 h')).toBeTruthy();
    expect(screen.getByText('1 Schicht · 3 h')).toBeTruthy();

    // Search filters Helferliste
    fireEvent.change(screen.getByLabelText('Helferliste durchsuchen'), {
      target: { value: 'Junioren E1' },
    });
    expect(screen.getByTestId('volunteer-card-sandra@club.ch')).toBeTruthy();
    expect(screen.queryByTestId('volunteer-card-reto@club.ch')).toBeNull();

    // Switch back to By Task, expand Festwirtschaft, and assign using autocomplete
    fireEvent.click(screen.getByRole('button', { name: 'Nach Aufgabe' }));
    fireEvent.click(screen.getByRole('button', { name: /Festwirtschaft \/ Kiosk/i }));
    fireEvent.click(screen.getByRole('button', { name: '+ Helfer/in einteilen' }));

    const nameInput = screen.getByLabelText('Vor- und Nachname');
    fireEvent.focus(nameInput);
    fireEvent.change(nameInput, { target: { value: 'Ret' } });

    const option = screen.getByRole('option', { name: /Reto Schmid/i });
    fireEvent.click(option);

    expect((screen.getByLabelText('E-Mail-Adresse') as HTMLInputElement).value).toBe(
      'reto@club.ch',
    );

    fireEvent.click(
      screen.getAllByRole('button', { name: '+ Helfer/in einteilen' }).at(-1)!,
    );
    expect(mocks.assignMutate).toHaveBeenCalledWith(
      {
        shiftId: 'sh-1',
        body: {
          volunteerName: 'Reto Schmid',
          volunteerEmail: 'reto@club.ch',
          allowOverlaps: false,
        },
      },
      expect.any(Object),
    );
  });

  it('writes printable HTML into the opened window when clicking "PDF drucken"', () => {
    vi.useFakeTimers();
    const docOpen = vi.fn();
    const docWrite = vi.fn();
    const docClose = vi.fn();
    const focus = vi.fn();
    const print = vi.fn();
    const fakePopup = {
      document: { open: docOpen, write: docWrite, close: docClose },
      opener: window,
      focus,
      print,
    } as unknown as Window;
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(fakePopup);

    mocks.planData = {
      config: {
        eventId: 'ev-1',
        shiftSignupOpen: true,
        shiftSignupToken: 'unlisted_token_1234567890',
      },
      tasks: [
        {
          id: 'st-1',
          eventId: 'ev-1',
          title: 'Grill',
          assignmentMode: 'OPEN_SELF_SIGNUP',
          defaultArrivalOffsetMinutes: 15,
          sortOrder: 0,
          createdAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-06-01T00:00:00.000Z',
        },
      ],
      shifts: [
        {
          id: 'sh-1',
          eventId: 'ev-1',
          taskId: 'st-1',
          date: '2026-06-13',
          arrivalTime: '10:45',
          startTime: '11:00',
          endTime: '14:00',
          headcountNeeded: 2,
          assignments: [],
          createdAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-06-01T00:00:00.000Z',
        },
      ],
      summary: {
        totalSlots: 2,
        filledSlots: 0,
        confirmedSlots: 0,
        assignedSlots: 0,
        pendingVerificationSlots: 0,
        openSlots: 2,
        taskCount: 1,
        shiftCount: 1,
      },
    };

    try {
      renderTab();
      fireEvent.click(screen.getByRole('button', { name: 'PDF drucken' }));

      expect(openSpy).toHaveBeenCalledWith('', '_blank');
      expect(docOpen).toHaveBeenCalledTimes(1);
      expect(docWrite).toHaveBeenCalledWith(expect.stringContaining('Helferplan — Hallenturnier FC Muster'));
      expect(docWrite).toHaveBeenCalledWith(expect.stringContaining('Grill'));
      expect(docClose).toHaveBeenCalledTimes(1);
      expect(fakePopup.opener).toBeNull();
      expect(focus).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(200);
      expect(print).toHaveBeenCalledTimes(1);
    } finally {
      openSpy.mockRestore();
      vi.useRealTimers();
    }
  });
});
