import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
} from '@pitcheetah/shared/domain/regulations';
import { I18nProvider } from '../../../i18n/I18nContext';
import { ToastProvider } from '../../../components/ui';
import type {
  ApiRegistrationDto,
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../../api/types';
import { PlayerListsTab } from '../PlayerListsTab';
import { TournamentManage } from '../TournamentManage';

const replacePlayersMutate = vi.hoisted(() => vi.fn());

vi.mock('../../../api/queries', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../api/queries')>();
  return {
    ...actual,
    useOrganizerReplaceRegistrationPlayers: () => ({
      mutate: replacePlayersMutate,
      isPending: false,
      error: null,
    }),
  };
});

afterEach(() => {
  cleanup();
  replacePlayersMutate.mockReset();
});

function makeTournament(
  overrides: Partial<OrganizerTournamentDto> = {},
): OrganizerTournamentDto {
  return {
    id: 'tour-1',
    eventId: 'ev-1',
    customName: 'Junioren E',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_2'],
    date: '2027-06-12',
    startTime: '09:00',
    maxTeams: 6,
    confirmedTeamsCount: 0,
    groupCount: 1,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_ONLY',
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
    ...overrides,
  };
}

function makeEvent(tournament: OrganizerTournamentDto): OrganizerEventDetailDto {
  return {
    id: 'ev-1',
    name: 'Testturnier',
    clubName: 'FC Test',
    regionalAssociation: 'FVBJ',
    venue: 'Sportplatz',
    contactEmail: 'ok@fctest.ch',
    contactEmailVerified: true,
    startDate: '2027-06-12',
    endDate: '2027-06-12',
    tournamentDays: ['2027-06-12'],
    dayStartTime: '08:00',
    dayEndTime: '19:00',
    published: false,
    organizers: [{ userId: 'u-1', name: 'Max Muster', email: 'ok@fctest.ch' }],
    pendingOrganizerInvitations: [],
    sharedDesk: { eventCode: 'TEST27' },
    regulations: {
      entries: [],
    },
    tournaments: [tournament],
  };
}

