import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterEach, describe, expect, it } from 'vitest';
import { createPitcheetahMcpServer } from '../mcpServer.js';
import {
  SnapshotNotFoundError,
  assertSafeSnapshotId,
} from '../snapshots.js';
import type { SnapshotClient } from '../snapshots.js';
import type {
  PublicDirectorySnapshot,
  PublicEventSnapshot,
  PublicTournamentSnapshot,
} from '../types.js';
import { createUrlBuilder } from '../urls.js';

function createFixtureSnapshots(): {
  directory: PublicDirectorySnapshot;
  events: Record<string, PublicEventSnapshot>;
  tournaments: Record<string, PublicTournamentSnapshot>;
} {
  const tourE = {
    id: 'tour-e1',
    eventId: 'ev-winterthur',
    customName: 'Junioren E · 1. & 2. Stärkeklasse',
    sfvCategory: 'JUNIOREN_E' as const,
    strengthLevels: ['LEVEL_1', 'LEVEL_2'] as const,
    date: '2026-11-14',
    startTime: '09:00',
    maxTeams: 4,
    confirmedTeamsCount: 4,
    fieldCount: 2,
    playersOnPitch: '6v6' as const,
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: 120,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    showScoresPublicly: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'LIVE' as const,
  };

  const tourG = {
    id: 'tour-g1',
    eventId: 'ev-winterthur',
    customName: 'Junioren G · offen',
    sfvCategory: 'JUNIOREN_G' as const,
    strengthLevels: ['OPEN'] as const,
    date: '2026-11-15',
    startTime: '10:00',
    maxTeams: 6,
    confirmedTeamsCount: 3,
    fieldCount: 2,
    playersOnPitch: '4v4' as const,
    maxSquadSize: 7,
    withReferee: false,
    entryFeeChf: 80,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    showScoresPublicly: false,
    schedulePublished: false,
    registrationOpen: true,
    registrationStatus: 'OPEN' as const,
  };

  const tourBaden = {
    id: 'tour-d7-baden',
    eventId: 'ev-baden',
    customName: 'Junioren D7 · Promotion',
    sfvCategory: 'JUNIOREN_D7' as const,
    strengthLevels: ['PROMOTION'] as const,
    date: '2026-11-21',
    startTime: '08:30',
    maxTeams: 8,
    confirmedTeamsCount: 6,
    fieldCount: 1,
    playersOnPitch: '7v7' as const,
    maxSquadSize: 11,
    withReferee: true,
    entryFeeChf: 150,
    playTimeMinutes: 12,
    pauseMinutes: 3,
    showScoresPublicly: true,
    schedulePublished: false,
    registrationOpen: true,
    registrationStatus: 'OPEN' as const,
  };

  const directory: PublicDirectorySnapshot = {
    generatedAt: '2026-11-14T09:15:00.000Z',
    items: [
      {
        id: 'ev-winterthur',
        name: 'Hallenturnier Winterthur 2026',
        clubName: 'FC Winterthur',
        regionalAssociation: 'FVRZ',
        venue: 'Sporthalle Neuhegi, Winterthur',
        startDate: '2026-11-14',
        endDate: '2026-11-15',
        tournamentDays: ['2026-11-14', '2026-11-15'],
        registrationOpensAt: '2026-09-01T08:00:00.000Z',
        registrationClosesAt: '2026-11-14T20:00:00.000Z',
        tournaments: [
          { ...tourE, strengthLevels: [...tourE.strengthLevels] },
          { ...tourG, strengthLevels: [...tourG.strengthLevels] },
        ],
      },
      {
        id: 'ev-baden',
        name: 'Aargauer Junioren Cup',
        clubName: 'FC Baden',
        regionalAssociation: 'AFV',
        venue: 'Sportanlage Esp, Baden',
        startDate: '2026-11-21',
        endDate: '2026-11-21',
        tournamentDays: ['2026-11-21'],
        registrationOpensAt: '2026-09-01T08:00:00.000Z',
        registrationClosesAt: '2026-11-10T20:00:00.000Z', // expired before test `now`
        tournaments: [
          { ...tourBaden, strengthLevels: [...tourBaden.strengthLevels] },
        ],
      },
    ],
  };

  const eventWinterthur: PublicEventSnapshot = {
    generatedAt: '2026-11-14T09:15:00.000Z',
    id: 'ev-winterthur',
    name: 'Hallenturnier Winterthur 2026',
    clubName: 'FC Winterthur',
    regionalAssociation: 'FVRZ',
    venue: 'Sporthalle Neuhegi, Winterthur',
    description: 'Traditionelles Junioren-Hallenturnier mit Festwirtschaft.',
    contactEmail: 'turnier@fcwinterthur.example',
    startDate: '2026-11-14',
    endDate: '2026-11-15',
    tournamentDays: ['2026-11-14', '2026-11-15'],
    registrationOpensAt: '2026-09-01T08:00:00.000Z',
    registrationClosesAt: '2026-11-14T20:00:00.000Z',
    regulations: {
      cancellationAddendum: 'Bei kurzfristigen Notfällen bitte Turnierleitung anrufen.',
      entries: [
        {
          id: 'ev-rule-1',
          title: 'Hallenschuhe',
          explanation: 'Nur Hallenschuhe mit nicht abfärbender Sohle erlaubt.',
        },
      ],
    },
    tournaments: [
      {
        ...tourE,
        strengthLevels: [...tourE.strengthLevels],
        rules: {
          forfeitScore: { winner: 3, loser: 0 },
          entries: [
            {
              id: 'r-slide',
              title: 'Grätschen / Sliding Tackles',
              summary: 'Verboten',
              explanation: 'Grätschen am Gegenspieler ist nicht erlaubt.',
            },
          ],
        },
      },
      {
        ...tourG,
        strengthLevels: [...tourG.strengthLevels],
        rules: {
          forfeitScore: { winner: 1, loser: 0 },
          entries: [
            {
              id: 'r-fun',
              title: 'Kinderfussball',
              summary: 'Keine Rangliste',
              explanation: 'Spass und Spielzeit für alle Kinder stehen im Vordergrund.',
            },
          ],
        },
      },
    ],
  };

  const tourESnapshot: PublicTournamentSnapshot = {
    generatedAt: '2026-11-14T09:15:00.000Z',
    event: {
      id: 'ev-winterthur',
      name: 'Hallenturnier Winterthur 2026',
      clubName: 'FC Winterthur',
      regionalAssociation: 'FVRZ',
      venue: 'Sporthalle Neuhegi, Winterthur',
      registrationOpensAt: '2026-09-01T08:00:00.000Z',
      registrationClosesAt: '2026-11-14T20:00:00.000Z',
    },
    tournament: { ...tourE, strengthLevels: [...tourE.strengthLevels] },
    rules: eventWinterthur.tournaments[0].rules,
    teams: [
      { id: 't1', name: 'FC Winterthur rot', clubName: 'FC Winterthur', groupId: 'gA' },
      { id: 't2', name: 'FC Töss', clubName: 'FC Töss', groupId: 'gA' },
      { id: 't3', name: 'SC Veltheim', clubName: 'SC Veltheim', groupId: 'gA' },
      { id: 't4', name: 'FC Phönix Seen', clubName: 'FC Phönix Seen', groupId: 'gA' },
    ],
    groups: [
      { id: 'gA', name: 'A', teamIds: ['t1', 't2', 't3', 't4'] },
    ],
    matches: [
      {
        id: 'm1',
        tournamentId: 'tour-e1',
        stage: 'GROUP',
        groupId: 'gA',
        fieldNumber: 1,
        kickoffTime: '09:00',
        homeSlot: { type: 'TEAM', teamId: 't1' },
        awaySlot: { type: 'TEAM', teamId: 't2' },
        status: 'FINISHED',
        regularScore: { home: 2, away: 1 },
      },
      {
        id: 'm2',
        tournamentId: 'tour-e1',
        stage: 'GROUP',
        groupId: 'gA',
        fieldNumber: 2,
        kickoffTime: '09:12',
        homeSlot: { type: 'TEAM', teamId: 't1' },
        awaySlot: { type: 'TEAM', teamId: 't3' },
        status: 'LIVE',
        regularScore: { home: 1, away: 0 },
      },
      {
        id: 'm3',
        tournamentId: 'tour-e1',
        stage: 'GROUP',
        groupId: 'gA',
        fieldNumber: 1,
        kickoffTime: '09:24',
        homeSlot: { type: 'TEAM', teamId: 't1' },
        awaySlot: { type: 'TEAM', teamId: 't4' },
        status: 'SCHEDULED',
      },
      {
        id: 'm-final',
        tournamentId: 'tour-e1',
        stage: 'FINAL',
        fieldNumber: 1,
        kickoffTime: '10:30',
        homeSlot: { type: 'GROUP_RANK', groupId: 'gA', rank: 1 },
        awaySlot: { type: 'GROUP_RANK', groupId: 'gA', rank: 2 },
        status: 'SCHEDULED',
      },
    ],
    groupStandings: [
      {
        groupId: 'gA',
        groupName: 'A',
        allMatchesFinished: false,
        hasUnresolvedTie: false,
        rows: [
          {
            rank: 1,
            teamId: 't1',
            teamName: 'FC Winterthur rot',
            clubName: 'FC Winterthur',
            played: 2,
            won: 2,
            drawn: 0,
            lost: 0,
            goalsFor: 3,
            goalsAgainst: 1,
            goalDifference: 2,
            points: 6,
            isTiedUnresolved: false,
          },
          {
            rank: 2,
            teamId: 't4',
            teamName: 'FC Phönix Seen',
            clubName: 'FC Phönix Seen',
            played: 0,
            won: 0,
            drawn: 0,
            lost: 0,
            goalsFor: 0,
            goalsAgainst: 0,
            goalDifference: 0,
            points: 0,
            isTiedUnresolved: false,
          },
        ],
      },
    ],
    finalStandings: [],
  };

  const tourGSnapshot: PublicTournamentSnapshot = {
    generatedAt: '2026-11-14T09:15:00.000Z',
    event: tourESnapshot.event,
    tournament: { ...tourG, strengthLevels: [...tourG.strengthLevels] },
    rules: eventWinterthur.tournaments[1].rules,
    teams: [
      { id: 'slot-1', name: 'Team 1', clubName: '', groupId: 'gG' },
      { id: 'slot-2', name: 'Team 2', clubName: '', groupId: 'gG' },
    ],
    groups: [{ id: 'gG', name: 'A', teamIds: ['slot-1', 'slot-2'] }],
    matches: [
      {
        id: 'mg1',
        tournamentId: 'tour-g1',
        stage: 'GROUP',
        groupId: 'gG',
        fieldNumber: 1,
        kickoffTime: '10:00',
        homeSlot: { type: 'TEAM', teamId: 'slot-1' },
        awaySlot: { type: 'TEAM', teamId: 'slot-2' },
        status: 'SCHEDULED',
      },
    ],
  };

  return {
    directory,
    events: { 'ev-winterthur': eventWinterthur },
    tournaments: {
      'tour-e1': tourESnapshot,
      'tour-g1': tourGSnapshot,
    },
  };
}

