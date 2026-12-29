import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../../i18n/I18nContext';
import { PlayerListEditor } from '../PlayerListEditor';

vi.mock('../../../api/queries', () => ({
  useReplaceRegistrationPlayers: () => ({
    isPending: false,
    mutateAsync: vi.fn(),
  }),
  useAddSquadPlayer: () => ({
    isPending: false,
    mutateAsync: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('PlayerListEditor', () => {
  it('blocks saving incomplete player rows instead of silently dropping them', () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <PlayerListEditor
            tournamentStarted={false}
            setErrorMessage={vi.fn()}
            savedTrainerTeams={[]}
            activeEntry={{
              role: 'COACH',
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
                teamName: 'FC Belp',
                clubName: 'FC Belp',
                trainerName: 'Sandra',
                trainerEmail: 'sandra@fcbelp.ch',
                trainerEmailVerified: true,
                trainerPhone: '+41 79 111 22 33',
                status: 'CONFIRMED',
                createdAt: '2027-05-01T10:00:00Z',
                players: [
                  {
                    id: 'pl-1',
                    firstName: 'Lina',
                    lastName: '',
                    dateOfBirth: '',
                    jerseyNumber: 7,
                  },
                ],
              },
            }}
          />
        </I18nProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    const saveBtn = screen.getByRole('button', {
      name: /Spielerliste speichern/i,
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);
    expect(screen.getByText(/Vorname, Nachname und Geburtsdatum/i)).toBeTruthy();
  });

  it('starts read-only by default and disables Save until the player list actually changes', () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <PlayerListEditor
            tournamentStarted={false}
            setErrorMessage={vi.fn()}
            savedTrainerTeams={[]}
            activeEntry={{
              role: 'COACH',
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
                teamName: 'FC Belp',
                clubName: 'FC Belp',
                trainerName: 'Sandra',
                trainerEmail: 'sandra@fcbelp.ch',
                trainerEmailVerified: true,
                trainerPhone: '+41 79 111 22 33',
                status: 'CONFIRMED',
                createdAt: '2027-05-01T10:00:00Z',
                players: [
                  {
                    id: 'pl-1',
                    firstName: 'Lina',
                    lastName: 'Muster',
                    dateOfBirth: '2016-05-01',
                    jerseyNumber: 7,
                  },
                ],
              },
            }}
          />
        </I18nProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Lina Muster')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Spielerliste speichern/i })).toBeNull();
    expect(screen.queryByLabelText('Vorname')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    const saveBtn = screen.getByRole('button', {
      name: /Spielerliste speichern/i,
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Abbrechen' }));
    expect(screen.queryByRole('button', { name: /Spielerliste speichern/i })).toBeNull();
  });

  it('warns on duplicate jersey numbers and edits rows inline via Bearbeiten', () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <PlayerListEditor
            tournamentStarted={false}
            setErrorMessage={vi.fn()}
            savedTrainerTeams={[]}
            activeEntry={{
              role: 'COACH',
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
                teamName: 'FC Belp',
                clubName: 'FC Belp',
                trainerName: 'Sandra',
                trainerEmail: 'sandra@fcbelp.ch',
                trainerEmailVerified: true,
                trainerPhone: '+41 79 111 22 33',
                status: 'CONFIRMED',
                createdAt: '2027-05-01T10:00:00Z',
                players: [
                  {
                    id: 'pl-1',
                    firstName: 'Lina',
                    lastName: 'Muster',
                    dateOfBirth: '2016-05-01',
                    jerseyNumber: 9,
                  },
                  {
                    id: 'pl-2',
                    firstName: 'Tim',
                    lastName: 'Moser',
                    dateOfBirth: '2016-07-02',
                    jerseyNumber: 9,
                  },
                ],
              },
            }}
          />
        </I18nProvider>
      </MemoryRouter>,
    );

    const list = within(screen.getByTestId('tournament-player-list-table'));
    expect(list.getByText(/dieselbe Trikotnummer \(#9\)/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    fireEvent.click(list.getAllByRole('button', { name: 'Bearbeiten' })[0]);
    const saveRowBtn = list.getByRole('button', { name: 'Speichern' });
    const row = saveRowBtn.closest('tr')!;
    fireEvent.change(within(row).getByLabelText('Nr.'), {
      target: { value: '11' },
    });
    fireEvent.click(saveRowBtn);

    expect(list.queryByText(/dieselbe Trikotnummer/i)).toBeNull();
    expect(
      (
        screen.getByRole('button', {
          name: /Spielerliste speichern/i,
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(false);
  });
});
