import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
} from '@pitcheetah/shared/domain/regulations';
import type {
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../../api/types';
import { AppRoutes } from '../../../App';
import { I18nProvider } from '../../../i18n/I18nContext';
import {
  completeDemoRound,
  computeDemoDeskView,
  computeDemoTvSnapshot,
  createClonedDemoState,
  createSampleDemoState,
  DEMO_STORAGE_KEY,
  resetDemoState,
  resetDemoStoreForTests,
  startDemoRound,
  toggleDemoShowScores,
  updateDemoMatch,
} from '../index';

function renderDemoApp(initialEntry: string) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <I18nProvider>
        <MemoryRouter initialEntries={[initialEntry]}>
          <AppRoutes />
        </MemoryRouter>
      </I18nProvider>
    </QueryClientProvider>,
  );
}

function buildDraftOrganizerFixtures(): {
  event: OrganizerEventDetailDto;
  tournament: OrganizerTournamentDto;
} {
  const tournament: OrganizerTournamentDto = {
    id: 'tour-draft-1',
    eventId: 'ev-draft-1',
    customName: 'Junioren F Hallencup',
    sfvCategory: 'JUNIOREN_F',
    strengthLevels: ['OPEN'],
    date: '2027-01-17',
    startTime: '',
    maxTeams: 6,
    confirmedTeamsCount: 2,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 10,
    withReferee: false,
    entryFeeChf: 80,
    playingMode: 'GROUP_AND_PLACEMENT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: false,
    registrationOpen: true,
    registrationStatus: 'OPEN',
    rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
    teams: [
      { id: 'team-a', name: 'FC Buchsi a', clubName: 'FC Buchsi', groupId: '' },
      { id: 'team-b', name: 'SC Langenthal', clubName: 'SC Langenthal', groupId: '' },
    ],
    groups: [],
    matches: [],
  };

  const event: OrganizerEventDetailDto = {
    id: 'ev-draft-1',
    name: '30. Buchsicup 2027',
    clubName: 'FC Buchsi',
    regionalAssociation: 'FVBJ',
    venue: 'Sporthalle Mittelholz',
    contactEmail: 'ok@buchsi.ch',
    contactEmailVerified: true,
    startDate: '2027-01-17',
    endDate: '2027-01-17',
    tournamentDays: ['2027-01-17'],
    dayStartTime: '08:00',
    dayEndTime: '18:00',
    published: false,
    organizers: [{ userId: 'u-1', name: 'Max OK', email: 'ok@buchsi.ch' }],
    pendingOrganizerInvitations: [],
    sharedDesk: { eventCode: 'BUCHSI27' },
    regulations: {
      entries: [],
    },
    tournaments: [tournament],
  };

  return { event, tournament };
}

