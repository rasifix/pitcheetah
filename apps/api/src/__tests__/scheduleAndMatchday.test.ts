import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { generateKeyPair, SignJWT } from 'jose';
import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
} from '@pitcheetah/shared';
import { buildApp } from '../app.js';
import { loadConfig } from '../config.js';
import { InMemoryDatabase } from '../db/memory.js';
import type { EventDoc, TournamentDoc } from '../db/types.js';
import {
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
  SESSION_COOKIE_NAME,
} from '../lib/security.js';
import { verifyGoogleOidcJwt } from '../routes/internal.js';
import { MemoryEmailService } from '../services/email.js';
import {
  PitcheetahSnapshotPublisher,
  GcsSnapshotStore,
  MemorySnapshotStore,
  SNAPSHOT_CACHE_CONTROL,
} from '../services/snapshots.js';

const CSRF = { [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE };
const JOB_SECRET = 'test-internal-job-secret-12345678';

function extractSessionCookie(
  setCookieHeader: string | string[] | undefined,
): string {
  const raw = Array.isArray(setCookieHeader)
    ? setCookieHeader.find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`))
    : setCookieHeader;
  if (!raw) throw new Error('Missing __session cookie');
  return raw.split(';')[0];
}

async function createVerifiedOrganizer(
  app: FastifyInstance,
  emailService: MemoryEmailService,
  db: InMemoryDatabase,
  email: string,
) {
  const signup = await app.inject({
    method: 'POST',
    url: '/api/users',
    headers: CSRF,
    payload: {
      firstName: 'Reto',
      lastName: 'Lead',
      email,
      password: 'hallenturnier am wochenende',
    },
  });
  const cookie = extractSessionCookie(signup.headers['set-cookie']);
  const token = emailService.sent.at(-1)?.meta?.token;
  await app.inject({
    method: 'POST',
    url: '/api/email-verifications',
    headers: CSRF,
    payload: { token },
  });
  const userId = signup.json().user.id as string;
  await db.users.update(userId, { canCreateEvents: true });
  return { userId, cookie };
}

describe('Schedule, Matchday Desk, Public Snapshots & Retention Purge API', () => {
  let app: FastifyInstance;
  let db: InMemoryDatabase;
  let emailService: MemoryEmailService;
  let snapshotStore: MemorySnapshotStore;

  beforeEach(async () => {
    db = new InMemoryDatabase();
    emailService = new MemoryEmailService(false);
    snapshotStore = new MemorySnapshotStore();
    const config = loadConfig({
      NODE_ENV: 'test',
      DB_DRIVER: 'memory',
      SNAPSHOT_STORAGE: 'memory',
      INTERNAL_JOB_SECRET: JOB_SECRET,
      APP_BASE_URL: 'https://pitcheetah.ch',
    });
    app = await buildApp({
      config,
      db,
      emailService,
      snapshotStore,
      serveLocalSnapshots: true,
      logger: false,
    });
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns a not-found response when a public snapshot does not exist', async () => {
    const missing = await app.inject({
      method: 'GET',
      url: '/snapshots/events/missing-event.json',
    });
    expect(missing.statusCode).toBe(404);
    expect(missing.json().error.code).toBe('NOT_FOUND');
  });

  it('runs end-to-end schedule generation, Drag & Drop groups, Shared Desk round-locked scoring, Speaker zero-DOB rosters, privacy-stripped snapshots, and Organizer overrides', async () => {
    const org = await createVerifiedOrganizer(
      app,
      emailService,
      db,
      'ok@scmuenchenbuchsee.ch',
    );

    // 1. Create & publish Event + 4-team Tournament (1 group + direct placement = Final & 3rd place)
    const evRes = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        name: '29. Buchsicup 2027',
        clubName: 'SC Münchenbuchsee',
        regionalAssociation: 'FVBJ',
        venue: 'Bodenackerhalle',
        description: 'Futsal in der Bodenackerhalle.',
        contactEmail: 'ok@scmuenchenbuchsee.ch',
        tournamentDays: ['2027-01-16'],
        defaultEntryFeeChf: 120,
      },
    });
    const eventId = evRes.json().id as string;

    const tourRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/tournaments`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        customName: 'Junioren E Vormittag',
        sfvCategory: 'JUNIOREN_E',
        strengthLevels: ['LEVEL_1'],
        date: '2027-01-16',
        startTime: '08:00',
        maxTeams: 4,
        groupCount: 1,
        fieldCount: 2,
        playersOnPitch: '5v5',
        maxSquadSize: 8,
        withReferee: true,
        entryFeeChf: 120,
        playingMode: 'GROUP_AND_PLACEMENT',
        includeLowerPlacementGames: true,
        playTimeMinutes: 10,
        pauseMinutes: 2,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
        showScoresPublicly: true,
        playerListRequired: true,
        rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
      },
    });
    const tourId = tourRes.json().id as string;

    // Add 4 confirmed teams + private player with DOB on team 1
    const regIds: string[] = [];
    for (const club of ['SC Münchenbuchsee', 'FC Belp', 'FC Bern', 'FC Zollikofen']) {
      const addRes = await app.inject({
        method: 'POST',
        url: `/api/organizer/tournaments/${tourId}/registrations`,
        headers: { ...CSRF, cookie: org.cookie },
        payload: { clubName: club, status: 'CONFIRMED' },
      });
      regIds.push(addRes.json().id);
    }

    await app.inject({
      method: 'PUT',
      url: `/api/organizer/registrations/${regIds[0]}/players`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        items: [
          {
            id: 'p1',
            firstName: 'Lukas',
            lastName: 'Meier',
            dateOfBirth: '2016-04-12',
            jerseyNumber: 7,
          },
        ],
      },
    });

    // 2. Generate schedule, reorder group via DnD PUT /groups, and publish schedule
    const genRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/tournaments/${tourId}/schedule`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    expect(genRes.statusCode).toBe(200);
    expect(genRes.json().groups).toHaveLength(1);
    expect(genRes.json().matches.length).toBeGreaterThanOrEqual(8); // 6 group + 2 placement

    const publishEventRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/publication`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        registrationOpensAt: '2026-10-01T08:00:00Z',
        registrationClosesAt: '2027-10-01T08:00:00Z',
      },
    });
    expect(publishEventRes.statusCode).toBe(200);

    const groupA = genRes.json().groups[0];
    const reorderRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/tournaments/${tourId}/groups`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        items: [
          {
            id: groupA.id,
            name: groupA.name,
            teamIds: [...groupA.teamIds].reverse(),
          },
        ],
      },
    });
    expect(reorderRes.statusCode).toBe(200);

    const storedTournament = await db.tournaments.findById(tourId);
    expect(storedTournament).toBeTruthy();
    const storedEvent = await db.events.findById(eventId);
    expect(storedEvent).toBeTruthy();
    await db.events.update(eventId, {
      regulations: {
        ...storedEvent!.regulations,
        privateOrganizerNote: 'REGULATIONS_PRIVATE_TEST_MARKER',
      } as EventDoc['regulations'],
    });
    const taintedGroups = storedTournament!.groups.map((group) => ({
      ...group,
      privateOrganizerNote: 'GROUP_PRIVATE_TEST_MARKER',
    }));
    const taintedMatches = storedTournament!.matches.map((match) => ({
      ...match,
      privateOrganizerNote: 'MATCH_PRIVATE_TEST_MARKER',
      homeSlot: { ...match.homeSlot, privateTeamId: 'SLOT_PRIVATE_TEST_MARKER' },
      awaySlot: { ...match.awaySlot, privateTeamId: 'SLOT_PRIVATE_TEST_MARKER' },
    }));
    const taintedRules = {
      ...storedTournament!.rules,
      privatePolicyNote: 'RULES_PRIVATE_TEST_MARKER',
      forfeitScore: {
        ...storedTournament!.rules.forfeitScore,
        privateScoreNote: 'FORFEIT_PRIVATE_TEST_MARKER',
      },
    };
    await db.tournaments.update(tourId, {
      groups: taintedGroups as TournamentDoc['groups'],
      matches: taintedMatches as TournamentDoc['matches'],
      rules: taintedRules as TournamentDoc['rules'],
    });

    // Before schedule publication: organizer cannot edit results, forfeit a match, or mark NO_SHOW
    const unpublishedMatchId = storedTournament!.matches[0].id;
    const prePubScore = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}/matches/${unpublishedMatchId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'FINISHED', regularScore: { home: 2, away: 0 } },
    });
    expect(prePubScore.statusCode).toBe(409);
    expect(prePubScore.json().error.code).toBe('INVALID_STATE_TRANSITION');

    const prePubForfeit = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}/matches/${unpublishedMatchId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { forfeitedSide: 'HOME' },
    });
    expect(prePubForfeit.statusCode).toBe(409);
    expect(prePubForfeit.json().error.code).toBe('INVALID_STATE_TRANSITION');

    const prePubRegs = await db.registrations.listByTournamentId(tourId);
    const prePubNoShow = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${prePubRegs[0]._id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'NO_SHOW' },
    });
    expect(prePubNoShow.statusCode).toBe(409);
    expect(prePubNoShow.json().error.code).toBe('INVALID_STATE_TRANSITION');

    const pubSchedRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/tournaments/${tourId}/schedule/publication`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    expect(pubSchedRes.statusCode).toBe(200);
    expect(pubSchedRes.json().schedulePublished).toBe(true);

    // 3. Verify static public snapshots were immediately written & support ETag / 304
    const dirSnap = await app.inject({
      method: 'GET',
      url: '/snapshots/directory.json',
    });
    expect(dirSnap.statusCode).toBe(200);
    expect(dirSnap.headers['cache-control']).toBe(SNAPSHOT_CACHE_CONTROL);
    expect(dirSnap.headers.etag).toBeTruthy();
    expect(dirSnap.json().items).toHaveLength(1);
    // Directory snapshot NEVER exposes organizer email or player data
    expect(dirSnap.body).not.toContain('ok@scmuenchenbuchsee.ch');
    expect(dirSnap.body).not.toContain('2016-04-12');
    expect(dirSnap.body).not.toContain('Lukas');

    const dir304 = await app.inject({
      method: 'GET',
      url: '/snapshots/directory.json',
      headers: { 'if-none-match': String(dirSnap.headers.etag) },
    });
    expect(dir304.statusCode).toBe(304);

    const eventSnap = await app.inject({
      method: 'GET',
      url: `/snapshots/events/${eventId}.json`,
    });
    expect(eventSnap.statusCode).toBe(200);
    expect(eventSnap.headers['cache-control']).toBe(SNAPSHOT_CACHE_CONTROL);
    expect(eventSnap.headers.etag).toBeTruthy();
    expect(eventSnap.body).not.toContain('REGULATIONS_PRIVATE_TEST_MARKER');
    expect(eventSnap.body).not.toContain('RULES_PRIVATE_TEST_MARKER');
    expect(eventSnap.body).not.toContain('FORFEIT_PRIVATE_TEST_MARKER');
    const regulationKeys = new Set(['cancellationAddendum', 'entries']);
    expect(
      Object.keys(eventSnap.json().regulations).every((key) =>
        regulationKeys.has(key),
      ),
    ).toBe(true);
    expect(eventSnap.json().regulations.entries.length).toBeGreaterThan(0);
    for (const entry of eventSnap.json().regulations.entries) {
      expect(
        Object.keys(entry).every((k) =>
          ['id', 'title', 'summary', 'explanation'].includes(k),
        ),
      ).toBe(true);
    }
    const ruleKeys = new Set(['externalReference', 'forfeitScore', 'entries']);
    const pubTourRules = eventSnap.json().tournaments[0].rules;
    expect(
      Object.keys(pubTourRules).every((key) => ruleKeys.has(key)),
    ).toBe(true);
    expect(pubTourRules.forfeitScore).toEqual({ winner: 1, loser: 0 });
    expect(
      pubTourRules.entries.some((e: { id: string }) => e.id === 'tpl_goal_scoring_zone'),
    ).toBe(true);
    expect(
      pubTourRules.entries.find((e: { id: string }) => e.id === 'tpl_ceiling_hit')?.summary,
    ).toBe('Einkick auf der Seitenlinie (Futsal)');
    for (const entry of pubTourRules.entries) {
      expect(
        Object.keys(entry).every((k) =>
          ['id', 'title', 'summary', 'explanation'].includes(k),
        ),
      ).toBe(true);
    }
    const event304 = await app.inject({
      method: 'GET',
      url: `/snapshots/events/${eventId}.json`,
      headers: { 'if-none-match': String(eventSnap.headers.etag) },
    });
    expect(event304.statusCode).toBe(304);

    const tourSnap = await app.inject({
      method: 'GET',
      url: `/snapshots/tournaments/${tourId}.json`,
    });
    expect(tourSnap.statusCode).toBe(200);
    expect(tourSnap.headers['cache-control']).toBe(SNAPSHOT_CACHE_CONTROL);
    expect(tourSnap.headers.etag).toBeTruthy();
    // Standings stay omitted until the first match starts (status !== 'SCHEDULED')
    expect(tourSnap.json().groupStandings).toBeUndefined();
    expect(tourSnap.json().finalStandings).toBeUndefined();
    expect(tourSnap.json().tournament.groupCount).toBe(1);
    expect(tourSnap.json().tournament.playingMode).toBe('GROUP_AND_PLACEMENT');
    expect(tourSnap.json().tournament.minMatchesPerTeam).toBe(4);
    expect(tourSnap.json().tournament.minPlayTimeMinutes).toBe(40);
    expect(tourSnap.body).not.toContain('2016-04-12');
    expect(tourSnap.body).not.toContain('Lukas');
    expect(tourSnap.body).not.toContain('GROUP_PRIVATE_TEST_MARKER');
    expect(tourSnap.body).not.toContain('MATCH_PRIVATE_TEST_MARKER');
    expect(tourSnap.body).not.toContain('SLOT_PRIVATE_TEST_MARKER');
    const tour304 = await app.inject({
      method: 'GET',
      url: `/snapshots/tournaments/${tourId}.json`,
      headers: { 'if-none-match': String(tourSnap.headers.etag) },
    });
    expect(tour304.statusCode).toBe(304);
    expect(Object.keys(tourSnap.json().groups[0]).sort()).toEqual(['id', 'name', 'teamIds']);
    const publicMatchKeys = new Set([
      'id', 'tournamentId', 'stage', 'stageLabelKey', 'placementRank', 'groupId',
      'fieldNumber', 'kickoffTime', 'homeSlot', 'awaySlot', 'status',
      'regularScore', 'penaltyScore', 'forfeitedSide',
    ]);
    const publicSlotKeys = new Set(['type', 'teamId', 'groupId', 'rank', 'order', 'matchId']);
    for (const match of tourSnap.json().matches as Array<Record<string, unknown>>) {
      expect(Object.keys(match).every((key) => publicMatchKeys.has(key))).toBe(true);
      expect(Object.keys(match.homeSlot as object).every((key) => publicSlotKeys.has(key))).toBe(true);
      expect(Object.keys(match.awaySlot as object).every((key) => publicSlotKeys.has(key))).toBe(true);
    }

    const tournamentSnapshotKey = `tournaments/${tourId}.json`;
    const storedSnapshot = JSON.parse(snapshotStore.objects.get(tournamentSnapshotKey)!) as Record<string, unknown>;
    storedSnapshot.generatedAt = '2000-01-01T00:00:00.000Z';
    await snapshotStore.putJson(tournamentSnapshotKey, JSON.stringify(storedSnapshot));
    const manualWaitlist = await app.inject({
      method: 'POST',
      url: `/api/organizer/tournaments/${tourId}/registrations`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { clubName: 'FC Später', status: 'CONFIRMED' },
    });
    expect(manualWaitlist.statusCode).toBe(201);
    const refreshedSnapshot = JSON.parse(snapshotStore.objects.get(tournamentSnapshotKey)!) as { generatedAt: string };
    expect(refreshedSnapshot.generatedAt).not.toBe('2000-01-01T00:00:00.000Z');
    const changedSnapshot = await app.inject({
      method: 'GET',
      url: `/snapshots/tournaments/${tourId}.json`,
      headers: { 'if-none-match': String(tourSnap.headers.etag) },
    });
    expect(changedSnapshot.statusCode).toBe(200);
    expect(changedSnapshot.headers.etag).not.toBe(tourSnap.headers.etag);

    // Regression (B-6): Marking a scheduled team NO_SHOW forfeits its matches while
    // keeping its real team/club name in schedule & public snapshot (never re-anonymizing)
    const beforeNoShowRegs = await db.registrations.listByTournamentId(tourId);
    const noShowTarget = beforeNoShowRegs.find((r) => r.clubName === 'FC Bern')!;
    const noShowRes = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${noShowTarget._id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'NO_SHOW' },
    });
    expect(noShowRes.statusCode).toBe(200);
    expect(noShowRes.json().status).toBe('NO_SHOW');

    const afterNoShowSnap = await app.inject({
      method: 'GET',
      url: `/snapshots/tournaments/${tourId}.json`,
    });
    expect(afterNoShowSnap.statusCode).toBe(200);
    const snapTeams = afterNoShowSnap.json().teams as Array<{
      id: string;
      name: string;
      clubName: string;
    }>;
    expect(snapTeams.map((t) => t.name)).toContain('FC Bern');
    expect(snapTeams.every((t) => !/^Team \d+$/.test(t.name))).toBe(true);
    const forfeitedMatches = (
      afterNoShowSnap.json().matches as Array<{ status: string }>
    ).filter((m) => m.status === 'FORFEITED');
    expect(forfeitedMatches.length).toBeGreaterThan(0);

    // Restore FC Bern back to CONFIRMED & reset matches to SCHEDULED for subsequent round-lock test
    await db.registrations.update(noShowTarget._id, { status: 'CONFIRMED' });
    const restoredTour = (await db.tournaments.findById(tourId))!;
    await db.tournaments.update(tourId, {
      matches: restoredTour.matches.map((m) => ({
        ...m,
        status: 'SCHEDULED' as const,
        regularScore: undefined,
        forfeitedSide: undefined,
      })),
    });

    // 4. Shared Desk Login & password rotation invalidation
    const rotate1 = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/desk-credentials`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    const { eventCode, password } = rotate1.json();

    const deskLogin = await app.inject({
      method: 'POST',
      url: '/api/desk-sessions',
      headers: CSRF,
      payload: { eventCode, password },
    });
    expect(deskLogin.statusCode).toBe(201);
    const deskCookie = extractSessionCookie(deskLogin.headers['set-cookie']);

    // Speaker rosters: contains jerseyNumber + firstName + lastName, NEVER dateOfBirth!
    const rostersRes = await app.inject({
      method: 'GET',
      url: `/api/desk/tournaments/${tourId}/rosters`,
      headers: { cookie: deskCookie },
    });
    expect(rostersRes.statusCode).toBe(200);
    expect(rostersRes.json().playerListRequired).toBe(true);
    expect(rostersRes.body).toContain('Lukas');
    expect(rostersRes.body).not.toContain('2016-04-12');
    expect(rostersRes.body).not.toContain('dateOfBirth');

    // 5. Round-locked Scorekeeper flow
    const deskTour0 = await app.inject({
      method: 'GET',
      url: `/api/desk/tournaments/${tourId}`,
      headers: { cookie: deskCookie },
    });
    // Regression (B-5): Speaker roster teamId must match the scheduled slot team.id used in matches & SpeakerPage
    const deskTeams = deskTour0.json().tournament.teams as Array<{ id: string; name: string }>;
    const rosterItems = rostersRes.json().items as Array<{
      teamId: string;
      teamName: string;
      players: Array<{ firstName: string }>;
    }>;
    const deskTeamIds = new Set(deskTeams.map((t) => t.id));
    expect(rosterItems.length).toBeGreaterThan(0);
    for (const item of rosterItems) {
      expect(deskTeamIds.has(item.teamId)).toBe(true);
      const matchedTeam = deskTeams.find((t) => t.id === item.teamId);
      expect(matchedTeam?.name).toBe(item.teamName);
    }
    const round0Matches = deskTour0
      .json()
      .tournament.matches.filter(
        (m: { kickoffTime: string }) => m.kickoffTime === '08:00',
      );
    expect(round0Matches).toHaveLength(2);

    // Before Round 0 starts: neither Scorekeeper nor Organizer can modify match scores/statuses
    const preStartDeskEdit = await app.inject({
      method: 'PATCH',
      url: `/api/desk/tournaments/${tourId}/matches/${round0Matches[0].id}`,
      headers: { ...CSRF, cookie: deskCookie },
      payload: { regularScore: { home: 1, away: 0 } },
    });
    expect(preStartDeskEdit.statusCode).toBe(409);
    expect(preStartDeskEdit.json().error.code).toBe('INVALID_STATE_TRANSITION');

    const preStartOrgEdit = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}/matches/${round0Matches[0].id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'FINISHED', regularScore: { home: 1, away: 0 } },
    });
    expect(preStartOrgEdit.statusCode).toBe(409);
    expect(preStartOrgEdit.json().error.code).toBe('INVALID_STATE_TRANSITION');

    // Start Round 0
    const startR0 = await app.inject({
      method: 'PATCH',
      url: `/api/desk/tournaments/${tourId}/rounds/0`,
      headers: { ...CSRF, cookie: deskCookie },
      payload: { status: 'LIVE' },
    });
    expect(startR0.statusCode).toBe(200);
    expect(startR0.json().tournament.registrationStatus).toBe('LIVE');

    // Once the first match starts (LIVE), public standings appear in the snapshot
    const liveTourSnap = await app.inject({
      method: 'GET',
      url: `/snapshots/tournaments/${tourId}.json`,
    });
    expect(liveTourSnap.statusCode).toBe(200);
    expect(liveTourSnap.json().groupStandings).toHaveLength(1);

    // Cannot complete Round 0 while matches are still LIVE
    const prematureAdvance = await app.inject({
      method: 'PATCH',
      url: `/api/desk/tournaments/${tourId}/rounds/0`,
      headers: { ...CSRF, cookie: deskCookie },
      payload: { status: 'COMPLETED' },
    });
    expect(prematureAdvance.statusCode).toBe(409);

    // Score & finish both matches in Round 0
    for (const m of round0Matches) {
      const scoreRes = await app.inject({
        method: 'PATCH',
        url: `/api/desk/tournaments/${tourId}/matches/${m.id}`,
        headers: { ...CSRF, cookie: deskCookie },
        payload: {
          status: 'FINISHED',
          regularScore: { home: 2, away: 1 },
        },
      });
      expect(scoreRes.statusCode).toBe(200);
    }

    // Complete Round 0 -> advances activeRoundIndex to 1
    const doneR0 = await app.inject({
      method: 'PATCH',
      url: `/api/desk/tournaments/${tourId}/rounds/0`,
      headers: { ...CSRF, cookie: deskCookie },
      payload: { status: 'COMPLETED' },
    });
    expect(doneR0.statusCode).toBe(200);
    expect(doneR0.json().tournament.activeRoundIndex).toBe(1);

    // Scorekeeper attempting to edit Round 0 match MUST fail with 409 ROUND_LOCKED!
    const lockedEdit = await app.inject({
      method: 'PATCH',
      url: `/api/desk/tournaments/${tourId}/matches/${round0Matches[0].id}`,
      headers: { ...CSRF, cookie: deskCookie },
      payload: { regularScore: { home: 5, away: 0 } },
    });
    expect(lockedEdit.statusCode).toBe(409);
    expect(lockedEdit.json().error.code).toBe('ROUND_LOCKED');

    // Organizer override CAN correct completed Round 0 match AND single-match forfeit
    const orgOverride = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}/matches/${round0Matches[0].id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'FINISHED', regularScore: { home: 3, away: 1 } },
    });
    expect(orgOverride.statusCode).toBe(200);

    // Final match draw without penalty score rejected with 409 PENALTY_SCORE_REQUIRED
    const finalMatch = orgOverride
      .json()
      .matches.find((m: { stage: string }) => m.stage === 'FINAL');
    const drawFinalNoPens = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}/matches/${finalMatch.id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'FINISHED', regularScore: { home: 1, away: 1 } },
    });
    expect(drawFinalNoPens.statusCode).toBe(409);
    expect(drawFinalNoPens.json().error.code).toBe('PENALTY_SCORE_REQUIRED');

    // Once tournament is FINISHED: Scorekeeper is locked, while Organizer can still change results afterwards
    const allMatchesTour = (await db.tournaments.findById(tourId))!;
    await db.tournaments.update(tourId, {
      registrationStatus: 'FINISHED',
      matches: allMatchesTour.matches.map((m) => ({
        ...m,
        status: 'FINISHED' as const,
        regularScore: m.regularScore ?? { home: 2, away: 0 },
      })),
    });
    const postFinishDesk = await app.inject({
      method: 'PATCH',
      url: `/api/desk/tournaments/${tourId}/matches/${round0Matches[0].id}`,
      headers: { ...CSRF, cookie: deskCookie },
      payload: { regularScore: { home: 4, away: 1 } },
    });
    expect(postFinishDesk.statusCode).toBe(409);
    expect(postFinishDesk.json().error.code).toBe('INVALID_STATE_TRANSITION');

    const postFinishOrg = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}/matches/${round0Matches[0].id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'FINISHED', regularScore: { home: 4, away: 1 } },
    });
    expect(postFinishOrg.statusCode).toBe(200);

    // 6. Toggling showScoresPublicly=false physically strips scores & standings from the public snapshot!
    await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { showScoresPublicly: false },
    });

    const hiddenSnap = await app.inject({
      method: 'GET',
      url: `/snapshots/tournaments/${tourId}.json`,
    });
    expect(hiddenSnap.statusCode).toBe(200);
    expect(hiddenSnap.json().groupStandings).toBeUndefined();
    expect(hiddenSnap.json().finalStandings).toBeUndefined();
    expect(hiddenSnap.body).not.toContain('GROUP_PRIVATE_TEST_MARKER');
    expect(hiddenSnap.body).not.toContain('MATCH_PRIVATE_TEST_MARKER');
    expect(hiddenSnap.body).not.toContain('SLOT_PRIVATE_TEST_MARKER');
    expect(
      hiddenSnap
        .json()
        .matches.every(
          (m: { regularScore?: unknown }) => m.regularScore === undefined,
        ),
    ).toBe(true);

    // 7. Rotating desk password immediately invalidates old deskCookie
    await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/desk-credentials`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    const staleDesk = await app.inject({
      method: 'GET',
      url: '/api/desk/event',
      headers: { cookie: deskCookie },
    });
    expect(staleDesk.statusCode).toBe(401);
  });

  it('executes daily +3-month full event retention purge job via POST /api/internal/player-list-purges', async () => {
    const org = await createVerifiedOrganizer(
      app,
      emailService,
      db,
      'purge@club.ch',
    );

    // Event 1: ended well over three months ago -> MUST be purged
    const oldEvRes = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        name: 'Old Event',
        clubName: 'FC Old',
        regionalAssociation: 'SOFV',
        venue: 'Halle',
        contactEmail: 'purge@club.ch',
        tournamentDays: ['2025-01-01'],
      },
    });
    const oldEventId = oldEvRes.json().id as string;

    // Event 2: far in the future -> MUST NOT be purged
    const futureEvRes = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        name: 'Future Event',
        clubName: 'FC Future',
        regionalAssociation: 'FVBJ',
        venue: 'Halle',
        contactEmail: 'purge@club.ch',
        tournamentDays: ['2099-06-15'],
      },
    });
    const futureEventId = futureEvRes.json().id as string;

    const nowIso = new Date().toISOString();
    await db.registrations.insert({
      _id: 'reg_old',
      eventId: oldEventId,
      tournamentId: 'tour_old',
      submitterUserId: org.userId,
      teamName: 'FC Old a',
      clubName: 'FC Old',
      trainerName: 'Coach',
      trainerEmail: 'purge@club.ch',
      trainerEmailVerified: true,
      trainerPhone: '+41 79 000 00 00',
      status: 'PAID',
      players: [
        {
          id: 'p_old',
          firstName: 'Mia',
          lastName: 'Keller',
          dateOfBirth: '2015-03-04',
          jerseyNumber: 9,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    await db.registrations.insert({
      _id: 'reg_future',
      eventId: futureEventId,
      tournamentId: 'tour_future',
      submitterUserId: org.userId,
      teamName: 'FC Future a',
      clubName: 'FC Future',
      trainerName: 'Coach',
      trainerEmail: 'purge@club.ch',
      trainerEmailVerified: true,
      trainerPhone: '+41 79 000 00 00',
      status: 'CONFIRMED',
      players: [
        {
          id: 'p_fut',
          firstName: 'Noah',
          lastName: 'Weber',
          dateOfBirth: '2016-06-10',
          jerseyNumber: 4,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    await db.tournaments.insert({
      _id: 'tour_cancelled_old', eventId: futureEventId, customName: 'Cancelled Tournament',
      sfvCategory: 'JUNIOREN_E', strengthLevels: [], date: '2099-06-15', startTime: '09:00',
      maxTeams: 8, confirmedTeamsCount: 0, groupCount: 1, fieldCount: 1, playersOnPitch: 5, maxSquadSize: 10,
      withReferee: false, playingMode: 'GROUP_ONLY', includeLowerPlacementGames: false, playTimeMinutes: 10,
      pauseMinutes: 2, tiebreakers: [], showScoresPublicly: true, playerListRequired: false,
      schedulePublished: false, registrationOpen: false, registrationStatus: 'CANCELLED',
      cancelledAt: '2025-01-01T00:00:00.000Z', rules: {} as never, teams: [], groups: [], matches: [],
      createdAt: nowIso, updatedAt: nowIso,
    });
    await db.registrations.insert({
      _id: 'reg_cancelled_old', eventId: futureEventId, tournamentId: 'tour_cancelled_old',
      submitterUserId: org.userId, teamName: 'FC Cancelled', clubName: 'FC Future', trainerName: 'Coach',
      trainerEmail: 'purge@club.ch', trainerEmailVerified: true, trainerPhone: '', status: 'CANCELLED', players: [],
      createdAt: nowIso, updatedAt: nowIso,
    });

    // Missing/wrong bearer token rejected with 401
    const unauth = await app.inject({
      method: 'POST',
      url: '/api/internal/player-list-purges',
    });
    expect(unauth.statusCode).toBe(401);

    vi.spyOn(snapshotStore, 'delete').mockRejectedValueOnce(new Error('storage unavailable'));
    const failed = await app.inject({
      method: 'POST', url: '/api/internal/player-list-purges',
      headers: { authorization: `Bearer ${JOB_SECRET}` },
    });
    expect(failed.statusCode).toBe(500);
    expect((await db.events.findById(oldEventId))?.retentionPurgePending).toBe(true);
    expect(await db.registrations.findById('reg_old')).not.toBeNull();
    // The unrelated cancelled tournament was still purged.
    expect(await db.tournaments.findById('tour_cancelled_old')).toBeNull();

    // Valid Cloud Scheduler / internal bearer succeeds (no CSRF header needed!)
    const runRes = await app.inject({
      method: 'POST',
      url: '/api/internal/player-list-purges',
      headers: { authorization: `Bearer ${JOB_SECRET}` },
    });
    expect(runRes.statusCode).toBe(201);
    expect(runRes.json()).toMatchObject({
      eventsPurged: 1,
      tournamentsPurged: 0,
      registrationsDeleted: 1,
    });

    expect(await db.registrations.findById('reg_old')).toBeNull();
    expect(await db.events.findById(oldEventId)).toBeNull();

    expect((await db.registrations.findById('reg_future'))?.players).toHaveLength(1);
    expect(await db.registrations.findById('reg_cancelled_old')).toBeNull();
    expect(await db.tournaments.findById('tour_cancelled_old')).toBeNull();
    expect((await db.events.findById(futureEventId))?.playerListsPurgedAt).toBeUndefined();
  });

  it('requires production mail and OIDC settings and only accepts the scheduler identity', async () => {
    const { publicKey, privateKey } = await generateKeyPair('RS256');
    const audience = 'https://pitcheetah-api.example.run.app';
    const serviceAccount = 'scheduler@pitcheetah.iam.gserviceaccount.com';
    const production = {
      NODE_ENV: 'production', DB_DRIVER: 'memory',
      SESSION_SECRET: 'prod-session-secret-explicitly-set-32bytes',
      INTERNAL_JOB_SECRET: JOB_SECRET,
      BREVO_API_KEY: 'test-key',
      INTERNAL_JOB_OIDC_AUDIENCE: audience,
      INTERNAL_JOB_OIDC_SERVICE_ACCOUNT: serviceAccount,
    };
    for (const key of ['INTERNAL_JOB_OIDC_AUDIENCE', 'INTERNAL_JOB_OIDC_SERVICE_ACCOUNT', 'BREVO_API_KEY']) {
      expect(() => loadConfig({ ...production, [key]: undefined })).toThrow(key);
    }
    expect(() => loadConfig({ ...production, BREVO_API_KEY: '  ' })).toThrow('BREVO_API_KEY');
    expect(() => loadConfig({ ...production, INTERNAL_JOB_SECRET: undefined })).not.toThrow();

    const oidcApp = await buildApp({
      config: loadConfig(production),
      db,
      emailService,
      snapshotStore,
      verifyInternalOidcToken: (token) =>
        verifyGoogleOidcJwt(token, {
          audience,
          expectedServiceAccount: serviceAccount,
          keyOrJwks: publicKey,
        }),
      logger: false,
    });

    try {
      const wrongIdentity = await new SignJWT({ email: 'other@example.com', email_verified: true })
        .setProtectedHeader({ alg: 'RS256' }).setIssuer('https://accounts.google.com')
        .setAudience(audience).setExpirationTime('5m').sign(privateKey);
      const missingExpiry = await new SignJWT({ email: serviceAccount, email_verified: true })
        .setProtectedHeader({ alg: 'RS256' }).setIssuer('https://accounts.google.com')
        .setAudience(audience).sign(privateKey);
      for (const bearer of [JOB_SECRET, wrongIdentity, missingExpiry]) {
        const denied = await oidcApp.inject({
          method: 'POST', url: '/api/internal/player-list-purges',
          headers: { authorization: `Bearer ${bearer}` },
        });
        expect(denied.statusCode).toBe(401);
      }
      const validJwt = await new SignJWT({
        email: serviceAccount,
        email_verified: true,
      })
        .setProtectedHeader({ alg: 'RS256' })
        .setIssuer('https://accounts.google.com')
        .setAudience(audience)
        .setIssuedAt()
        .setExpirationTime('5m')
        .sign(privateKey);

      const okRes = await oidcApp.inject({
        method: 'POST',
        url: '/api/internal/player-list-purges',
        headers: { authorization: `Bearer ${validJwt}` },
      });
      expect(okRes.statusCode).toBe(201);

      const wrongAudienceJwt = await new SignJWT({
        email: serviceAccount,
        email_verified: true,
      })
        .setProtectedHeader({ alg: 'RS256' })
        .setIssuer('https://accounts.google.com')
        .setAudience('https://wrong.example.run.app')
        .setIssuedAt()
        .setExpirationTime('5m')
        .sign(privateKey);

      const wrongAudRes = await oidcApp.inject({
        method: 'POST',
        url: '/api/internal/player-list-purges',
        headers: { authorization: `Bearer ${wrongAudienceJwt}` },
      });
      expect(wrongAudRes.statusCode).toBe(401);

      const unverifiedEmailJwt = await new SignJWT({
        email: serviceAccount,
        email_verified: false,
      })
        .setProtectedHeader({ alg: 'RS256' })
        .setIssuer('https://accounts.google.com')
        .setAudience(audience)
        .setIssuedAt()
        .setExpirationTime('5m')
        .sign(privateKey);

      const unverifiedRes = await oidcApp.inject({
        method: 'POST',
        url: '/api/internal/player-list-purges',
        headers: { authorization: `Bearer ${unverifiedEmailJwt}` },
      });
      expect(unverifiedRes.statusCode).toBe(401);
    } finally {
      await oidcApp.close();
    }
  });

  it('allows adapting tournament format after Event publication (e.g. 6 -> 5 teams) until schedulePublished, regenerating draft schedule & snapshots', async () => {
    const org = await createVerifiedOrganizer(
      app,
      emailService,
      db,
      'adapt@club.ch',
    );

    const evRes = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        name: 'Format-Anpassung Cup 2027',
        clubName: 'FC Adapt',
        regionalAssociation: 'FVBJ',
        venue: 'Sportplatz',
        contactEmail: 'adapt@club.ch',
        tournamentDays: ['2027-06-12'],
        dayStartTime: '08:00',
        dayEndTime: '18:00',
      },
    });
    expect(evRes.statusCode).toBe(201);
    const eventId = evRes.json().id as string;

    const tourRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/tournaments`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        customName: 'Junioren E',
        sfvCategory: 'JUNIOREN_E',
        strengthLevels: ['LEVEL_1'],
        date: '2027-06-12',
        startTime: '09:00',
        maxTeams: 6,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '5v5',
        maxSquadSize: 9,
        withReferee: true,
        entryFeeChf: 120,
        playingMode: 'GROUP_AND_PLACEMENT',
        includeLowerPlacementGames: true,
        playTimeMinutes: 10,
        pauseMinutes: 2,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
        showScoresPublicly: true,
        playerListRequired: false,
        rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
      },
    });
    expect(tourRes.statusCode).toBe(201);
    const tourId = tourRes.json().id as string;

    // Generate initial 6-team draft schedule & publish the Event
    const genRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/tournaments/${tourId}/schedule`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    expect(genRes.statusCode).toBe(200);
    expect(genRes.json().teams).toHaveLength(6);

    const pubEvRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/publication`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        registrationOpensAt: '2026-01-01T08:00:00Z',
        registrationClosesAt: '2027-06-10T18:00:00Z',
      },
    });
    expect(pubEvRes.statusCode).toBe(200);

    // 5 teams register & are confirmed
    for (const club of ['FC A', 'FC B', 'FC C', 'FC D', 'FC E']) {
      const regRes = await app.inject({
        method: 'POST',
        url: `/api/organizer/tournaments/${tourId}/registrations`,
        headers: { ...CSRF, cookie: org.cookie },
        payload: { clubName: club, status: 'CONFIRMED' },
      });
      expect(regRes.statusCode).toBe(201);
    }

    // SFV category stays fixed after creation and cannot be updated via PATCH
    const changeCategory = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { sfvCategory: 'JUNIOREN_D7' },
    });
    expect(changeCategory.statusCode).toBe(400);
    expect(changeCategory.json().error.code).toBe('VALIDATION_ERROR');

    // Cannot shrink maxTeams below 5 confirmed teams
    const tooSmall = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { maxTeams: 4, groupCount: 1, playingMode: 'GROUP_ONLY' },
    });
    expect(tooSmall.statusCode).toBe(409);
    expect(tooSmall.json().error.code).toBe('INVALID_STATE_TRANSITION');

    // Adapt 6-team 2-group format down to 5-team 1-group format after Event is public!
    const adapted = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { maxTeams: 5, groupCount: 1, playingMode: 'GROUP_ONLY' },
    });
    expect(adapted.statusCode).toBe(200);
    const adaptedTour = adapted.json();
    expect(adaptedTour.maxTeams).toBe(5);
    expect(adaptedTour.groupCount).toBe(1);
    expect(adaptedTour.playingMode).toBe('GROUP_ONLY');
    expect(adaptedTour.teams).toHaveLength(5);
    expect(adaptedTour.teams.map((t: { name: string }) => t.name).sort()).toEqual([
      'FC A',
      'FC B',
      'FC C',
      'FC D',
      'FC E',
    ]);
    expect(adaptedTour.groups).toHaveLength(1);
    expect(adaptedTour.matches).toHaveLength(10); // 5 teams round-robin = 10 matches

    // Before schedulePublished === true, public snapshot exposes generic format & timing
    // plus flat confirmed teams, while keeping draft groups, unofficial matches, and standings hidden.
    const snap = await app.inject({
      method: 'GET',
      url: `/snapshots/tournaments/${tourId}.json`,
    });
    expect(snap.statusCode).toBe(200);
    expect(snap.json().tournament.maxTeams).toBe(5);
    expect(snap.json().tournament.groupCount).toBe(1);
    expect(snap.json().tournament.playingMode).toBe('GROUP_ONLY');
    expect(snap.json().tournament.minMatchesPerTeam).toBe(4);
    expect(snap.json().tournament.minPlayTimeMinutes).toBe(40);
    expect(snap.json().tournament.totalDurationMinutes).toBeGreaterThan(0);
    expect(snap.json().tournament.estimatedEndTime).toMatch(/^\d{2}:\d{2}$/);
    expect(snap.json().teams).toHaveLength(5);
    expect(
      snap.json().teams.map((t: { name: string }) => t.name),
    ).toEqual(['FC A', 'FC B', 'FC C', 'FC D', 'FC E']);
    expect(
      snap.json().teams.every((t: { groupId: string }) => t.groupId === ''),
    ).toBe(true);
    expect(snap.json().groups).toEqual([]);
    expect(snap.json().matches).toEqual([]);
    expect(snap.json().groupStandings).toBeUndefined();

    // Once schedulePublished === true, official groups & matches appear (standings stay hidden until kickoff)
    // and structural format edits are locked.
    const pubSched = await app.inject({
      method: 'PUT',
      url: `/api/organizer/tournaments/${tourId}/schedule/publication`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    expect(pubSched.statusCode).toBe(200);

    const publishedSnap = await app.inject({
      method: 'GET',
      url: `/snapshots/tournaments/${tourId}.json`,
    });
    expect(publishedSnap.statusCode).toBe(200);
    expect(publishedSnap.json().groups).toHaveLength(1);
    expect(publishedSnap.json().matches).toHaveLength(10);
    expect(publishedSnap.json().groupStandings).toBeUndefined();

    const lockedFormat = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { playTimeMinutes: 15 },
    });
    expect(lockedFormat.statusCode).toBe(409);
    expect(lockedFormat.json().error.code).toBe('INVALID_STATE_TRANSITION');
  });

  it('publishes an Event without pre-generated schedules and exposes confirmed teams without leaking pending registrations or draft matchups', async () => {
    const org = await createVerifiedOrganizer(
      app,
      emailService,
      db,
      'org-presched@example.ch',
    );
    const eventRes = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        name: 'Pre-Schedule Cup',
        clubName: 'FC Buchsi',
        regionalAssociation: 'FVBJ',
        venue: 'Sportplatz Bodenacker',
        contactEmail: 'org-presched@example.ch',
        tournamentDays: ['2027-09-12'],
      },
    });
    expect(eventRes.statusCode).toBe(201);
    const eventId = eventRes.json().id as string;

    const tourRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/tournaments`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        customName: 'Junioren E',
        sfvCategory: 'JUNIOREN_E',
        strengthLevels: ['LEVEL_2'],
        date: '2027-09-12',
        startTime: '09:00',
        maxTeams: 6,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '5v5',
        maxSquadSize: 9,
        withReferee: true,
        entryFeeChf: 120,
        playingMode: 'GROUP_AND_PLACEMENT',
        includeLowerPlacementGames: true,
        playTimeMinutes: 12,
        pauseMinutes: 3,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
        showScoresPublicly: true,
        playerListRequired: false,
        rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
      },
    });
    expect(tourRes.statusCode).toBe(201);
    const tourId = tourRes.json().id as string;

    // Publish Event directly WITHOUT generating a placeholder schedule first!
    const pubEvRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/publication`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        registrationOpensAt: '2026-01-01T08:00:00Z',
        registrationClosesAt: '2027-09-01T18:00:00Z',
      },
    });
    expect(pubEvRes.statusCode).toBe(200);

    // Register 2 confirmed teams + 1 pending team
    for (const entry of [
      { clubName: 'SC Münchenbuchsee', teamSuffix: 'a', status: 'CONFIRMED' },
      { clubName: 'FC Zollikofen', status: 'PAID' },
      { clubName: 'FC Secret Pending', status: 'PENDING' },
    ]) {
      const regRes = await app.inject({
        method: 'POST',
        url: `/api/organizer/tournaments/${tourId}/registrations`,
        headers: { ...CSRF, cookie: org.cookie },
        payload: entry,
      });
      expect(regRes.statusCode).toBe(201);
    }

    const snap = await app.inject({
      method: 'GET',
      url: `/snapshots/tournaments/${tourId}.json`,
    });
    expect(snap.statusCode).toBe(200);
    const body = snap.json();
    expect(body.tournament.schedulePublished).toBe(false);
    expect(body.tournament.confirmedTeamsCount).toBe(2);
    expect(body.tournament.groupCount).toBe(2);
    expect(body.tournament.playingMode).toBe('GROUP_AND_PLACEMENT');
    expect(body.tournament.includeLowerPlacementGames).toBe(true);
    expect(body.tournament.minMatchesPerTeam).toBe(3);
    expect(body.tournament.minPlayTimeMinutes).toBe(36);
    expect(body.tournament.totalDurationMinutes).toBeGreaterThan(0);
    expect(body.tournament.estimatedEndTime).toMatch(/^\d{2}:\d{2}$/);
    expect(body.teams).toEqual([
      expect.objectContaining({
        name: 'FC Zollikofen',
        clubName: 'FC Zollikofen',
        groupId: '',
      }),
      expect.objectContaining({
        name: 'SC Münchenbuchsee a',
        clubName: 'SC Münchenbuchsee',
        groupId: '',
      }),
    ]);
    expect(snap.body).not.toContain('FC Secret Pending');
    expect(body.groups).toEqual([]);
    expect(body.matches).toEqual([]);
    expect(body.groupStandings).toBeUndefined();
    expect(body.finalStandings).toBeUndefined();
  });

  it('accepts deleted or absent GCS objects and propagates storage failures', async () => {
    const store = new GcsSnapshotStore('test');
    const fetch = vi.spyOn(globalThis, 'fetch');
    try {
      for (const status of [204, 404, 403, 503]) {
        fetch.mockResolvedValueOnce(Response.json({ access_token: 'test' }))
          .mockResolvedValueOnce(new Response(null, { status }));
        const removal = store.delete('events/test.json');
        if (status === 204 || status === 404) await expect(removal).resolves.toBeUndefined();
        else await expect(removal).rejects.toThrow(String(status));
      }
    } finally {
      fetch.mockRestore();
    }
  });

  it('retries interrupted unpublishing and directory refresh even with no expired events', async () => {
    const org = await createVerifiedOrganizer(app, emailService, db, 'organizer@example.ch');
    const created = await app.inject({
      method: 'POST', url: '/api/organizer/events', headers: { ...CSRF, cookie: org.cookie },
      payload: { name: 'Pilot Cup', clubName: 'FC Test', regionalAssociation: 'FVBJ', venue: 'Halle',
        contactEmail: 'organizer@example.ch', tournamentDays: ['2099-01-01'] },
    });
    const id = created.json().id;
    const key = `events/${id}.json`;
    await db.events.update(id, { published: true });
    const publisher = new PitcheetahSnapshotPublisher(db, snapshotStore);
    await publisher.publishEvent(id);
    await publisher.publishDirectory();
    vi.spyOn(snapshotStore, 'delete').mockRejectedValueOnce(new Error('unavailable'));
    const unpublish = () => app.inject({
      method: 'DELETE', url: `/api/organizer/events/${id}/publication`, headers: { ...CSRF, cookie: org.cookie },
    });
    expect((await unpublish()).statusCode).toBe(500);
    expect((await db.events.findById(id))?.snapshotSyncPending).toBe(true);
    expect(snapshotStore.objects.has(key)).toBe(true);
    const retry = () => app.inject({
      method: 'POST', url: '/api/internal/player-list-purges', headers: { authorization: `Bearer ${JOB_SECRET}` },
    });
    vi.spyOn(snapshotStore, 'putJson').mockRejectedValueOnce(new Error('directory unavailable'));
    expect((await retry()).statusCode).toBe(500);
    expect(snapshotStore.objects.has(key)).toBe(false);
    expect((await retry()).statusCode).toBe(201);
    expect(snapshotStore.objects.get('directory.json')).not.toContain(id);

    await db.events.update(id, { published: true });
    const put = snapshotStore.putJson.bind(snapshotStore);
    vi.spyOn(snapshotStore, 'putJson').mockImplementationOnce(async (name, payload) => {
      expect((await unpublish()).statusCode).toBe(204);
      await put(name, payload);
    });
    await publisher.publishEvent(id);
    expect(snapshotStore.objects.has(key)).toBe(false);
  });

  it('uploads GCS snapshots as multipart/related so Cache-Control metadata is persisted on GCS', async () => {
    const originalFetch = globalThis.fetch;
    const calls: Array<{ url: string; init?: RequestInit }> = [];
    globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      calls.push({ url, init });
      if (url.includes('metadata.google.internal')) {
        return new Response(JSON.stringify({ access_token: 'test-token' }), { status: 200 });
      }
      return new Response(JSON.stringify({ name: 'snapshots/directory.json' }), { status: 200 });
    }) as typeof fetch;

    try {
      const store = new GcsSnapshotStore('pitcheetah-public-snapshots-pitcheetah');
      await store.putJson('directory.json', '{"items":[]}');

      expect(calls).toHaveLength(2);
      const uploadCall = calls[1];
      expect(uploadCall.url).toBe(
        'https://storage.googleapis.com/upload/storage/v1/b/pitcheetah-public-snapshots-pitcheetah/o?uploadType=multipart',
      );
      const headers = uploadCall.init?.headers as Record<string, string>;
      expect(headers.Authorization).toBe('Bearer test-token');
      expect(headers['Content-Type']).toMatch(/^multipart\/related; boundary=pitcheetah_/);
      const body = String(uploadCall.init?.body ?? '');
      expect(body).toContain('"name":"snapshots/directory.json"');
      expect(body).toContain(`"cacheControl":"${SNAPSHOT_CACHE_CONTROL}"`);
      expect(body).toContain('{"items":[]}');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
