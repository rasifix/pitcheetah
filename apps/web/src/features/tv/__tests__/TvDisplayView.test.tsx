import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { RULE_PRESETS } from '@pitcheetah/shared/domain/regulations';
import type { PublicTournamentSnapshotDto } from '../../../api/types';
import { I18nProvider } from '../../../i18n/I18nContext';
import { TvDisplayView } from '../TvDisplayView';

afterEach(() => {
  cleanup();
});

function buildTvSnapshot(): PublicTournamentSnapshotDto {
  return {
    generatedAt: '2026-12-27T09:15:00.000Z',
    event: {
      id: 'ev-1',
      name: 'Muster-Hallenturnier',
      clubName: 'FC Musterstadt',
      regionalAssociation: 'FVBJ',
      venue: 'Sporthalle Mittelholz',
    },
    tournament: {
      id: 't-1',
      eventId: 'ev-1',
      customName: 'Junioren E · 1. Stärkeklasse',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_1'],
      date: '2026-12-27',
      startTime: '09:00',
      maxTeams: 6,
      confirmedTeamsCount: 6,
      fieldCount: 2,
      playersOnPitch: '5v5',
      maxSquadSize: 10,
      withReferee: true,
      playTimeMinutes: 10,
      pauseMinutes: 2,
      showScoresPublicly: true,
      schedulePublished: true,
      registrationOpen: false,
      registrationStatus: 'LIVE',
    },
    rules: {
      ...RULE_PRESETS.SFV_INDOOR_FUTSAL,
      forfeitScore: { ...RULE_PRESETS.SFV_INDOOR_FUTSAL.forfeitScore },
    },
    teams: [
      { id: 'tm-1', clubName: 'FC Musterstadt', name: 'FC Musterstadt a', groupId: 'g-a' },
      { id: 'tm-2', clubName: 'SC Münchenbuchsee', name: 'SC Münchenbuchsee a', groupId: 'g-a' },
      { id: 'tm-3', clubName: 'FC Seeufer', name: 'FC Seeufer', groupId: 'g-a' },
      { id: 'tm-4', clubName: 'SV Talblick', name: 'SV Talblick', groupId: 'g-b' },
      { id: 'tm-5', clubName: 'FC Sonnenberg', name: 'FC Sonnenberg', groupId: 'g-b' },
      { id: 'tm-6', clubName: 'AS Oberdorf', name: 'AS Oberdorf', groupId: 'g-b' },
    ],
    groups: [
      { id: 'g-a', name: 'A', teamIds: ['tm-1', 'tm-2', 'tm-3'] },
      { id: 'g-b', name: 'B', teamIds: ['tm-4', 'tm-5', 'tm-6'] },
    ],
    matches: [
      // Round 2 (LIVE)
      {
        id: 'm-live-1',
        tournamentId: 't-1',
        stage: 'GROUP',
        groupId: 'g-a',
        fieldNumber: 1,
        kickoffTime: '09:12',
        homeSlot: { type: 'TEAM', teamId: 'tm-1' },
        awaySlot: { type: 'TEAM', teamId: 'tm-2' },
        status: 'LIVE',
        regularScore: { home: 2, away: 1 },
      },
      {
        id: 'm-live-2',
        tournamentId: 't-1',
        stage: 'GROUP',
        groupId: 'g-b',
        fieldNumber: 2,
        kickoffTime: '09:12',
        homeSlot: { type: 'TEAM', teamId: 'tm-4' },
        awaySlot: { type: 'TEAM', teamId: 'tm-5' },
        status: 'LIVE',
        regularScore: { home: 0, away: 0 },
      },
      // Round 3 (Next match per field — MUST be shown)
      {
        id: 'm-next-1',
        tournamentId: 't-1',
        stage: 'GROUP',
        groupId: 'g-a',
        fieldNumber: 1,
        kickoffTime: '09:24',
        homeSlot: { type: 'TEAM', teamId: 'tm-2' },
        awaySlot: { type: 'TEAM', teamId: 'tm-3' },
        status: 'SCHEDULED',
      },
      {
        id: 'm-next-2',
        tournamentId: 't-1',
        stage: 'GROUP',
        groupId: 'g-b',
        fieldNumber: 2,
        kickoffTime: '09:24',
        homeSlot: { type: 'TEAM', teamId: 'tm-5' },
        awaySlot: { type: 'TEAM', teamId: 'tm-6' },
        status: 'SCHEDULED',
      },
      // Round 4 (Further down the schedule — MUST NOT be shown on TV)
      {
        id: 'm-later-1',
        tournamentId: 't-1',
        stage: 'GROUP',
        groupId: 'g-a',
        fieldNumber: 1,
        kickoffTime: '09:36',
        homeSlot: { type: 'TEAM', teamId: 'tm-3' },
        awaySlot: { type: 'TEAM', teamId: 'tm-1' },
        status: 'SCHEDULED',
      },
      {
        id: 'm-later-2',
        tournamentId: 't-1',
        stage: 'GROUP',
        groupId: 'g-b',
        fieldNumber: 2,
        kickoffTime: '09:36',
        homeSlot: { type: 'TEAM', teamId: 'tm-6' },
        awaySlot: { type: 'TEAM', teamId: 'tm-4' },
        status: 'SCHEDULED',
      },
    ],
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
            teamName: 'FC Musterstadt a',
            clubName: 'FC Musterstadt',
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
        ],
      },
    ],
    finalStandings: [],
  };
}

describe('TvDisplayView', () => {
  it('shows only the single next scheduled match per field and omits later rounds', () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <TvDisplayView snapshot={buildTvSnapshot()} exitTo="/tournaments/t-1" />
        </I18nProvider>
      </MemoryRouter>,
    );

    // Live matches shown
    expect(screen.getByText('2 : 1')).toBeTruthy();
    expect(screen.getByText('0 : 0')).toBeTruthy();

    // Next match per field (09:24) shown
    expect(screen.getAllByText('09:24')).toHaveLength(2);
    expect(screen.getByText('FC Seeufer')).toBeTruthy();
    expect(screen.getByText('AS Oberdorf')).toBeTruthy();

    // Later round (09:36) omitted
    expect(screen.queryByText('09:36')).toBeNull();

    // Standings slide accessible with single-line team cell
    fireEvent.click(screen.getByRole('button', { name: 'Rangliste' }));
    expect(screen.getByText('Live-Rangliste')).toBeTruthy();
    expect(screen.getByText('FC Musterstadt a')).toBeTruthy();
  });
});
