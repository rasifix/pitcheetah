import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
} from '@pitcheetah/shared/domain/regulations';
import type { DeskRostersDto, DeskTournamentViewDto } from '../../../api/types';
import { I18nProvider } from '../../../i18n/I18nContext';
import { SpeakerView } from '../SpeakerView';

afterEach(() => {
  cleanup();
});

function buildDeskData(
  overrides: Partial<DeskTournamentViewDto['tournament']> = {},
): DeskTournamentViewDto {
  return {
    eventId: 'e-1',
    eventName: 'Buchsicup 2026',
    tournament: {
      id: 't-1',
      eventId: 'e-1',
      customName: 'Junioren E · 1. Stärkeklasse',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_1'],
      date: '2026-06-14',
      startTime: '09:00',
      maxTeams: 6,
      confirmedTeamsCount: 6,
      groupCount: 2,
      fieldCount: 2,
      playersOnPitch: '7v7',
      maxSquadSize: 12,
      withReferee: true,
      playingMode: 'GROUP_ONLY',
      includeLowerPlacementGames: false,
      playTimeMinutes: 12,
      pauseMinutes: 3,
      tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
      showScoresPublicly: true,
      playerListRequired: true,
      schedulePublished: true,
      registrationOpen: false,
      registrationStatus: 'CLOSED',
      activeRoundIndex: 1,
      rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
      teams: [
        { id: 'tm-1', clubName: 'FC Belp', name: 'FC Belp a', groupId: 'g-a' },
        { id: 'tm-2', clubName: 'FC Bern', name: 'FC Bern', groupId: 'g-a' },
        { id: 'tm-3', clubName: 'SV Süd', name: 'SV Süd', groupId: 'g-a' },
        { id: 'tm-4', clubName: 'FC Thun', name: 'FC Thun', groupId: 'g-b' },
        { id: 'tm-5', clubName: 'SC Nord', name: 'SC Nord', groupId: 'g-b' },
        { id: 'tm-6', clubName: 'FC Ost', name: 'FC Ost', groupId: 'g-b' },
      ],
      groups: [
        { id: 'g-a', name: 'A', teamIds: ['tm-1', 'tm-2', 'tm-3'] },
        { id: 'g-b', name: 'B', teamIds: ['tm-4', 'tm-5', 'tm-6'] },
      ],
      matches: [
        // Round 1 (finished)
        {
          id: 'm-1',
          tournamentId: 't-1',
          stage: 'GROUP',
          groupId: 'g-a',
          fieldNumber: 1,
          kickoffTime: '09:00',
          homeSlot: { type: 'TEAM', teamId: 'tm-1' },
          awaySlot: { type: 'TEAM', teamId: 'tm-2' },
          status: 'FINISHED',
          regularScore: { home: 2, away: 1 },
        },
        {
          id: 'm-2',
          tournamentId: 't-1',
          stage: 'GROUP',
          groupId: 'g-b',
          fieldNumber: 2,
          kickoffTime: '09:00',
          homeSlot: { type: 'TEAM', teamId: 'tm-4' },
          awaySlot: { type: 'TEAM', teamId: 'tm-5' },
          status: 'FINISHED',
          regularScore: { home: 0, away: 0 },
        },
        // Round 2 (current / LIVE)
        {
          id: 'm-3',
          tournamentId: 't-1',
          stage: 'GROUP',
          groupId: 'g-a',
          fieldNumber: 1,
          kickoffTime: '09:15',
          homeSlot: { type: 'TEAM', teamId: 'tm-2' },
          awaySlot: { type: 'TEAM', teamId: 'tm-3' },
          status: 'LIVE',
          regularScore: { home: 3, away: 1 },
        },
        {
          id: 'm-4',
          tournamentId: 't-1',
          stage: 'GROUP',
          groupId: 'g-b',
          fieldNumber: 2,
          kickoffTime: '09:15',
          homeSlot: { type: 'TEAM', teamId: 'tm-5' },
          awaySlot: { type: 'TEAM', teamId: 'tm-6' },
          status: 'LIVE',
          regularScore: { home: 1, away: 2 },
        },
        // Round 3 (upcoming)
        {
          id: 'm-5',
          tournamentId: 't-1',
          stage: 'GROUP',
          groupId: 'g-a',
          fieldNumber: 1,
          kickoffTime: '09:30',
          homeSlot: { type: 'TEAM', teamId: 'tm-3' },
          awaySlot: { type: 'TEAM', teamId: 'tm-1' },
          status: 'SCHEDULED',
        },
        {
          id: 'm-6',
          tournamentId: 't-1',
          stage: 'GROUP',
          groupId: 'g-b',
          fieldNumber: 2,
          kickoffTime: '09:30',
          homeSlot: { type: 'TEAM', teamId: 'tm-6' },
          awaySlot: { type: 'TEAM', teamId: 'tm-4' },
          status: 'SCHEDULED',
        },
      ],
      ...overrides,
    },
    groupStandings: [
      {
        groupId: 'g-a',
        groupName: 'A',
        hasUnresolvedTie: false,
        allMatchesFinished: false,
        rows: [
          {
            rank: 1,
            teamId: 'tm-1',
            teamName: 'FC Belp a',
            clubName: 'FC Belp',
            played: 1,
            won: 1,
            drawn: 0,
            lost: 0,
            goalsFor: 2,
            goalsAgainst: 1,
            goalDifference: 1,
            points: 3,
            isTiedUnresolved: false,
          },
          {
            rank: 2,
            teamId: 'tm-2',
            teamName: 'FC Bern',
            clubName: 'FC Bern',
            played: 1,
            won: 0,
            drawn: 0,
            lost: 1,
            goalsFor: 1,
            goalsAgainst: 2,
            goalDifference: -1,
            points: 0,
            isTiedUnresolved: false,
          },
        ],
      },
      {
        groupId: 'g-b',
        groupName: 'B',
        hasUnresolvedTie: false,
        allMatchesFinished: false,
        rows: [
          {
            rank: 1,
            teamId: 'tm-4',
            teamName: 'FC Thun',
            clubName: 'FC Thun',
            played: 1,
            won: 0,
            drawn: 1,
            lost: 0,
            goalsFor: 0,
            goalsAgainst: 0,
            goalDifference: 0,
            points: 1,
            isTiedUnresolved: false,
          },
        ],
      },
    ],
    finalStandings: [],
  };
}