describe('Client-side Live Demo Mode', () => {
  beforeEach(() => {
    resetDemoStoreForTests();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('builds a mid-tournament fixed sample fixture with zero private DOB fields', () => {
    const sample = createSampleDemoState();
    expect(sample.source.kind).toBe('sample');
    expect(sample.tournament.teams).toHaveLength(8);
    expect(sample.tournament.matches.some((m) => m.status === 'FINISHED')).toBe(
      true,
    );
    expect(sample.tournament.matches.some((m) => m.status === 'LIVE')).toBe(
      true,
    );
    expect(sample.tournament.matches.some((m) => m.status === 'SCHEDULED')).toBe(
      true,
    );
    expect(sample.rosters.playerListRequired).toBe(true);
    expect(sample.rosters.items).toHaveLength(8);
    expect(JSON.stringify(sample.rosters)).not.toContain('dateOfBirth');

    const tvSnapshot = computeDemoTvSnapshot(sample);
    expect(tvSnapshot.groupStandings).toHaveLength(2);
    expect(tvSnapshot.matches.some((m) => m.status === 'LIVE')).toBe(true);
  });

  it('enforces round locking, score updates, round transitions, and reset', () => {
    const initial = createSampleDemoState();
    const pastMatch = initial.tournament.matches.find(
      (m) => m.status === 'FINISHED',
    )!;

    // Past-round edits must be rejected
    const lockedAttempt = updateDemoMatch(initial, {
      matchId: pastMatch.id,
      body: { regularScore: { home: 9, away: 0 } },
    });
    expect(lockedAttempt.error).toBeTruthy();

    // Update and finish all live matches in active round (index 1)
    let state = initial;
    const liveMatches = state.tournament.matches.filter(
      (m) => m.status === 'LIVE',
    );
    for (const liveMatch of liveMatches) {
      const scored = updateDemoMatch(state, {
        matchId: liveMatch.id,
        body: { regularScore: { home: 3, away: 1 } },
      });
      expect(scored.error).toBeUndefined();
      state = scored.state;

      const finished = updateDemoMatch(state, {
        matchId: liveMatch.id,
        body: { status: 'FINISHED' },
      });
      expect(finished.error).toBeUndefined();
      state = finished.state;
    }

    // Advance from round 1 to round 2 and start round 2
    const completed = completeDemoRound(state, 1);
    expect(completed.error).toBeUndefined();
    expect(completed.state.tournament.activeRoundIndex).toBe(2);

    const started = startDemoRound(completed.state, 2);
    expect(started.error).toBeUndefined();
    expect(
      started.state.tournament.matches.some((m) => m.status === 'LIVE'),
    ).toBe(true);

    // Reset restores initial active round & scores
    const reset = resetDemoState(started.state);
    expect(reset.tournament.activeRoundIndex).toBe(
      initial.tournament.activeRoundIndex,
    );
    expect(reset.tournament.matches).toEqual(initial.tournament.matches);
  });

  it('clones an unpublished organizer draft into memory without mutating source or exposing scores when hidden', () => {
    const { event, tournament } = buildDraftOrganizerFixtures();
    const cloned = createClonedDemoState(event, tournament);

    expect(cloned.source.kind).toBe('cloned');
    expect(cloned.tournament.schedulePublished).toBe(true);
    expect(cloned.tournament.teams).toHaveLength(6);
    expect(cloned.tournament.matches.length).toBeGreaterThan(0);
    expect(cloned.tournament.matches.some((m) => m.status === 'LIVE')).toBe(
      true,
    );
    // Original draft untouched
    expect(tournament.schedulePublished).toBe(false);
    expect(tournament.matches).toHaveLength(0);

    // Hiding public scores strips scores & standings from TV snapshot
    const hidden = toggleDemoShowScores(cloned);
    const tvHidden = computeDemoTvSnapshot(hidden);
    expect(tvHidden.groupStandings).toBeUndefined();
    expect(tvHidden.matches.every((m) => m.regularScore === undefined)).toBe(
      true,
    );

    // Desk view still computes standings internally for scorekeeper/speaker
    const deskView = computeDemoDeskView(hidden);
    expect(deskView.groupStandings).toHaveLength(2);
  });

  it('syncs Scorekeeper changes to TV and Speaker via storage without any API writes', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 401 }));

    const scorekeeperRender = renderDemoApp('/demo/scorekeeper');
    expect(
      await screen.findByText('Junioren E · 1. Stärkeklasse / 2. Stärkeklasse'),
    ).toBeTruthy();

    const plusButtons = screen.getAllByRole('button', { name: /\+1$/ });
    fireEvent.click(plusButtons[0]);

    const stored = window.localStorage.getItem(DEMO_STORAGE_KEY);
    expect(stored).toBeTruthy();

    // Verify zero mutation HTTP calls were issued
    const mutationCalls = fetchSpy.mock.calls.filter(([, init]) => {
      const method = (init?.method ?? 'GET').toUpperCase();
      return method !== 'GET';
    });
    expect(mutationCalls).toHaveLength(0);

    scorekeeperRender.unmount();

    // Open TV screen and verify updated score (2:0 on Field 1) appears
    const tvRender = renderDemoApp('/demo/tv');
    expect(await screen.findByText('2 : 0')).toBeTruthy();
    expect(screen.getByText('DEMO · KEINE ECHTEN DATEN')).toBeTruthy();

    // Simulate an update arriving from another browser tab via storage event
    const parsed = JSON.parse(stored!);
    const liveField1 = parsed.tournament.matches.find(
      (m: { status: string; fieldNumber: number }) =>
        m.status === 'LIVE' && m.fieldNumber === 1,
    );
    liveField1.regularScore = { home: 5, away: 0 };
    parsed.version += 1;
    parsed.updatedAt += 1000;
    const updatedPayload = JSON.stringify(parsed);

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: DEMO_STORAGE_KEY,
          newValue: updatedPayload,
        }),
      );
    });

    expect(await screen.findByText('5 : 0')).toBeTruthy();
    tvRender.unmount();

    // Visitor view renders the same public schedule and live score from local state.
    const visitorRender = renderDemoApp('/demo/visitor');
    expect(await screen.findByText('5 : 0')).toBeTruthy();
    expect(screen.getByLabelText('Mein Team filtern')).toBeTruthy();
    expect(screen.getAllByText('FC Musterstadt a').length).toBeGreaterThan(0);
    expect(screen.queryByRole('heading', { name: 'Gruppe A' })).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Ranglisten' }));
    expect(screen.getByRole('heading', { name: 'Gruppe A' })).toBeTruthy();
    expect(screen.queryByText('Gruppenphase')).toBeNull();
    visitorRender.unmount();

    // Open Speaker screen and verify live score, standings table, and roster drawer
    const speakerRender = renderDemoApp('/demo/speaker');
    expect(await screen.findByText('5 : 0')).toBeTruthy();
    expect(screen.getByText('Nächste Spiele · Durchsage')).toBeTruthy();
    expect(
      screen.getByRole('tab', { name: 'Aktuelle Tabelle' }).getAttribute('aria-selected'),
    ).toBe('true');
    const teamButtons = screen.getAllByRole('button', { name: /FC Musterstadt a/i });
    fireEvent.click(teamButtons[0]);
    expect(await screen.findByText('Kader für Durchsage')).toBeTruthy();
    expect(screen.getByText('#1')).toBeTruthy();
    speakerRender.unmount();
  });

  it('auto-clones an organizer tournament read-only when launched via /demo?eventId=...&tournamentId=...', async () => {
    const { event, tournament } = buildDraftOrganizerFixtures();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
      async (input) => {
        const url = typeof input === 'string' ? input : input.toString();
        if (url === '/api/users/me') {
          return new Response(
            JSON.stringify({
              id: 'u-1',
              email: 'ok@buchsi.ch',
              firstName: 'Max',
              lastName: 'OK',
              name: 'Max OK',
              phone: '+41 79 000 00 00',
              defaultClubName: 'FC Buchsi',
              emailVerified: true,
              platformAdmin: false,
              canCreateEvents: true,
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (url === '/api/organizer/events') {
          return new Response(
            JSON.stringify({
              items: [
                {
                  id: event.id,
                  name: event.name,
                  clubName: event.clubName,
                  regionalAssociation: event.regionalAssociation,
                  venue: event.venue,
                  startDate: event.startDate,
                  endDate: event.endDate,
                  tournamentDays: event.tournamentDays,
                  published: event.published,
                  tournamentsCount: 1,
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (url === `/api/organizer/events/${event.id}`) {
          return new Response(JSON.stringify(event), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(null, { status: 404 });
      },
    );

    renderDemoApp(
      `/demo?eventId=${event.id}&tournamentId=${tournament.id}`,
    );

    await waitFor(() => {
      expect(
        screen.getAllByText('Junioren F · offen').length,
      ).toBeGreaterThanOrEqual(1);
    });
    expect(screen.queryByText('Junioren F Hallencup')).toBeNull();
    expect(screen.getByText('Kopie eigenes Turnier')).toBeTruthy();

    // Ensure zero write calls occurred
    const writeCalls = fetchSpy.mock.calls.filter(([, init]) => {
      const method = (init?.method ?? 'GET').toUpperCase();
      return method !== 'GET';
    });
    expect(writeCalls).toHaveLength(0);
  });

  it('builds a 16-team 4-field large sample tournament and lets users switch back and forth in DemoShell', async () => {
    const large = createSampleDemoState('large');
    expect(large.source).toEqual({ kind: 'sample', preset: 'large' });
    expect(large.tournament.teams).toHaveLength(16);
    expect(large.tournament.groups).toHaveLength(4);
    expect(large.tournament.fieldCount).toBe(4);
    expect(large.tournament.matches.filter((m) => m.status === 'LIVE')).toHaveLength(4);
    expect(large.tournament.matches.some((m) => m.status === 'FINISHED')).toBe(true);
    expect(large.tournament.matches.some((m) => m.status === 'SCHEDULED')).toBe(true);
    expect(large.rosters.items).toHaveLength(16);
    expect(JSON.stringify(large.rosters)).not.toContain('dateOfBirth');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { status: 401 }),
    );

    const view = renderDemoApp('/demo/speaker');
    expect(
      await screen.findByText('Junioren E · 1. Stärkeklasse / 2. Stärkeklasse'),
    ).toBeTruthy();

    const largeSwitchBtn = screen.getByRole('button', {
      name: '16 Teams · 4 Felder',
    });
    const standardSwitchBtn = screen.getByRole('button', {
      name: '8 Teams · 2 Felder',
    });

    expect(standardSwitchBtn.getAttribute('aria-pressed')).toBe('true');
    expect(largeSwitchBtn.getAttribute('aria-pressed')).toBe('false');

    // Switch to 16 teams / 4 fields
    fireEvent.click(largeSwitchBtn);
    expect(
      await screen.findByText('Junioren D9 · Promotion / 1. Stärkeklasse'),
    ).toBeTruthy();
    expect(largeSwitchBtn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getAllByText('Feld 4').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('heading', { name: 'Gruppe D' })).toBeTruthy();

    // Switch right back to 8 teams / 2 fields
    fireEvent.click(standardSwitchBtn);
    expect(
      await screen.findByText('Junioren E · 1. Stärkeklasse / 2. Stärkeklasse'),
    ).toBeTruthy();
    expect(standardSwitchBtn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByRole('heading', { name: 'Gruppe D' })).toBeNull();

    view.unmount();
  });

  it('reflects live goals immediately in the demo standings table before matches are finished', () => {
    const initial = createSampleDemoState('standard');
    const liveMatch = initial.tournament.matches.find(
      (m) => m.status === 'LIVE' && m.stage === 'GROUP' && m.homeSlot.type === 'TEAM' && m.awaySlot.type === 'TEAM',
    )!;
    const homeTeamId =
      liveMatch.homeSlot.type === 'TEAM' ? liveMatch.homeSlot.teamId : '';
    const awayTeamId =
      liveMatch.awaySlot.type === 'TEAM' ? liveMatch.awaySlot.teamId : '';

    const before = computeDemoDeskView(initial).groupStandings
      .flatMap((g) => g.rows)
      .find((r) => r.teamId === awayTeamId)!;

    // Flip live score so away team leads by 4 goals while match stays LIVE
    const updated = updateDemoMatch(initial, {
      matchId: liveMatch.id,
      body: { regularScore: { home: 0, away: 4 } },
    });
    expect(updated.error).toBeUndefined();

    const afterRows = computeDemoDeskView(updated.state).groupStandings.flatMap(
      (g) => g.rows,
    );
    const awayAfter = afterRows.find((r) => r.teamId === awayTeamId)!;
    const homeAfter = afterRows.find((r) => r.teamId === homeTeamId)!;

    expect(awayAfter.points).toBeGreaterThan(before.points);
    expect(awayAfter.goalDifference).toBeGreaterThan(before.goalDifference);
    expect(awayAfter.points).toBeGreaterThanOrEqual(homeAfter.points);
  });
});
