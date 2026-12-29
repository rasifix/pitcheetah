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
import type { MutationCallbacks, TournamentPatch } from '../types';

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

function makeSuccessUpdateMock() {
  return vi.fn((_patch: TournamentPatch, callbacks?: MutationCallbacks) => {
    callbacks?.onSuccess?.();
  });
}

describe('FormatTab', () => {
  it('shows a read-only summary by default and requires entering edit mode and clicking Speichern to save', () => {
    const tournament = makeTournament({ playerListRequired: true });
    const updateMutate = makeSuccessUpdateMock();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          isUpdating={false}
          onUpdateTournament={updateMutate}
        />
      </I18nProvider>,
    );

    // Read-only by default: no form controls until Bearbeiten is clicked
    expect(screen.queryByRole('checkbox', { name: 'Spielerliste' })).toBeNull();
    expect(screen.queryByLabelText('Anzahl Teams')).toBeNull();
    expect(screen.getByText('Junioren E')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));

    const saveBtn = screen.getByRole('button', {
      name: 'Speichern',
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);

    const checkbox = screen.getByRole('checkbox', {
      name: 'Spielerliste',
    }) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);

    fireEvent.click(checkbox);
    // Changing fields does NOT save immediately
    expect(updateMutate).not.toHaveBeenCalled();
    expect(saveBtn.disabled).toBe(false);

    fireEvent.click(saveBtn);
    expect(updateMutate).toHaveBeenCalledTimes(1);
    expect(updateMutate).toHaveBeenCalledWith(
      expect.objectContaining({ playerListRequired: false }),
      expect.any(Object),
    );
    // Exits edit mode after successful save
    expect(screen.queryByRole('button', { name: 'Speichern' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Bearbeiten' })).toBeTruthy();
  });

  it('discards unsaved changes when clicking Abbrechen', () => {
    const tournament = makeTournament({ maxTeams: 6 });
    const updateMutate = makeSuccessUpdateMock();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          isUpdating={false}
          onUpdateTournament={updateMutate}
        />
      </I18nProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    fireEvent.change(screen.getByLabelText('Anzahl Teams'), {
      target: { value: '8' },
    });
    expect(updateMutate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Abbrechen' }));
    expect(updateMutate).not.toHaveBeenCalled();
    expect(screen.queryByLabelText('Anzahl Teams')).toBeNull();
    expect(screen.getByRole('button', { name: 'Bearbeiten' })).toBeTruthy();

    // Re-entering edit mode starts fresh from the saved tournament
    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    expect(
      (screen.getByLabelText('Anzahl Teams') as HTMLInputElement).value,
    ).toBe('6');
  });

  it('keeps SFV category fixed, omits date/startTime/sfvCategory from patches, and derives customName from strength levels', () => {
    const tournament = makeTournament({
      customName: 'Hallencup E',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_2'],
    });
    const updateMutate = makeSuccessUpdateMock();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          isUpdating={false}
          onUpdateTournament={updateMutate}
        />
      </I18nProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));

    expect(screen.queryByLabelText(/Turniername/i)).toBeNull();
    expect(screen.queryByDisplayValue('Hallencup E')).toBeNull();
    expect(screen.queryByLabelText('Datum')).toBeNull();
    expect(screen.queryByLabelText('Startzeit')).toBeNull();
    expect(screen.queryByText(/Geschätztes Turnierende/i)).toBeNull();

    // Category is displayed read-only and cannot be edited
    expect(screen.queryByLabelText('Offizielle SFV-Kategorie')).toBeNull();
    expect(screen.getByText('Junioren E')).toBeTruthy();
    expect(
      screen.getByText('Die SFV-Kategorie ist nach der Erstellung fixiert.'),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('checkbox', { name: '1. Stärkeklasse' }));
    fireEvent.change(screen.getByLabelText('Anzahl Teams'), {
      target: { value: '5' },
    });
    expect(updateMutate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    const submittedPatch = updateMutate.mock.calls[0][0];
    expect(submittedPatch).not.toHaveProperty('sfvCategory');
    expect(submittedPatch).not.toHaveProperty('date');
    expect(submittedPatch).not.toHaveProperty('startTime');
    expect(submittedPatch).toMatchObject({
      maxTeams: 5,
      customName: 'Junioren E · 1. Stärkeklasse / 2. Stärkeklasse',
    });
  });

  it('keeps edit mode open with the draft and displays an error when saving fails', () => {
    const tournament = makeTournament({ maxTeams: 6 });
    const updateMutate = vi.fn(
      (_patch: TournamentPatch, callbacks?: MutationCallbacks) => {
        callbacks?.onError?.(new Error('Backend rejected change'));
      },
    );

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          isUpdating={false}
          onUpdateTournament={updateMutate}
        />
      </I18nProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    fireEvent.change(screen.getByLabelText('Anzahl Teams'), {
      target: { value: '5' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));

    expect(screen.getByText('Backend rejected change')).toBeTruthy();
    expect(
      (screen.getByLabelText('Anzahl Teams') as HTMLInputElement).value,
    ).toBe('5');
    expect(screen.getByRole('button', { name: 'Speichern' })).toBeTruthy();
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
    const updateMutate = makeSuccessUpdateMock();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          isUpdating={false}
          onUpdateTournament={updateMutate}
        />
      </I18nProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    const maxTeamsInput = screen.getByLabelText(
      'Anzahl Teams',
    ) as HTMLInputElement;
    fireEvent.change(maxTeamsInput, { target: { value: '5' } });
    expect(updateMutate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    expect(updateMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        maxTeams: 5,
        groupCount: 1,
      }),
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
          isUpdating={false}
          onUpdateTournament={updateMutate}
        />
      </I18nProvider>,
    );

    expect(screen.queryByRole('button', { name: 'Bearbeiten' })).toBeNull();
    expect(screen.queryByLabelText('Anzahl Teams')).toBeNull();
    expect(screen.queryByText(/Datum · Startzeit/i)).toBeNull();
    expect(
      screen.getByText(/Das Turnierformat ist fixiert/i),
    ).toBeTruthy();

    const checkbox = screen.getByLabelText(
      'Resultate & Rangliste öffentlich anzeigen',
    );
    fireEvent.click(checkbox);
    expect(updateMutate).toHaveBeenCalledWith({ showScoresPublicly: false });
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
    expect(screen.getByRole('button', { name: 'Bearbeiten' })).toBeTruthy();
    expect(screen.queryByText(/Gruppeneinteilung \(Drag & Drop\)/i)).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: 'Gruppen & Spielplan' }));
    expect(screen.queryByRole('button', { name: 'Bearbeiten' })).toBeNull();
    expect(screen.getByText(/Gruppeneinteilung \(Drag & Drop\)/i)).toBeTruthy();
  });

  it('opens directly on the Turnierformat tab when linked with ?tab=format', () => {
    const tournament = makeTournament();
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter
          initialEntries={[
            `/organizer/events/ev-1/tournaments/${tournament.id}?tab=format`,
          ]}
        >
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

    expect(
      screen
        .getByRole('tab', { name: 'Turnierformat' })
        .getAttribute('aria-selected'),
    ).toBe('true');
    expect(screen.getByRole('button', { name: 'Bearbeiten' })).toBeTruthy();
  });

  it('caps entryFeeChf at 200 CHF and sends null when cleared on Turnierformat', () => {
    const tournament = makeTournament({ entryFeeChf: 120 });
    const updateMutate = makeSuccessUpdateMock();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          isUpdating={false}
          onUpdateTournament={updateMutate}
          ruleTemplates={[]}
        />
      </I18nProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    const feeInput = screen.getByLabelText(/Turniereinsatz/i) as HTMLInputElement;
    const saveBtn = screen.getByRole('button', {
      name: 'Speichern',
    }) as HTMLButtonElement;

    fireEvent.change(feeInput, { target: { value: '201' } });
    expect(saveBtn.disabled).toBe(true);

    fireEvent.change(feeInput, { target: { value: '' } });
    expect(saveBtn.disabled).toBe(false);

    fireEvent.click(saveBtn);
    expect(updateMutate).toHaveBeenCalledTimes(1);
    expect(updateMutate.mock.calls[0]?.[0]).toMatchObject({
      entryFeeChf: null,
    });
  });

  it('asks for confirmation on Speichern before switching Regel-Vorlage when rule overrides exist', () => {
    const tournament = makeTournament({
      rules: {
        ...createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
        overrides: [{ ruleKey: 'goal_scoring_zone', optionId: 'anywhere' }],
      },
    });
    const updateMutate = makeSuccessUpdateMock();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          isUpdating={false}
          onUpdateTournament={updateMutate}
        />
      </I18nProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    fireEvent.change(screen.getByLabelText('Regel-Vorlage (Turnierreglement)'), {
      target: { value: BUILTIN_TEMPLATE_IDS.SFV_INDOOR_HALL },
    });

    // Neither saves nor prompts until Speichern is clicked
    expect(updateMutate).not.toHaveBeenCalled();
    expect(screen.queryByText('Regel-Vorlage wechseln?')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    expect(updateMutate).not.toHaveBeenCalled();
    expect(screen.getByText('Regel-Vorlage wechseln?')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Bestätigen' }));
    expect(updateMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        rules: expect.objectContaining({
          templateId: BUILTIN_TEMPLATE_IDS.SFV_INDOOR_HALL,
          overrides: [],
        }),
      }),
      expect.any(Object),
    );
  });

  it('preserves original rule overrides when switching template away and back before saving', () => {
    const tournament = makeTournament({
      rules: {
        ...createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
        overrides: [{ ruleKey: 'goal_scoring_zone', optionId: 'anywhere' }],
      },
    });
    const updateMutate = makeSuccessUpdateMock();

    render(
      <I18nProvider>
        <FormatTab
          tournament={tournament}
          hasStarted={false}
          isUpdating={false}
          onUpdateTournament={updateMutate}
        />
      </I18nProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    const templateSelect = screen.getByLabelText(
      'Regel-Vorlage (Turnierreglement)',
    );
    fireEvent.change(templateSelect, {
      target: { value: BUILTIN_TEMPLATE_IDS.SFV_INDOOR_HALL },
    });
    fireEvent.change(templateSelect, {
      target: { value: BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL },
    });

    // Back to baseline -> Save disabled again
    expect(
      (screen.getByRole('button', { name: 'Speichern' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });
});
