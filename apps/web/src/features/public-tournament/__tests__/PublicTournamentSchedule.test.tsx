import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ResolvedMatch } from '@pitcheetah/shared/domain/types';
import type { PublicTournamentSnapshotDto } from '../../../api/types';
import { I18nProvider } from '../../../i18n/I18nContext';
import { PublicTournamentSchedule } from '../PublicTournamentSchedule';

afterEach(() => {
  cleanup();
});

function makeSnapshot(
  overrides: Partial<PublicTournamentSnapshotDto['tournament']> = {},
): PublicTournamentSnapshotDto {
  return {
    generatedAt: '2027-01-16T12:00:00Z',
    event: {
      id: 'ev-1',
      name: '30. Buchsi-Cup',
      clubName: 'SC Buchsi',
      regionalAssociation: 'FVBJ',
      venue: 'Bodenacker',
    },
    tournament: {
      id: 'tour-1',
      eventId: 'ev-1',
      customName: 'Junioren E · 1. Stärkeklasse',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_1'],
      date: '2027-01-16',
      startTime: '09:00',
      maxTeams: 4,
      confirmedTeamsCount: 2,
      fieldCount: 1,
      playersOnPitch: '5v5',
      maxSquadSize: 9,
      withReferee: true,
      playTimeMinutes: 12,
      pauseMinutes: 2,
      showScoresPublicly: true,
      schedulePublished: true,
      registrationOpen: false,
      registrationStatus: 'FINISHED',
      ...overrides,
    },
    rules: { forfeitScore: { winner: 1, loser: 0 }, entries: [] },
    teams: [
      { id: 't1', name: 'FC Belp', clubName: 'FC Belp', groupId: 'g1' },
      { id: 't2', name: 'SC Bern', clubName: 'SC Bern', groupId: 'g1' },
      { id: 't3', name: 'FC Thun', clubName: 'FC Thun', groupId: 'g1' },
    ],
    groups: [{ id: 'g1', name: 'A', teamIds: ['t1', 't2'] }],
    matches: [],
    groupStandings: [
      {
        groupId: 'g1',
        groupName: 'A',
        allMatchesFinished: true,
        hasUnresolvedTie: false,
        rows: [
          {
            rank: 1,
            teamId: 't1',
            teamName: 'FC Belp',
            clubName: 'FC Belp',
            played: 2,
            won: 1,
            drawn: 0,
            lost: 1,
            goalsFor: 3,
            goalsAgainst: 2,
            goalDifference: 1,
            points: 3,
            isTiedUnresolved: false,
          },
        ],
      },
    ],
    finalStandings: [
      { rank: 1, teamId: 't1', teamName: 'FC Belp', clubName: 'FC Belp' },
      { rank: 2, teamId: 't2', teamName: 'SC Bern', clubName: 'SC Bern' },
    ],
  };
}

const sampleMatch: ResolvedMatch = {
  id: 'm1',
  tournamentId: 'tour-1',
  stage: 'GROUP',
  groupId: 'g1',
  fieldNumber: 1,
  kickoffTime: '09:00',
  homeSlot: { type: 'TEAM', teamId: 't1' },
  awaySlot: { type: 'TEAM', teamId: 't2' },
  homeTeamId: 't1',
  awayTeamId: 't2',
  homeDisplayName: 'FC Belp',
  awayDisplayName: 'SC Bern',
  status: 'FINISHED',
  regularScore: { home: 2, away: 1 },
};

