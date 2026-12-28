import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
} from '@pitcheetah/shared/domain/regulations';
import { I18nProvider } from '../../../i18n/I18nContext';
import type {
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../../api/types';
import { FormatTab } from '../FormatTab';
import { TournamentManage } from '../TournamentManage';

afterEach(() => {
  cleanup();
});

function makeTournament(
  overrides: Partial<OrganizerTournamentDto> = {},
): OrganizerTournamentDto {
  return {
    id: 'tour-1',
    eventId: 'ev-1',
    customName: 'Junioren E · 2. Stärkeklasse',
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
    registrationStatus: 'CLOSED',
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

describe('FormatTab', () => {
  it('renders Spielerliste as a checkbox in tournament settings and toggles playerListRequired', () => {
    const tournament = makeTournament({ playerListRequired: true });
    const updateMutate = vi.fn();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          updateTournament={{ isPending: false, mutate: updateMutate } as never}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const checkbox = screen.getByRole('checkbox', {
      name: 'Spielerliste',
    }) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);

    fireEvent.click(checkbox);
    expect(updateMutate).toHaveBeenCalledWith(
      {
        tournamentId: tournament.id,
        patch: expect.objectContaining({ playerListRequired: false }),
      },
      expect.any(Object),
    );
  });

  it('omits date, start time, and estimated tournament end time on the Turnierformat tab', () => {
    const tournament = makeTournament();
    const updateMutate = vi.fn();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          updateTournament={{ isPending: false, mutate: updateMutate } as never}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    expect(screen.queryByLabelText('Datum')).toBeNull();
    expect(screen.queryByLabelText('Startzeit')).toBeNull();
    expect(screen.queryByText(/Geschätztes Turnierende/i)).toBeNull();

    fireEvent.change(screen.getByLabelText('Anzahl Teams'), {
      target: { value: '5' },
    });
    const submittedPatch = updateMutate.mock.calls[0][0].patch;
    expect(submittedPatch).not.toHaveProperty('date');
    expect(submittedPatch).not.toHaveProperty('startTime');
  });

  it('keeps the format editor available after the Event is published until the schedule is published', () => {
    const tournament = makeTournament({
      maxTeams: 6,
      groupCount: 2,
      playingMode: 'GROUP_AND_PLACEMENT',
      schedulePublished: false,
      matches: [
        {
          id: 'm1',
          tournamentId: 'tour-1',
          stage: 'GROUP',
          groupId: 'g1',
          fieldNumber: 1,
          kickoffTime: '09:00',
          homeSlot: { type: 'TEAM', teamId: 'tour-1-slot-001' },
          awaySlot: { type: 'TEAM', teamId: 'tour-1-slot-002' },
          status: 'SCHEDULED',
        },
      ],
    });
    const updateMutate = vi.fn();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          updateTournament={{ isPending: false, mutate: updateMutate } as never}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const maxTeamsInput = screen.getByLabelText(
      'Anzahl Teams',
    ) as HTMLInputElement;
    fireEvent.change(maxTeamsInput, { target: { value: '5' } });
    expect(updateMutate).toHaveBeenCalledWith(
      {
        tournamentId: tournament.id,
        patch: expect.objectContaining({
          maxTeams: 5,
          groupCount: 1,
        }),
      },
      expect.any(Object),
    );
  });

  it('locks format fields after schedule publication while keeping the public scores toggle accessible', () => {
    const tournament = makeTournament({
      schedulePublished: true,
      showScoresPublicly: true,
    });
    const updateMutate = vi.fn();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          updateTournament={{ isPending: false, mutate: updateMutate } as never}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    expect(screen.queryByLabelText('Anzahl Teams')).toBeNull();
    expect(screen.queryByText(/Datum · Startzeit/i)).toBeNull();
    expect(
      screen.getByText(/Das Turnierformat ist fixiert/i),
    ).toBeTruthy();

    const checkbox = screen.getByLabelText(
      'Resultate & Rangliste öffentlich anzeigen',
    );
    fireEvent.click(checkbox);
    expect(updateMutate).toHaveBeenCalledWith(
      {
        tournamentId: tournament.id,
        patch: { showScoresPublicly: false },
      },
      expect.any(Object),
    );
  });

  it('orders Turnierformat before Gruppen & Spielplan in TournamentManage and keeps their concerns separated', () => {
    const tournament = makeTournament({
      teams: [
        { id: 't1', name: 'FC Test 1', clubName: 'FC Test', groupId: 'g1' },
        { id: 't2', name: 'SC Demo 1', clubName: 'SC Demo', groupId: 'g1' },
      ],
      groups: [{ id: 'g1', name: 'A', teamIds: ['t1', 't2'] }],
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <I18nProvider>
            <TournamentManage
              event={makeEvent(tournament)}
              tournament={tournament}
              registrations={[]}
              registrationsLoading={false}
            />
          </I18nProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    const tabs = screen.getAllByRole('tab').map((el) => el.textContent?.trim());
    const formatIdx = tabs.indexOf('Turnierformat');
    const scheduleIdx = tabs.indexOf('Gruppen & Spielplan');
    expect(formatIdx).toBeGreaterThan(-1);
    expect(scheduleIdx).toBe(formatIdx + 1);

    fireEvent.click(screen.getByRole('tab', { name: 'Turnierformat' }));
    expect(screen.getByText('Turnierformat anpassen')).toBeTruthy();
    expect(screen.queryByText(/Gruppeneinteilung \(Drag & Drop\)/i)).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: 'Gruppen & Spielplan' }));
    expect(screen.queryByText('Turnierformat anpassen')).toBeNull();
    expect(screen.getByText(/Gruppeneinteilung \(Drag & Drop\)/i)).toBeTruthy();
  });

  it('allows clearing Turniername and falls back to category and strength level', () => {
    const tournament = makeTournament({
      customName: 'Hallencup E',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_2'],
    });
    const updateMutate = vi.fn();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          updateTournament={{ isPending: false, mutate: updateMutate } as never}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const nameInput = screen.getByLabelText(
      'Turniername (optional)',
    ) as HTMLInputElement;
    expect(nameInput.value).toBe('Hallencup E');

    fireEvent.change(nameInput, { target: { value: '' } });
    expect(nameInput.value).toBe('');
    expect(updateMutate).toHaveBeenCalledWith(
      {
        tournamentId: tournament.id,
        patch: expect.objectContaining({
          customName: 'Junioren E · 2. Stärkeklasse',
        }),
      },
      expect.any(Object),
    );

    fireEvent.change(screen.getByLabelText('Offizielle SFV-Kategorie'), {
      target: { value: 'JUNIOREN_D7' },
    });
    expect(updateMutate).toHaveBeenLastCalledWith(
      {
        tournamentId: tournament.id,
        patch: expect.objectContaining({
          sfvCategory: 'JUNIOREN_D7',
          customName: 'Junioren D7 · 2. Stärkeklasse',
        }),
      },
      expect.any(Object),
    );
  });

  it('keeps Turniername empty without redundant save when clearing a default name', () => {
    const tournament = makeTournament({
      customName: 'Junioren E · 2. Stärkeklasse',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_2'],
    });
    const updateMutate = vi.fn();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          updateTournament={{ isPending: false, mutate: updateMutate } as never}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const nameInput = screen.getByLabelText(
      'Turniername (optional)',
    ) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: '' } });
    expect(nameInput.value).toBe('');
    expect(updateMutate).not.toHaveBeenCalled();

    fireEvent.change(nameInput, { target: { value: 'Wintercup' } });
    expect(nameInput.value).toBe('Wintercup');
    expect(updateMutate).toHaveBeenCalledWith(
      {
        tournamentId: tournament.id,
        patch: expect.objectContaining({
          customName: 'Wintercup',
        }),
      },
      expect.any(Object),
    );
  });

  it('asks for confirmation before switching Regel-Vorlage when rule overrides exist', () => {
    const tournament = makeTournament({
      rules: {
        ...createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
        overrides: [{ ruleKey: 'goal_scoring_zone', optionId: 'anywhere' }],
      },
    });
    const updateMutate = vi.fn();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          updateTournament={{ isPending: false, mutate: updateMutate } as never}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    fireEvent.change(screen.getByLabelText('Regel-Vorlage (Turnierreglement)'), {
      target: { value: BUILTIN_TEMPLATE_IDS.SFV_INDOOR_HALL },
    });

    expect(updateMutate).not.toHaveBeenCalled();
    expect(screen.getByText('Regel-Vorlage wechseln?')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Bestätigen' }));
    expect(updateMutate).toHaveBeenCalledWith(
      {
        tournamentId: tournament.id,
        patch: expect.objectContaining({
          rules: expect.objectContaining({
            templateId: BUILTIN_TEMPLATE_IDS.SFV_INDOOR_HALL,
            overrides: [],
          }),
        }),
      },
      expect.any(Object),
    );
  });
});
