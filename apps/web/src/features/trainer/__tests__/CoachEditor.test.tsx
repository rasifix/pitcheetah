import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpApiError } from '../../../api/client';
import { ToastProvider } from '../../../components/ui';
import { I18nProvider } from '../../../i18n/I18nContext';
import { CoachEditor } from '../CoachEditor';

const resendMutate = vi.hoisted(() => vi.fn());
const updateCoachAsync = vi.hoisted(() => vi.fn());

vi.mock('../../../api/queries', () => ({
  useUpdateRegistrationCoach: () => ({
    isPending: false,
    mutateAsync: updateCoachAsync,
  }),
  useRequestEmailVerification: () => ({
    isPending: false,
    mutate: resendMutate,
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('CoachEditor', () => {
  it('surfaces errors when resending coach verification fails', () => {
    const setErrorMessage = vi.fn();
    resendMutate.mockImplementation((_payload, opts) => {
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

  it('disables Save until coach fields change and emits a success notification on save', async () => {
    updateCoachAsync.mockResolvedValueOnce(undefined);
    render(
      <I18nProvider>
        <ToastProvider>
          <CoachEditor
            tournamentStarted={false}
            setErrorMessage={vi.fn()}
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
                trainerEmailVerified: true,
                trainerPhone: '+41 79 111 22 33',
                status: 'CONFIRMED',
                createdAt: '2027-05-01T10:00:00Z',
                players: [],
              },
            }}
          />
        </ToastProvider>
      </I18nProvider>,
    );

    expect(screen.getByText('Laura Muster')).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /Teamverantwortliche\/n speichern/i }),
    ).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    const saveBtn = screen.getByRole('button', {
      name: /Teamverantwortliche\/n speichern/i,
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText(/Name Teamverantwortliche/i), {
      target: { value: 'Marc Beispiel' },
    });
    expect(saveBtn.disabled).toBe(false);

    fireEvent.click(saveBtn);
    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toContain(
        'Teamverantwortliche/r gespeichert',
      );
    });
    expect(
      screen.queryByRole('button', { name: /Teamverantwortliche\/n speichern/i }),
    ).toBeNull();
  });
});
