import { describe, expect, it } from 'vitest';
import { toPublicTournamentView, toSpeakerRosterView } from '../privacy';
import { createDefaultTournamentRules } from '../regulations';
import type { ResolvedMatch, Team, Tournament } from '../types';

const sampleTeam: Team = {
  id: 'team-1',
  name: 'SC Münchenbuchsee a',
  clubName: 'SC Münchenbuchsee',
  groupId: 'gA',
  players: [
    {
      id: 'p1',
      firstName: 'Lukas',
      lastName: 'Meier',
      dateOfBirth: '2014-05-12',
      jerseyNumber: 10,
    },
    {
      id: 'p2',
      firstName: 'Noemi',
      lastName: 'Keller',
      dateOfBirth: '2014-09-03',
      jerseyNumber: 4,
    },
  ],
};

function makeTournament(overrides: Partial<Tournament> = {}): Tournament {
  return {
    id: 't1',
    eventId: 'e1',
    customName: 'Junioren F Festival',
    sfvCategory: 'JUNIOREN_F',
    strengthLevels: ['OPEN'],
    date: '2027-01-17',
    startTime: '08:30',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '4v4',
    maxSquadSize: 7,
    withReferee: true,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
    showScoresPublicly: false,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'LIVE',
    rules: createDefaultTournamentRules(),
    registrations: [],
    teams: [sampleTeam],
    groups: [],
    matches: [],
    ...overrides,
  };
}

describe('child privacy & visibility projections', () => {
  it('strips all private player lists and hides scores/standings when showScoresPublicly is false', () => {
    const tournament = makeTournament({ showScoresPublicly: false });
    const match: ResolvedMatch = {
      id: 'm1',
      tournamentId: 't1',
      stage: 'GROUP',
      groupId: 'gA',
      fieldNumber: 1,
      kickoffTime: '08:30',
      homeSlot: { type: 'TEAM', teamId: 'team-1' },
      awaySlot: { type: 'TEAM', teamId: 'team-2' },
      status: 'FINISHED',
      regularScore: { home: 3, away: 1 },
      homeTeamId: 'team-1',
      awayTeamId: 'team-2',
      homeDisplayName: 'SC Münchenbuchsee a',
      awayDisplayName: 'FC Zollikofen',
      winnerTeamId: 'team-1',
      loserTeamId: 'team-2',
    };

    const projection = toPublicTournamentView(tournament, [match], [
      {
        groupId: 'gA',
        groupName: 'A',
        rows: [],
        allMatchesFinished: false,
        hasUnresolvedTie: false,
      },
    ]);

    expect('players' in projection.teams[0]).toBe(false);
    expect(projection.standings).toEqual([]);
    expect(projection.matches[0].regularScore).toBeUndefined();
    expect(projection.matches[0].winnerTeamId).toBeUndefined();
  });

  it('allows Speaker roster (without dateOfBirth) whenever playerListRequired is true, and returns empty when false', () => {
    const noList = makeTournament({ playerListRequired: false });
    expect(toSpeakerRosterView(sampleTeam, noList)).toEqual([]);

    const enabled = makeTournament({ playerListRequired: true });
    const roster = toSpeakerRosterView(sampleTeam, enabled);
    expect(roster).toHaveLength(2);
    expect(roster[0].jerseyNumber).toBe(4);
    expect(roster[0].firstName).toBe('Noemi');
    expect('dateOfBirth' in roster[0]).toBe(false);
  });
});
