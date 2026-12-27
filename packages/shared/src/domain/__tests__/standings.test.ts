import { describe, expect, it } from 'vitest';
import {
  applyForfeitScore,
  calculateFinalRankings,
  calculateGroupStandings,
  canFinishMatch,
  isTournamentCompleted,
  resolveTournamentMatches,
} from '../standings.js';
import { createDefaultTournamentRules } from '../regulations.js';
import type { Group, Match, Team, Tournament } from '../types.js';

function makeTeam(id: string, name: string, groupId = 'gA'): Team {
  return { id, name, clubName: name, groupId, players: [] };
}

function makeGroupMatch(
  id: string,
  homeId: string,
  awayId: string,
  homeGoals: number,
  awayGoals: number,
  groupId = 'gA',
): Match {
  return {
    id,
    tournamentId: 't1',
    stage: 'GROUP',
    groupId,
    fieldNumber: 1,
    kickoffTime: '09:00',
    homeSlot: { type: 'TEAM', teamId: homeId },
    awaySlot: { type: 'TEAM', teamId: awayId },
    status: 'FINISHED',
    regularScore: { home: homeGoals, away: awayGoals },
  };
}

describe('standings & tiebreakers engine', () => {
  it('computes 3/1/0 points and sorts by configured tiebreaker order', () => {
    const teams = [makeTeam('a', 'FC Alpha'), makeTeam('b', 'FC Beta'), makeTeam('c', 'FC Gamma')];
    const group: Group = { id: 'gA', name: 'A', teamIds: ['a', 'b', 'c'] };
    const matches = [
      makeGroupMatch('m1', 'a', 'b', 1, 1),
      makeGroupMatch('m2', 'a', 'c', 3, 0),
      makeGroupMatch('m3', 'b', 'c', 2, 0),
    ];

    const result = calculateGroupStandings(group, teams, matches, [
      'POINTS',
      'GOAL_DIFFERENCE',
      'GOALS_SCORED',
    ]);

    expect(result.allMatchesFinished).toBe(true);
    expect(result.hasUnresolvedTie).toBe(false);
    expect(result.rows.map((r) => r.teamId)).toEqual(['a', 'b', 'c']);
    expect(result.rows[0].points).toBe(4);
    expect(result.rows[0].goalDifference).toBe(3);
    expect(result.rows[1].goalDifference).toBe(2);
  });

  it('breaks ties using Head-to-Head when configured before Goal Difference', () => {
    const teams = [
      makeTeam('a', 'FC Alpha'),
      makeTeam('b', 'FC Beta'),
      makeTeam('c', 'FC Gamma'),
      makeTeam('d', 'FC Delta'),
    ];
    const g4: Group = { id: 'gA', name: 'A', teamIds: ['a', 'b', 'c', 'd'] };
    const matches = [
      makeGroupMatch('m1', 'a', 'b', 1, 0),
      makeGroupMatch('m2', 'a', 'c', 1, 0),
      makeGroupMatch('m3', 'a', 'd', 0, 2),
      makeGroupMatch('m4', 'b', 'c', 4, 0),
      makeGroupMatch('m5', 'b', 'd', 3, 0),
      makeGroupMatch('m6', 'c', 'd', 2, 0),
    ];

    const result = calculateGroupStandings(g4, teams, matches, [
      'POINTS',
      'HEAD_TO_HEAD',
      'GOAL_DIFFERENCE',
    ]);

    expect(result.rows[0].teamId).toBe('a');
    expect(result.rows[1].teamId).toBe('b');
  });

  it('flags unbreakable group ties and respects Organizer manual rank override (UC-19)', () => {
    const teams = [makeTeam('a', 'FC Alpha'), makeTeam('b', 'FC Beta')];
    const group: Group = { id: 'gA', name: 'A', teamIds: ['a', 'b'] };
    const matches = [makeGroupMatch('m1', 'a', 'b', 1, 1)];

    const unresolved = calculateGroupStandings(group, teams, matches, [
      'POINTS',
      'GOAL_DIFFERENCE',
      'GOALS_SCORED',
      'HEAD_TO_HEAD',
    ]);
    expect(unresolved.hasUnresolvedTie).toBe(true);
    expect(unresolved.rows.every((r) => r.isTiedUnresolved)).toBe(true);

    const resolvedGroup: Group = { ...group, manualRankOrder: ['b', 'a'] };
    const resolved = calculateGroupStandings(resolvedGroup, teams, matches, [
      'POINTS',
      'GOAL_DIFFERENCE',
      'GOALS_SCORED',
      'HEAD_TO_HEAD',
    ]);
    expect(resolved.hasUnresolvedTie).toBe(false);
    expect(resolved.rows.map((r) => r.teamId)).toEqual(['b', 'a']);
  });

  it('requires decisive penalty shootout on drawn knockout matches (UC-18) and advances winner', () => {
    const drawKnockout: Match = {
      id: 'sf1',
      tournamentId: 't1',
      stage: 'SEMIFINAL',
      fieldNumber: 1,
      kickoffTime: '11:00',
      homeSlot: { type: 'TEAM', teamId: 'a' },
      awaySlot: { type: 'TEAM', teamId: 'b' },
      status: 'LIVE',
      regularScore: { home: 1, away: 1 },
    };

    expect(canFinishMatch(drawKnockout)).toBe(false);
    expect(canFinishMatch({ ...drawKnockout, penaltyScore: { home: 3, away: 3 } })).toBe(false);
    expect(canFinishMatch({ ...drawKnockout, penaltyScore: { home: 4, away: 3 } })).toBe(true);

    const tournament: Tournament = {
      id: 't1',
      eventId: 'e1',
      customName: 'D7 2. Stärkeklasse',
      sfvCategory: 'JUNIOREN_D7',
      strengthLevels: ['LEVEL_2'],
      date: '2027-01-30',
      startTime: '09:00',
      maxTeams: 4,
      confirmedTeamsCount: 4,
      groupCount: 2,
      fieldCount: 1,
      playersOnPitch: '5v5',
      maxSquadSize: 9,
      withReferee: true,
      playingMode: 'GROUP_AND_KNOCKOUT',
      includeLowerPlacementGames: false,
      playTimeMinutes: 10,
      pauseMinutes: 2,
      tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
      showScoresPublicly: true,
      playerListRequired: true,
      schedulePublished: true,
      registrationOpen: false,
      registrationStatus: 'LIVE',
      rules: createDefaultTournamentRules(),
      registrations: [],
      teams: [makeTeam('a', 'FC Alpha'), makeTeam('b', 'FC Beta')],
      groups: [],
      matches: [
        {
          ...drawKnockout,
          status: 'FINISHED',
          penaltyScore: { home: 3, away: 4 },
        },
        {
          id: 'final',
          tournamentId: 't1',
          stage: 'FINAL',
          fieldNumber: 1,
          kickoffTime: '11:24',
          homeSlot: { type: 'MATCH_WINNER', matchId: 'sf1' },
          awaySlot: { type: 'TEAM', teamId: 'a' },
          status: 'SCHEDULED',
        },
      ],
    };

    const resolved = resolveTournamentMatches(tournament, []);
    expect(resolved[0].winnerTeamId).toBe('b');
    expect(resolved[1].homeTeamId).toBe('b');
    expect(resolved[1].homeDisplayName).toBe('FC Beta');
  });

  it('applies Reglement default forfeit score on team no-show (UC-20)', () => {
    const match = makeGroupMatch('m1', 'a', 'b', 0, 0);
    const forfeited = applyForfeitScore(
      { ...match, status: 'SCHEDULED', regularScore: undefined },
      'HOME',
      { winner: 3, loser: 0 },
    );
    expect(forfeited.status).toBe('FORFEITED');
    expect(forfeited.regularScore).toEqual({ home: 0, away: 3 });
  });

  it('computes complete 1..6 Final Standings (Schlussrangliste) after placement & final matches', () => {
    const teams = [
      makeTeam('a1', 'FC Alpha', 'gA'),
      makeTeam('a2', 'FC Beta', 'gA'),
      makeTeam('a3', 'FC Gamma', 'gA'),
      makeTeam('b1', 'SC Delta', 'gB'),
      makeTeam('b2', 'SC Epsilon', 'gB'),
      makeTeam('b3', 'SC Zeta', 'gB'),
    ];
    const groups: Group[] = [
      { id: 'gA', name: 'A', teamIds: ['a1', 'a2', 'a3'] },
      { id: 'gB', name: 'B', teamIds: ['b1', 'b2', 'b3'] },
    ];
    const matches: Match[] = [
      makeGroupMatch('ga1', 'a1', 'a2', 2, 0, 'gA'),
      makeGroupMatch('ga2', 'a1', 'a3', 3, 0, 'gA'),
      makeGroupMatch('ga3', 'a2', 'a3', 2, 1, 'gA'),
      makeGroupMatch('gb1', 'b1', 'b2', 2, 0, 'gB'),
      makeGroupMatch('gb2', 'b1', 'b3', 3, 0, 'gB'),
      makeGroupMatch('gb3', 'b2', 'b3', 2, 1, 'gB'),
      {
        id: 'p56',
        tournamentId: 't1',
        stage: 'PLACEMENT',
        placementLabel: 'Spiel um Platz 5',
        fieldNumber: 1,
        kickoffTime: '11:00',
        homeSlot: { type: 'GROUP_RANK', groupId: 'gA', rank: 3 },
        awaySlot: { type: 'GROUP_RANK', groupId: 'gB', rank: 3 },
        status: 'FINISHED',
        regularScore: { home: 2, away: 1 },
      },
      {
        id: 'p34',
        tournamentId: 't1',
        stage: 'THIRD_PLACE',
        placementLabel: 'Spiel um Platz 3',
        fieldNumber: 2,
        kickoffTime: '11:00',
        homeSlot: { type: 'GROUP_RANK', groupId: 'gA', rank: 2 },
        awaySlot: { type: 'GROUP_RANK', groupId: 'gB', rank: 2 },
        status: 'FINISHED',
        regularScore: { home: 1, away: 2 },
      },
      {
        id: 'final',
        tournamentId: 't1',
        stage: 'FINAL',
        placementLabel: 'Final',
        fieldNumber: 1,
        kickoffTime: '11:15',
        homeSlot: { type: 'GROUP_RANK', groupId: 'gA', rank: 1 },
        awaySlot: { type: 'GROUP_RANK', groupId: 'gB', rank: 1 },
        status: 'FINISHED',
        regularScore: { home: 3, away: 2 },
      },
    ];

    const tournament: Tournament = {
      id: 't1',
      eventId: 'e1',
      customName: 'Junioren E',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_1'],
      date: '2027-01-10',
      startTime: '09:00',
      maxTeams: 6,
      confirmedTeamsCount: 6,
      groupCount: 2,
      fieldCount: 2,
      playersOnPitch: '5v5',
      maxSquadSize: 9,
      withReferee: true,
      playingMode: 'GROUP_AND_PLACEMENT',
      includeLowerPlacementGames: true,
      playTimeMinutes: 10,
      pauseMinutes: 2,
      tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
      showScoresPublicly: true,
      playerListRequired: true,
      schedulePublished: true,
      registrationOpen: false,
      registrationStatus: 'FINISHED',
      rules: createDefaultTournamentRules(),
      registrations: [],
      teams,
      groups,
      matches,
    };

    const groupStandings = tournament.groups.map((g) =>
      calculateGroupStandings(g, tournament.teams, tournament.matches, tournament.tiebreakers),
    );
    const resolved = resolveTournamentMatches(tournament, groupStandings);
    expect(isTournamentCompleted(resolved)).toBe(true);

    const finalRankings = calculateFinalRankings(tournament, groupStandings, resolved);
    expect(finalRankings).toHaveLength(6);
    expect(finalRankings.map((r) => r.rank)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(finalRankings.map((r) => r.teamId)).toEqual(['a1', 'b1', 'b2', 'a2', 'a3', 'b3']);
  });

  it('updates live group standings immediately from LIVE match scores without prematurely unlocking knockout seeding or unresolved ties', () => {
    const teams = [makeTeam('a', 'FC Alpha'), makeTeam('b', 'FC Beta')];
    const group: Group = { id: 'gA', name: 'A', teamIds: ['a', 'b'] };

    // Live draw: both teams immediately receive 1 point & 1 played,
    // but allMatchesFinished & hasUnresolvedTie remain false while LIVE
    const liveDraw: Match = {
      ...makeGroupMatch('m1', 'a', 'b', 1, 1),
      status: 'LIVE',
    };
    const drawStandings = calculateGroupStandings(group, teams, [liveDraw], [
      'POINTS',
      'GOAL_DIFFERENCE',
      'GOALS_SCORED',
    ]);
    expect(drawStandings.allMatchesFinished).toBe(false);
    expect(drawStandings.hasUnresolvedTie).toBe(false);
    expect(drawStandings.rows.every((r) => r.played === 1 && r.points === 1)).toBe(true);

    // Live goal for away team immediately flips rank 1 to FC Beta
    const liveAwayLead: Match = {
      ...liveDraw,
      regularScore: { home: 1, away: 2 },
    };
    const leadStandings = calculateGroupStandings(group, teams, [liveAwayLead], [
      'POINTS',
      'GOAL_DIFFERENCE',
      'GOALS_SCORED',
    ]);
    expect(leadStandings.allMatchesFinished).toBe(false);
    expect(leadStandings.rows.map((r) => r.teamId)).toEqual(['b', 'a']);
    expect(leadStandings.rows[0].points).toBe(3);
    expect(leadStandings.rows[0].goalDifference).toBe(1);
    expect(leadStandings.rows[1].points).toBe(0);

    // Knockout slot referencing 1st in Group A must remain unresolved while group match is still LIVE
    const tournament: Tournament = {
      id: 't1',
      eventId: 'e1',
      customName: 'Junioren E',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_1'],
      date: '2027-01-10',
      startTime: '09:00',
      maxTeams: 2,
      confirmedTeamsCount: 2,
      groupCount: 1,
      fieldCount: 1,
      playersOnPitch: '5v5',
      maxSquadSize: 9,
      withReferee: true,
      playingMode: 'GROUP_AND_PLACEMENT',
      includeLowerPlacementGames: false,
      playTimeMinutes: 10,
      pauseMinutes: 2,
      tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
      showScoresPublicly: true,
      playerListRequired: false,
      schedulePublished: true,
      registrationOpen: false,
      registrationStatus: 'LIVE',
      rules: createDefaultTournamentRules(),
      registrations: [],
      teams,
      groups: [group],
      matches: [
        liveAwayLead,
        {
          id: 'final',
          tournamentId: 't1',
          stage: 'FINAL',
          fieldNumber: 1,
          kickoffTime: '09:20',
          homeSlot: { type: 'GROUP_RANK', groupId: 'gA', rank: 1 },
          awaySlot: { type: 'GROUP_RANK', groupId: 'gA', rank: 2 },
          status: 'SCHEDULED',
        },
      ],
    };

    const resolved = resolveTournamentMatches(tournament, [leadStandings]);
    expect(resolved[1].homeTeamId).toBeUndefined();
    expect(calculateFinalRankings(tournament, [leadStandings], resolved)).toEqual([]);
  });
});