const sampleRosters: DeskRostersDto = {
  playerListRequired: true,
  items: [
    {
      teamId: 'tm-1',
      teamName: 'FC Belp a',
      players: [
        { id: 'p-1', jerseyNumber: 1, firstName: 'Noah', lastName: 'Keller' },
        { id: 'p-2', jerseyNumber: 9, firstName: 'Mia', lastName: 'Brunner' },
      ],
    },
  ],
};

function renderSpeaker(
  deskData = buildDeskData(),
  rosters: DeskRostersDto | undefined = sampleRosters,
) {
  return render(
    <MemoryRouter>
      <I18nProvider>
        <SpeakerView
          navigation={{
            breadcrumbs: [
              { to: '/desk', label: 'Buchsicup 2026' },
              { label: 'Speaker' },
            ],
            scorekeeperTo: '/desk/t-1/scorekeeper',
          }}
          deskData={deskData}
          rosters={rosters}
        />
      </I18nProvider>
    </MemoryRouter>,
  );
}

describe('SpeakerView', () => {
  it('shows active fields, unified next-games announcement panel, and live table immediately on load', () => {
    renderSpeaker();

    // Sticky round bar shows current round, kickoff, and live count
    expect(screen.getByText('Runde 2 / 3')).toBeTruthy();
    expect(screen.getByText('2 Live')).toBeTruthy();

    // Active fields section shows live scores
    expect(screen.getByText('Aktuell auf dem Feld')).toBeTruthy();
    expect(screen.getByText('3 : 1')).toBeTruthy();
    expect(screen.getByText('1 : 2')).toBeTruthy();

    // Unified next-games announcement panel shows next round & both fields' upcoming games
    expect(screen.getByText('Nächste Spiele · Durchsage')).toBeTruthy();
    expect(screen.getByText('Runde 3 / 3')).toBeTruthy();
    expect(screen.getAllByText('09:30').length).toBeGreaterThanOrEqual(2);

    // Current table is immediately visible by default (Tab 1)
    const standingsTab = screen.getByRole('tab', { name: 'Aktuelle Tabelle' });
    expect(standingsTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('heading', { name: 'Gruppe A' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Gruppe B' })).toBeTruthy();
  });

  it('switches to All Matches via quick-access bar and filters past and upcoming games', () => {
    renderSpeaker();

    const quickScheduleBtn = screen.getByRole('button', { name: 'Spielplan' });
    fireEvent.click(quickScheduleBtn);

    const matchesTab = screen.getByRole('tab', { name: /Alle Spiele/i });
    expect(matchesTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('2 : 1')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Vergangene/i }));
    expect(screen.getByText('2 : 1')).toBeTruthy();
    expect(screen.getByText('0 : 0')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Kommende/i }));
    expect(screen.queryByText('2 : 1')).toBeNull();
    expect(screen.queryByText('0 : 0')).toBeNull();
  });

  it('handles final round with no further upcoming games gracefully', () => {
    renderSpeaker(buildDeskData({ activeRoundIndex: 2 }));

    expect(screen.getByText('Runde 3 / 3')).toBeTruthy();
    expect(screen.getByText('Keine weiteren Spiele geplant.')).toBeTruthy();
  });

  it('opens the privacy-safe roster drawer from team buttons and disables team buttons when playerListRequired is false', () => {
    renderSpeaker();

    const belpButtons = screen.getAllByRole('button', { name: 'FC Belp a' });
    fireEvent.click(belpButtons[0]);

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('#1')).toBeTruthy();
    expect(within(dialog).getByText('Noah Keller')).toBeTruthy();
    expect(within(dialog).getByText(/Geburtsdaten bleiben strikt/i)).toBeTruthy();

    cleanup();

    renderSpeaker(buildDeskData({ playerListRequired: false, showScoresPublicly: false }));
    expect(screen.queryAllByRole('button', { name: 'FC Belp a' })).toHaveLength(0);
    expect(
      screen.getByText(/Resultate sind öffentlich ausgeblendet/i),
    ).toBeTruthy();
  });
});
