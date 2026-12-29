import { cleanup, render, screen } from '@testing-library/react';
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

    const saveBtn = screen.getByRole('button', {
      name: /Spielerliste speichern/i,
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);
    expect(screen.getByText(/Vorname, Nachname und Geburtsdatum/i)).toBeTruthy();
  });

  it('disables Save until the player list actually changes', () => {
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

    const saveBtn = screen.getByRole('button', {
      name: /Spielerliste speichern/i,
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);
  });
});