function createFakeSnapshotClient(
  onFetchTournament?: (tournamentId: string) => void,
): SnapshotClient {
  const fixtures = createFixtureSnapshots();
  return {
    async getDirectory() {
      return fixtures.directory;
    },
    async getEvent(eventId: string) {
      const safe = assertSafeSnapshotId('eventId', eventId);
      const found = fixtures.events[safe];
      if (!found) throw new SnapshotNotFoundError(`event "${safe}"`);
      return found;
    },
    async getTournament(tournamentId: string) {
      const safe = assertSafeSnapshotId('tournamentId', tournamentId);
      onFetchTournament?.(safe);
      const found = fixtures.tournaments[safe];
      if (!found) throw new SnapshotNotFoundError(`tournament "${safe}"`);
      return found;
    },
  };
}

function parseToolPayload(result: { content: Array<{ type: string; text?: string }> }) {
  const first = result.content[0];
  if (!first || first.type !== 'text' || typeof first.text !== 'string') {
    throw new Error('Expected JSON text content in MCP tool result');
  }
  return JSON.parse(first.text) as Record<string, unknown>;
}

describe('Pitcheetah public MCP tools', () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      const fn = cleanups.pop();
      if (fn) await fn();
    }
  });

  async function connectTestClient(
    nowIso = '2026-11-14T09:15:00.000Z',
    onFetchTournament?: (tournamentId: string) => void,
  ) {
    const server = createPitcheetahMcpServer({
      snapshots: createFakeSnapshotClient(onFetchTournament),
      urls: createUrlBuilder('https://pitcheetah.ch'),
      now: () => new Date(nowIso),
    });
    const client = new Client({ name: 'test-client', version: '1.0.0' });
    const [clientTransport, serverTransport] =
      InMemoryTransport.createLinkedPair();
    await Promise.all([
      server.connect(serverTransport),
      client.connect(clientTransport),
    ]);
    cleanups.push(async () => {
      await client.close();
      await server.close();
    });
    return client;
  }

  it('registers all 9 public read-only tools with proper annotations', async () => {
    const client = await connectTestClient();
    const listed = await client.listTools();
    const names = listed.tools.map((t) => t.name).sort();

    expect(names).toEqual([
      'find_team_in_event',
      'find_team_tournaments',
      'get_event',
      'get_regulations',
      'get_sfv_category_eligibility',
      'get_tournament',
      'lookup_swiss_club',
      'plan_event_schedule',
      'search_tournaments',
    ]);

    for (const tool of listed.tools) {
      expect(tool.annotations?.readOnlyHint).toBe(true);
      expect(tool.annotations?.destructiveHint).toBe(false);
      expect(tool.annotations?.idempotentHint).toBe(true);
    }
  });

  it('searches tournaments and re-evaluates expired registration windows live', async () => {
    const client = await connectTestClient('2026-11-14T09:15:00.000Z');

    // Baden's snapshot had registrationStatus='OPEN', but its registrationClosesAt (Nov 10) has passed
    const closedResult = await client.callTool({
      name: 'search_tournaments',
      arguments: { regionalAssociation: 'AFV', registrationStatus: 'CLOSED' },
    });
    const closedPayload = parseToolPayload(closedResult as never);
    expect(closedPayload.totalMatches).toBe(1);
    const badenTour = (closedPayload.tournaments as Array<Record<string, unknown>>)[0];
    expect(badenTour.tournamentId).toBe('tour-d7-baden');
    expect(badenTour.registrationStatus).toBe('CLOSED');

    // FVRZ open tournament with fee <= 100
    const openResult = await client.callTool({
      name: 'search_tournaments',
      arguments: {
        regionalAssociation: 'FVRZ',
        registrationStatus: 'OPEN',
        maxEntryFeeChf: 100,
      },
    });
    const openPayload = parseToolPayload(openResult as never);
    expect(openPayload.totalMatches).toBe(1);
    const gTour = (openPayload.tournaments as Array<Record<string, unknown>>)[0];
    expect(gTour.tournamentId).toBe('tour-g1');
    expect(gTour.openSpots).toBe(3);
    expect((gTour.urls as Record<string, string>).registerUrl).toBe(
      'https://pitcheetah.ch/events/ev-winterthur/register',
    );

    // Multi-level strengthLevels[] and minOpenSpots filter
    const multiLevelRes = await client.callTool({
      name: 'search_tournaments',
      arguments: {
        strengthLevels: ['LEVEL_2', 'LEVEL_3'],
        sfvCategory: 'JUNIOREN_E',
      },
    });
    const multiLevelPayload = parseToolPayload(multiLevelRes as never);
    expect(multiLevelPayload.totalMatches).toBe(1);

    const minSpotsRes = await client.callTool({
      name: 'search_tournaments',
      arguments: { minOpenSpots: 3, registrationStatus: 'OPEN' },
    });
    const minSpotsPayload = parseToolPayload(minSpotsRes as never);
    expect(minSpotsPayload.totalMatches).toBe(1);
  });

  it('simulates and packs a multi-tournament Buchsicup 2028 weekend via plan_event_schedule', async () => {
    const client = await connectTestClient();
    const res = await client.callTool({
      name: 'plan_event_schedule',
      arguments: {
        tournamentDays: ['2028-01-15', '2028-01-16'],
        dayStartTime: '08:30',
        dayEndTime: '19:00',
        tournaments: [
          {
            label: 'Junioren G (1)',
            sfvCategory: 'JUNIOREN_G',
            strengthLevels: ['OPEN'],
            maxTeams: 6,
            groupCount: 1,
            fieldCount: 3,
            playingMode: 'GROUP_ONLY',
            playTimeMinutes: 10,
            pauseMinutes: 2,
            minPlayTimeMinutesTarget: 50,
          },
          {
            label: 'Junioren G (2)',
            sfvCategory: 'JUNIOREN_G',
            strengthLevels: ['OPEN'],
            maxTeams: 6,
            groupCount: 1,
            fieldCount: 3,
            playingMode: 'GROUP_ONLY',
            playTimeMinutes: 10,
            pauseMinutes: 2,
            minPlayTimeMinutesTarget: 50,
          },
          {
            label: 'Junioren F · 1. SK',
            sfvCategory: 'JUNIOREN_F',
            strengthLevels: ['LEVEL_1'],
            maxTeams: 6,
            groupCount: 1,
            fieldCount: 3,
            playingMode: 'GROUP_ONLY',
            playTimeMinutes: 12,
            pauseMinutes: 2,
            minPlayTimeMinutesTarget: 60,
          },
          {
            label: 'Junioren F · 2. SK',
            sfvCategory: 'JUNIOREN_F',
            strengthLevels: ['LEVEL_2'],
            maxTeams: 6,
            groupCount: 1,
            fieldCount: 3,
            playingMode: 'GROUP_ONLY',
            playTimeMinutes: 12,
            pauseMinutes: 2,
            minPlayTimeMinutesTarget: 60,
          },
          {
            label: 'Junioren F · 3. SK',
            sfvCategory: 'JUNIOREN_F',
            strengthLevels: ['LEVEL_3'],
            maxTeams: 6,
            groupCount: 1,
            fieldCount: 3,
            playingMode: 'GROUP_ONLY',
            playTimeMinutes: 12,
            pauseMinutes: 2,
            minPlayTimeMinutesTarget: 60,
          },
          {
            label: 'Junioren E · 1. SK',
            sfvCategory: 'JUNIOREN_E',
            strengthLevels: ['LEVEL_1'],
            maxTeams: 6,
            groupCount: 1,
            fieldCount: 3,
            playingMode: 'GROUP_ONLY',
            playTimeMinutes: 12,
            pauseMinutes: 2,
            minPlayTimeMinutesTarget: 60,
          },
          {
            label: 'Junioren E · 2. SK',
            sfvCategory: 'JUNIOREN_E',
            strengthLevels: ['LEVEL_2'],
            maxTeams: 6,
            groupCount: 1,
            fieldCount: 3,
            playingMode: 'GROUP_ONLY',
            playTimeMinutes: 12,
            pauseMinutes: 2,
            minPlayTimeMinutesTarget: 60,
          },
          {
            label: 'Junioren E · 3. SK',
            sfvCategory: 'JUNIOREN_E',
            strengthLevels: ['LEVEL_3'],
            maxTeams: 6,
            groupCount: 1,
            fieldCount: 3,
            playingMode: 'GROUP_ONLY',
            playTimeMinutes: 12,
            pauseMinutes: 2,
            minPlayTimeMinutesTarget: 60,
          },
        ],
      },
    });
    const payload = parseToolPayload(res as never);
    expect(payload.allTournamentsFit).toBe(true);
    expect(payload.allGuidelinesMet).toBe(true);
    const planned = payload.tournaments as Array<Record<string, unknown>>;
    expect(planned).toHaveLength(8);
    expect(planned[0].minPlayTimeMinutesPerTeam).toBe(50);
    expect(planned[2].minPlayTimeMinutesPerTeam).toBe(60);
    expect(planned.every((t) => t.fitsInOperatingWindow === true)).toBe(true);
  });

  it('returns compact event overview and rejects invalid IDs', async () => {
    const client = await connectTestClient();

    const res = await client.callTool({
      name: 'get_event',
      arguments: { eventId: 'ev-winterthur' },
    });
    const payload = parseToolPayload(res as never);
    expect(payload.name).toBe('Hallenturnier Winterthur 2026');
    expect(payload.contactEmail).toBe('turnier@fcwinterthur.example');
    expect(payload.eventRulesCount).toBe(1);
    expect((payload.tournaments as unknown[]).length).toBe(2);

    const badRes = await client.callTool({
      name: 'get_event',
      arguments: { eventId: '../private' },
    });
    expect(badRes.isError).toBe(true);
    const badPayload = parseToolPayload(badRes as never);
    expect((badPayload.error as Record<string, string>).code).toBe('INVALID_ID');
  });

  it('resolves match teams and respects hidden scores and anonymized teams', async () => {
    const client = await connectTestClient();

    const resE = await client.callTool({
      name: 'get_tournament',
      arguments: { tournamentId: 'tour-e1' },
    });
    const payloadE = parseToolPayload(resE as never);
    expect(payloadE.scoresHiddenPublicly).toBe(false);
    expect(payloadE.teamsAnonymized).toBe(false);

    const matches = payloadE.matches as Array<Record<string, unknown>>;
    expect(matches[0].homeTeam).toBe('FC Winterthur rot');
    expect(matches[0].awayTeam).toBe('FC Töss');
    expect(matches[0].regularScore).toEqual({ home: 2, away: 1 });
    // Unresolved final slot renders readable German placeholder instead of opaque IDs
    expect(matches[3].homeTeam).toBe('1. Gruppe A');
    expect(matches[3].awayTeam).toBe('2. Gruppe A');
    expect((payloadE.groupStandings as unknown[]).length).toBe(1);

    // Non-competitive tournament with hidden scores & anonymized teams
    const resG = await client.callTool({
      name: 'get_tournament',
      arguments: { tournamentId: 'tour-g1' },
    });
    const payloadG = parseToolPayload(resG as never);
    expect(payloadG.scoresHiddenPublicly).toBe(true);
    expect(payloadG.teamsAnonymized).toBe(true);
    expect(payloadG.groupStandings).toBeUndefined();
    expect(payloadG.finalStandings).toBeUndefined();
  });

  it('returns resolved regulations for an event or a single tournament', async () => {
    const client = await connectTestClient();

    const res = await client.callTool({
      name: 'get_regulations',
      arguments: { eventId: 'ev-winterthur', tournamentId: 'tour-e1' },
    });
    const payload = parseToolPayload(res as never);
    expect((payload.cancellationPolicy as Record<string, unknown>).unexcusedNoShowFineChf).toBe(100);
    expect((payload.cancellationPolicy as Record<string, unknown>).addendum).toContain('Turnierleitung');
    expect((payload.eventRules as Array<Record<string, string>>)[0].title).toBe('Hallenschuhe');
    const tours = payload.tournaments as Array<Record<string, unknown>>;
    expect(tours).toHaveLength(1);
    expect(tours[0].forfeitScore).toEqual({ winner: 3, loser: 0 });
  });

  it('finds a team across an event with live standing, live match, and next match', async () => {
    const client = await connectTestClient();

    const res = await client.callTool({
      name: 'find_team_in_event',
      arguments: { eventId: 'ev-winterthur', teamQuery: 'Winterthur' },
    });
    const payload = parseToolPayload(res as never);
    expect(payload.matchesFoundCount).toBe(1);
    expect(payload.anonymizedTournamentsCount).toBe(1);

    const matchEntry = (payload.results as Array<Record<string, unknown>>)[0];
    expect((matchEntry.team as Record<string, string>).name).toBe('FC Winterthur rot');
    expect((matchEntry.groupStanding as Record<string, number>).points).toBe(6);
    expect((matchEntry.liveMatch as Record<string, unknown>).awayTeam).toBe('SC Veltheim');
    expect((matchEntry.nextMatch as Record<string, unknown>).awayTeam).toBe('FC Phönix Seen');
    expect((matchEntry.nextMatch as Record<string, unknown>).fieldNumber).toBe(1);
  });

  it('finds all tournaments for a club in a single call while skipping not-yet-full anonymized tournaments', async () => {
    const fetchedTournamentIds: string[] = [];
    const client = await connectTestClient(
      '2026-11-14T09:15:00.000Z',
      (id) => fetchedTournamentIds.push(id),
    );

    const res = await client.callTool({
      name: 'find_team_tournaments',
      arguments: { teamQuery: 'FC Winterthur' },
    });
    const payload = parseToolPayload(res as never);

    // Only tour-e1 is full (4/4); tour-g1 (3/6) and tour-d7-baden (6/8) are skipped without fetching!
    expect(fetchedTournamentIds).toEqual(['tour-e1']);
    expect(payload.tournamentsChecked).toBe(1);
    expect(payload.anonymizedTournamentsSkipped).toBe(2);
    expect(payload.totalMatches).toBe(1);
    expect(payload.returnedCount).toBe(1);

    const entry = (payload.results as Array<Record<string, unknown>>)[0];
    expect((entry.event as Record<string, string>).id).toBe('ev-winterthur');
    expect((entry.tournament as Record<string, string>).id).toBe('tour-e1');
    expect((entry.team as Record<string, string>).name).toBe('FC Winterthur rot');
    expect(entry.matches).toBeUndefined();
    expect(entry.totalTeamMatches).toBe(3);
    expect((entry.nextMatch as Record<string, unknown>).awayTeam).toBe('FC Phönix Seen');

    // includeMatches=true returns full resolved match list
    const withMatchesRes = await client.callTool({
      name: 'find_team_tournaments',
      arguments: {
        teamQuery: 'FC Winterthur',
        sfvCategory: 'JUNIOREN_E',
        includeMatches: true,
      },
    });
    const withMatchesPayload = parseToolPayload(withMatchesRes as never);
    const fullEntry = (withMatchesPayload.results as Array<Record<string, unknown>>)[0];
    expect((fullEntry.matches as unknown[]).length).toBe(3);
  });

  it('looks up Swiss clubs and computes SFV birth-year eligibility via @pitcheetah/shared', async () => {
    const client = await connectTestClient();

    const clubRes = await client.callTool({
      name: 'lookup_swiss_club',
      arguments: { query: 'FC Winterthur' },
    });
    const clubPayload = parseToolPayload(clubRes as never);
    const clubs = clubPayload.clubs as Array<Record<string, string>>;
    expect(clubs.length).toBeGreaterThan(0);
    expect(clubs.some((c) => c.name === 'FC Winterthur' && c.regionalAssociation === 'FVRZ')).toBe(true);

    // D7 in season 2026/27 -> regular 2014–2015 (+2016)
    const d7Res = await client.callTool({
      name: 'get_sfv_category_eligibility',
      arguments: { date: '2026-11-15', sfvCategory: 'JUNIOREN_D7' },
    });
    const d7Payload = parseToolPayload(d7Res as never);
    expect((d7Payload.season as Record<string, string>).label).toBe('2026/27');
    expect((d7Payload.allowedBirthYears as Record<string, number>).minBirthYear).toBe(2014);
    expect((d7Payload.allowedBirthYears as Record<string, number>).maxBirthYear).toBe(2015);
    expect((d7Payload.allowedBirthYears as Record<string, number>).allowedLowerBirthYear).toBe(2016);

    // Birth year 2016 in season 2026/27 -> regular E/FF11, playing-up D7/D9/FF14
    const byRes = await client.callTool({
      name: 'get_sfv_category_eligibility',
      arguments: { date: '2026-11-15', birthYear: 2016 },
    });
    const byPayload = parseToolPayload(byRes as never);
    const regularCats = (byPayload.regularCategories as Array<{ sfvCategory: string }>).map(
      (c) => c.sfvCategory,
    );
    const playingUpCats = (byPayload.playingUpCategories as Array<{ sfvCategory: string }>).map(
      (c) => c.sfvCategory,
    );
    expect(regularCats).toContain('JUNIOREN_E');
    expect(playingUpCats).toContain('JUNIOREN_D7');
  });
});