describe('PublicTournamentSchedule', () => {
  it('keeps the team filter select accessible when filteredMatches is empty so users are never trapped', () => {
    const onChange = vi.fn();
    render(
      <I18nProvider>
        <PublicTournamentSchedule
          snapshot={makeSnapshot({ registrationStatus: 'LIVE' })}
          resolvedMatches={[sampleMatch]}
          selectedTeamId="t3"
          onSelectedTeamChange={onChange}
        />
      </I18nProvider>,
    );

    expect(
      screen.getByText('Keine Spiele für das gewählte Team gefunden.'),
    ).toBeTruthy();
    const select = screen.getByLabelText('Mein Team filtern') as HTMLSelectElement;
    expect(select.value).toBe('t3');
    fireEvent.change(select, { target: { value: 'ALL' } });
    expect(onChange).toHaveBeenCalledWith('ALL');
  });

  it('switches between results and standings without rendering both together', () => {
    const { container } = render(
      <I18nProvider>
        <PublicTournamentSchedule
          snapshot={makeSnapshot({ registrationStatus: 'FINISHED' })}
          resolvedMatches={[{ ...sampleMatch, status: 'LIVE' }]}
          selectedTeamId="ALL"
          onSelectedTeamChange={vi.fn()}
        />
      </I18nProvider>,
    );

    expect(screen.getByText('Gruppenphase')).toBeTruthy();
    expect(screen.getByText('Gruppe A').parentElement?.textContent).toContain(
      'Feld 1',
    );
    expect(
      container.querySelector('[class*="mobileLiveStatus"]')?.textContent,
    ).toBe('Live');
    expect(screen.getByText('09:00').parentElement?.textContent).toBe('09:00');
    expect(screen.queryByText('Schlussrangliste')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Ranglisten' }));
    expect(screen.getByText('Schlussrangliste')).toBeTruthy();
    expect(screen.queryByText('Gruppenphase')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Gruppen' })).toBeNull();
    expect(
      screen
        .getAllByRole('table')
        .some((table) => table.className.includes('mobileCompact')),
    ).toBe(true);
  });

  it('renders a single flat tab bar for Spielplan, Ranglisten, and Turnierreglement without nested tabs', () => {
    render(
      <I18nProvider>
        <PublicTournamentSchedule
          snapshot={makeSnapshot({ registrationStatus: 'FINISHED' })}
          resolvedMatches={[sampleMatch]}
          selectedTeamId="ALL"
          onSelectedTeamChange={vi.fn()}
          rulesContent={<div>Reglement-Inhalt</div>}
        />
      </I18nProvider>,
    );

    expect(screen.getAllByRole('tablist')).toHaveLength(1);
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Spielplan',
      'Ranglisten',
      'Turnierreglement',
    ]);

    fireEvent.click(screen.getByRole('tab', { name: 'Turnierreglement' }));
    expect(screen.getByText('Reglement-Inhalt')).toBeTruthy();
    expect(screen.queryByLabelText('Mein Team filtern')).toBeNull();
    expect(screen.queryByText('Gruppenphase')).toBeNull();
  });

  it('omits Ranglisten from the single tab bar when public scores are disabled', () => {
    render(
      <I18nProvider>
        <PublicTournamentSchedule
          snapshot={makeSnapshot({ showScoresPublicly: false })}
          resolvedMatches={[sampleMatch]}
          selectedTeamId="ALL"
          onSelectedTeamChange={vi.fn()}
          rulesContent={<div>Reglement-Inhalt</div>}
        />
      </I18nProvider>,
    );

    expect(screen.getAllByRole('tablist')).toHaveLength(1);
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Spielplan',
      'Turnierreglement',
    ]);
  });

  it('hides Ranglisten when schedule is published but no match has started yet (standings omitted)', () => {
    const preKickoffSnapshot: PublicTournamentSnapshotDto = {
      ...makeSnapshot({ registrationStatus: 'CLOSED', schedulePublished: true }),
      groupStandings: undefined,
      finalStandings: undefined,
    };
    render(
      <I18nProvider>
        <PublicTournamentSchedule
          snapshot={preKickoffSnapshot}
          resolvedMatches={[{ ...sampleMatch, status: 'SCHEDULED', regularScore: undefined }]}
          selectedTeamId="ALL"
          onSelectedTeamChange={vi.fn()}
          rulesContent={<div>Reglement-Inhalt</div>}
        />
      </I18nProvider>,
    );

    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Spielplan',
      'Turnierreglement',
    ]);
  });

  it('renders format overview and confirmed teams under Übersicht before schedulePublished is true', () => {
    const preScheduleSnapshot: PublicTournamentSnapshotDto = {
      ...makeSnapshot({
        schedulePublished: false,
        registrationStatus: 'OPEN',
        maxTeams: 8,
        confirmedTeamsCount: 2,
        groupCount: 2,
        playingMode: 'GROUP_AND_KNOCKOUT',
        includeLowerPlacementGames: true,
        totalDurationMinutes: 180,
        estimatedEndTime: '12:00',
        minMatchesPerTeam: 4,
        minPlayTimeMinutes: 48,
      }),
      teams: [
        { id: 'reg-1', name: 'FC Belp', clubName: 'FC Belp', groupId: '' },
        { id: 'reg-2', name: 'SC Bern', clubName: 'SC Bern', groupId: '' },
      ],
      groups: [],
      matches: [],
      groupStandings: undefined,
      finalStandings: undefined,
    };
    render(
      <I18nProvider>
        <PublicTournamentSchedule
          snapshot={preScheduleSnapshot}
          resolvedMatches={[]}
          selectedTeamId="ALL"
          onSelectedTeamChange={vi.fn()}
          rulesContent={<div>Reglement-Inhalt</div>}
        />
      </I18nProvider>,
    );

    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Übersicht',
      'Turnierreglement',
    ]);
    expect(screen.getByText('Turnierformat & Zeitrahmen')).toBeTruthy();
    expect(screen.getByText('2 Gruppe(n) · max. 8 Teams')).toBeTruthy();
    expect(screen.getByText('Mind. 48 Min. Spielzeit/Team (4 Spiele)')).toBeTruthy();
    expect(screen.getByText('ca. 09:00 – 12:00 (180 Min.)')).toBeTruthy();
    expect(screen.getByText('Bestätigte Teams')).toBeTruthy();
    expect(screen.getByText('FC Belp')).toBeTruthy();
    expect(screen.getByText('SC Bern')).toBeTruthy();
    expect(screen.queryByLabelText('Mein Team filtern')).toBeNull();
  });
});