describe('PlayerListsTab', () => {
  const idlePurge = { isPending: false, error: null, onPurge: vi.fn() };

  it('does not render a playerListRequired toggle on PlayerListsTab and shows retention info', () => {
    const tournament = makeTournament({ playerListRequired: true });

    render(
      <I18nProvider>
        <PlayerListsTab
          event={makeEvent(tournament)}
          tournament={tournament}
          registrations={[]}
          purge={idlePurge}
        />
      </I18nProvider>,
    );

    expect(screen.queryByRole('checkbox', { name: 'Spielerliste' })).toBeNull();
    expect(
      screen.getByRole('button', {
        name: 'Alle Spielerlisten jetzt endgültig löschen',
      }),
    ).toBeTruthy();
  });

  it('edits, adds, and warns about duplicate jersey numbers inline without a modal', () => {
    replacePlayersMutate.mockImplementation((_payload, opts) =>
      opts?.onSuccess?.(),
    );
    const tournament = makeTournament({ playerListRequired: true });
    const reg: ApiRegistrationDto = {
      id: 'reg-1',
      eventId: 'ev-1',
      tournamentId: 'tour-1',
      teamName: 'FC Belp a',
      clubName: 'FC Belp',
      trainerName: 'Laura Muster',
      trainerEmail: 'laura@fcbelp.ch',
      trainerEmailVerified: true,
      trainerPhone: '+41 79 111 22 33',
      status: 'CONFIRMED',
      createdAt: '2027-05-01T10:00:00Z',
      players: [
        {
          id: 'p1',
          firstName: 'Lina',
          lastName: 'Moser',
          dateOfBirth: '2016-05-01',
          jerseyNumber: 7,
        },
        {
          id: 'p2',
          firstName: 'Noah',
          lastName: 'Keller',
          dateOfBirth: '2016-08-12',
          jerseyNumber: 7,
        },
      ],
    };

    const { rerender } = render(
      <I18nProvider>
        <ToastProvider>
          <PlayerListsTab
            event={makeEvent(tournament)}
            tournament={tournament}
            registrations={[reg]}
            purge={idlePurge}
          />
        </ToastProvider>
      </I18nProvider>,
    );

    const card = within(screen.getByTestId('organizer-roster-card-reg-1'));
    expect(card.queryByRole('button', { name: /Spielerliste bearbeiten/i })).toBeNull();
    expect(card.getByText('Lina Moser')).toBeTruthy();
    expect(card.getByText('Noah Keller')).toBeTruthy();
    expect(card.getByText(/dieselbe Trikotnummer \(#7\)/i)).toBeTruthy();

    // Read-only by default: no add-player inputs and no row Entfernen buttons
    expect(card.queryByLabelText('Vorname')).toBeNull();
    expect(card.queryByRole('button', { name: 'Entfernen' })).toBeNull();

    // Explicitly switch into inline edit mode (no modal)
    fireEvent.click(card.getByRole('button', { name: 'Bearbeiten' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(card.getByLabelText('Vorname')).toBeTruthy();

    // Action column cell uses right alignment, not monospaced numeric styling
    const rowEditButtons = card.getAllByRole('button', { name: 'Bearbeiten' });
    const actionCell = rowEditButtons[0].closest('td')!;
    expect(actionCell.className).not.toMatch(/numeric/);

    // Inline row edit via Bearbeiten
    fireEvent.click(rowEditButtons[0]);
    expect(screen.queryByRole('dialog')).toBeNull();
    const saveRowBtn = card.getByRole('button', {
      name: 'Speichern',
    }) as HTMLButtonElement;
    expect(saveRowBtn.disabled).toBe(true);

    const focusedRow = saveRowBtn.closest('tr')!;
    fireEvent.change(within(focusedRow).getByLabelText('Nr.'), {
      target: { value: '10' },
    });
    expect(saveRowBtn.disabled).toBe(false);
    fireEvent.click(saveRowBtn);

    expect(replacePlayersMutate).toHaveBeenCalledTimes(1);
    expect(replacePlayersMutate.mock.calls[0]?.[0]).toMatchObject({
      registrationId: 'reg-1',
      items: [
        expect.objectContaining({ id: 'p1', jerseyNumber: 10 }),
        expect.objectContaining({ id: 'p2', jerseyNumber: 7 }),
      ],
    });
    expect(screen.getByText('Spielerliste gespeichert')).toBeTruthy();

    // Inline add player via shared AddPlayerCard
    fireEvent.change(card.getByLabelText('Vorname'), {
      target: { value: 'Mia' },
    });
    fireEvent.change(card.getByLabelText('Nachname'), {
      target: { value: 'Berger' },
    });
    fireEvent.change(card.getByLabelText('Geburtsdatum'), {
      target: { value: '2016-03-20' },
    });
    fireEvent.click(card.getByRole('button', { name: /\+ Spieler\/in hinzufügen/i }));

    expect(replacePlayersMutate).toHaveBeenCalledTimes(2);
    expect(replacePlayersMutate.mock.calls[1]?.[0].items).toHaveLength(3);

    // Exiting edit mode returns to read-only view
    fireEvent.click(card.getByRole('button', { name: 'Fertig' }));
    expect(card.queryByLabelText('Vorname')).toBeNull();
    expect(card.queryByRole('button', { name: 'Entfernen' })).toBeNull();

    // Even a stale registration prop must not display children after a purge.
    rerender(
      <I18nProvider>
        <ToastProvider>
          <PlayerListsTab
            event={{ ...makeEvent(tournament), playerListsPurgedAt: '2027-06-13T14:30:00Z' }}
            tournament={tournament}
            registrations={[reg]}
            purge={idlePurge}
          />
        </ToastProvider>
      </I18nProvider>,
    );
    expect(screen.getByText(/Spielerlisten gelöscht am 2027-06-13/)).toBeTruthy();
    expect(screen.queryByText('Lina Moser')).toBeNull();
    expect(screen.queryByRole('button', { name: /Spielerlisten jetzt/ })).toBeNull();
  });

  it('hides the Spielerlisten tab in TournamentManage when playerListRequired is false', () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const withoutPlayerList = makeTournament({ playerListRequired: false });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <I18nProvider>
            <TournamentManage
              event={makeEvent(withoutPlayerList)}
              tournament={withoutPlayerList}
              registrations={[]}
              registrationsLoading={false}
            />
          </I18nProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.queryByRole('tab', { name: 'Spielerlisten' })).toBeNull();

    cleanup();

    const withPlayerList = makeTournament({ playerListRequired: true });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <I18nProvider>
            <TournamentManage
              event={makeEvent(withPlayerList)}
              tournament={withPlayerList}
              registrations={[]}
              registrationsLoading={false}
            />
          </I18nProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByRole('tab', { name: 'Spielerlisten' })).toBeTruthy();
  });
});
