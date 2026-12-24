import { describe, expect, it } from 'vitest';
import {
  applyForfeitScore,
  calculateFinalRankings,
  calculateGroupStandings,
  canFinishMatch,
  isTournamentCompleted,
  resolveTournamentMatches,
} from '@pitcheetah/shared/domain/standings';
import { RULE_PRESETS } from '@pitcheetah/shared/domain/regulations';
import { createSeedEvents } from '../seed';
import type { Group, Match, Team, Tournament } from '@pitcheetah/shared/domain/types';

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
      makeGroupMatch('m1', 'a', 'b', 1, 1), // draw
      makeGroupMatch('m2', 'a', 'c', 3, 0), // a: 4 pts, GD +3
      makeGroupMatch('m3', 'b', 'c', 2, 0), // b: 4 pts, GD +2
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
    const teams = [makeTeam('a', 'FC Alpha'), makeTeam('b', 'FC Beta'), makeTeam('c', 'FC Gamma')];
    const t4 = [...teams, makeTeam('d', 'FC Delta')];
    const g4: Group = { id: 'gA', name: 'A', teamIds: ['a', 'b', 'c', 'd'] };
    const matches = [
      makeGroupMatch('m1', 'a', 'b', 1, 0), // Alpha beat Beta directly
      makeGroupMatch('m2', 'a', 'c', 1, 0),
      makeGroupMatch('m3', 'a', 'd', 0, 2), // Alpha: 6 pts, GD 0
      makeGroupMatch('m4', 'b', 'c', 4, 0),
      makeGroupMatch('m5', 'b', 'd', 3, 0), // Beta: 6 pts, GD +6
      makeGroupMatch('m6', 'c', 'd', 0, 1), // Delta: 6 pts? Wait: Delta beat a (2-0) and c (1-0) -> 6 pts too.
    ];
    // Make c beat d so only Alpha and Beta have 6 pts:
    matches[5] = makeGroupMatch('m6', 'c', 'd', 2, 0);

    const result = calculateGroupStandings(g4, t4, matches, [
      'POINTS',
      'HEAD_TO_HEAD',
      'GOAL_DIFFERENCE',
    ]);

    expect(result.rows[0].teamId).toBe('a'); // Alpha wins on H2H despite lower GD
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
      rules: RULE_PRESETS.SFV_INDOOR_FUTSAL,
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
    const events = createSeedEvents();
    const neujahr = events.find((e) => e.id === 'neujahr-cup-2027')!;
    const junE = neujahr.tournaments.find((t) => t.id === 'neujahr-e')!;

    const groupStandings = junE.groups.map((g) =>
      calculateGroupStandings(g, junE.teams, junE.matches, junE.tiebreakers),
    );
    const resolved = resolveTournamentMatches(junE, groupStandings);
    expect(isTournamentCompleted(resolved)).toBe(true);

    const finalRankings = calculateFinalRankings(junE, groupStandings, resolved);
    expect(finalRankings).toHaveLength(6);
    expect(finalRankings.map((r) => r.rank)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(new Set(finalRankings.map((r) => r.teamId)).size).toBe(6);
  });
});
