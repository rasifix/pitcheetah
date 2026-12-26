import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { I18nProvider } from '../../../i18n/I18nContext';
import type { TrainerRegistrationEntryDto } from '../../../api/types';
import { TrainerRegistrations } from '../TrainerRegistrations';

afterEach(() => {
  cleanup();
});

describe('TrainerRegistrations', () => {
  it('hides CANCELLED by default and displays them in the Annulliert tab', () => {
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
});
