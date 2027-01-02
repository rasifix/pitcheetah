import { verifiedContact } from '../db/types.js';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import type { FastifyInstance } from 'fastify';
import {
  calculateFinalRankings,
  calculateGroupStandings,
  calculateTournamentDurationMinutes,
  evaluateTournamentTimeGuidelines,
  formatTimeMinutes,
  normalizeEventRegulations,
  normalizeTournamentRules,
  parseTimeMinutes,
  resolveTournamentMatches,
  toPublicEventRegulations,
  toPublicTournamentRules,
} from '@pitcheetah/shared';
import type {
  FinalRankingRow,
  Group,
  GroupStandingResult,
  Match,
  SlotSource,
  Team,
  Tournament,
} from '@pitcheetah/shared';
import type { ApiDatabase, EventDoc, TournamentDoc } from '../db/types.js';
import { deriveStatusForDoc } from './domainSync.js';
import type { SnapshotPublisher } from './domainSync.js';
import { getDefaultRuleTemplateService } from './ruleTemplates.js';
import type { RuleTemplateService } from './ruleTemplates.js';

export const SNAPSHOT_CACHE_CONTROL =
  'public, max-age=5, stale-while-revalidate=10';

export interface SnapshotStore {
  putJson(key: string, json: string): Promise<void>;
  getJson(key: string): Promise<string | null>;
  delete(key: string): Promise<void>;
}

export class MemorySnapshotStore implements SnapshotStore {
  readonly objects = new Map<string, string>();

  async putJson(key: string, json: string): Promise<void> {
    this.objects.set(key, json);
  }

  async getJson(key: string): Promise<string | null> {
    return this.objects.get(key) ?? null;
  }

  async delete(key: string): Promise<void> {
    this.objects.delete(key);
  }
}

export class LocalFileSnapshotStore implements SnapshotStore {
  private readonly baseDir: string;

  constructor(baseDir: string) {
    this.baseDir = resolve(baseDir);
  }

  private resolveSafePath(key: string): string {
    const clean = key.replace(/^\/+/, '');
    const full = resolve(join(this.baseDir, clean));
    if (!full.startsWith(this.baseDir)) {
      throw new Error(`Invalid snapshot key: ${key}`);
    }
    return full;
  }

  async putJson(key: string, json: string): Promise<void> {
    const target = this.resolveSafePath(key);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, json, 'utf-8');
  }

  async getJson(key: string): Promise<string | null> {
    try {
      return await readFile(this.resolveSafePath(key), 'utf-8');
    } catch {
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    await rm(this.resolveSafePath(key), { force: true });
  }
}

/**
 * Lightweight Google Cloud Storage JSON writer using Cloud Run's built-in
 * Metadata Server OAuth2 token (zero heavy SDK dependencies).
 */
export class GcsSnapshotStore implements SnapshotStore {
  private readonly bucket: string;

  constructor(bucket: string) {
    this.bucket = bucket;
  }

  private async getAccessToken(): Promise<string> {
    const res = await fetch(
      'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
      { headers: { 'Metadata-Flavor': 'Google' } },
    );
    if (!res.ok) {
      throw new Error(`Failed to fetch GCP metadata token (${res.status})`);
    }
    const body = (await res.json()) as { access_token: string };
    return body.access_token;
  }

  async putJson(key: string, json: string): Promise<void> {
    const token = await this.getAccessToken();
    const objectName = `snapshots/${key.replace(/^\/+/, '')}`;
    const boundary = `pitcheetah_${randomUUID().replaceAll('-', '')}`;
    const metadata = JSON.stringify({
      name: objectName,
      contentType: 'application/json; charset=utf-8',
      cacheControl: SNAPSHOT_CACHE_CONTROL,
    });
    const multipartBody =
      `--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${metadata}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: application/json; charset=utf-8\r\n\r\n` +
      `${json}\r\n` +
      `--${boundary}--\r\n`;
    const url = `https://storage.googleapis.com/upload/storage/v1/b/${encodeURIComponent(this.bucket)}/o?uploadType=multipart`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`GCS upload failed (${res.status}): ${txt}`);
    }
  }

  async getJson(key: string): Promise<string | null> {
    const objectName = `snapshots/${key.replace(/^\/+/, '')}`;
    const url = `https://storage.googleapis.com/${encodeURIComponent(this.bucket)}/${objectName}`;
    const res = await fetch(url);
    if (res.status === 404) return null;
    if (!res.ok) return null;
    return res.text();
  }

  async delete(key: string): Promise<void> {
    const token = await this.getAccessToken();
    const objectName = `snapshots/${key.replace(/^\/+/, '')}`;
    const url = `https://storage.googleapis.com/storage/v1/b/${encodeURIComponent(this.bucket)}/o/${encodeURIComponent(objectName)}`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.status !== 204 && response.status !== 404) {
      throw new Error(`GCS snapshot deletion failed (${response.status})`);
    }
  }
}

export function toPublicTournamentSummary(tour: TournamentDoc, event: EventDoc) {
  const durationInput = {
    id: tour._id,
    startTime: tour.startTime || '09:00',
    maxTeams: tour.maxTeams,
    groupCount: tour.groupCount,
    fieldCount: tour.fieldCount,
    playingMode: tour.playingMode,
    includeLowerPlacementGames: tour.includeLowerPlacementGames,
    playTimeMinutes: tour.playTimeMinutes,
    pauseMinutes: tour.pauseMinutes,
  };
  const totalDurationMinutes = calculateTournamentDurationMinutes(durationInput);
  const estimatedEndTime =
    tour.startTime && tour.startTime.includes(':')
      ? formatTimeMinutes(parseTimeMinutes(tour.startTime) + totalDurationMinutes)
      : undefined;
  const guidelines = evaluateTournamentTimeGuidelines(durationInput);

  return {
    id: tour._id,
    eventId: tour.eventId,
    customName: tour.customName,
    sfvCategory: tour.sfvCategory,
    strengthLevels: tour.strengthLevels,
    date: tour.date,
    startTime: tour.startTime,
    maxTeams: tour.maxTeams,
    confirmedTeamsCount: tour.confirmedTeamsCount,
    groupCount: tour.groupCount,
    fieldCount: tour.fieldCount,
    playersOnPitch: tour.playersOnPitch,
    maxSquadSize: tour.maxSquadSize,
    withReferee: tour.withReferee,
    ...(tour.entryFeeChf !== undefined ? { entryFeeChf: tour.entryFeeChf } : {}),
    playingMode: tour.playingMode,
    includeLowerPlacementGames: tour.includeLowerPlacementGames,
    playTimeMinutes: tour.playTimeMinutes,
    pauseMinutes: tour.pauseMinutes,
    totalDurationMinutes,
    ...(estimatedEndTime ? { estimatedEndTime } : {}),
    minMatchesPerTeam: guidelines.minMatchesPerTeam,
    minPlayTimeMinutes: guidelines.minPlayTimeMinutes,
    showScoresPublicly: tour.showScoresPublicly,
    schedulePublished: tour.schedulePublished,
    registrationOpen: tour.registrationOpen,
    registrationStatus: deriveStatusForDoc(event, tour),
    ...(deriveStatusForDoc(event, tour) === 'CANCELLED'
      ? {
          cancelled: true,
          ...(tour.cancelledAt ?? event.cancelledAt
            ? { cancelledAt: tour.cancelledAt ?? event.cancelledAt }
            : {}),
          ...(tour.cancellationReason ?? event.cancellationReason
            ? { cancellationReason: tour.cancellationReason ?? event.cancellationReason }
            : {}),
        }
      : {}),
  };
}

function projectPublicEventRegulations(
  regulations: EventDoc['regulations'],
  ruleTemplates: RuleTemplateService,
) {
  const normalized = normalizeEventRegulations(
    regulations,
    ruleTemplates.getDefaultEventTemplate('de'),
  );
  return toPublicEventRegulations(normalized);
}

function projectPublicTournamentRules(
  tour: TournamentDoc,
  ruleTemplates: RuleTemplateService,
) {
  const templates = ruleTemplates.listTournamentTemplates('de');
  const normalized = normalizeTournamentRules(
    tour.rules,
    templates,
    tour.sfvCategory,
  );
  const template = ruleTemplates.getTournamentTemplate(
    normalized.templateId,
    'de',
  );
  return toPublicTournamentRules(normalized, template, tour.sfvCategory);
}

export function computeTournamentStandings(tour: TournamentDoc): {
  groupStandings: GroupStandingResult[];
  finalStandings: FinalRankingRow[];
} {
  const domainTeams: Team[] = tour.teams.map((t) => ({
    id: t.id,
    name: t.name,
    clubName: t.clubName,
    groupId: t.groupId,
    players: [],
  }));
  const groupStandings = tour.groups.map((g) =>
    calculateGroupStandings(g, domainTeams, tour.matches, tour.tiebreakers),
  );
  const pseudoTour = {
    id: tour._id,
    eventId: tour.eventId,
    teams: domainTeams,
    groups: tour.groups,
    matches: tour.matches,
    tiebreakers: tour.tiebreakers,
    playingMode: tour.playingMode,
  } as unknown as Tournament;
  const resolvedMatches = resolveTournamentMatches(pseudoTour, groupStandings);
  const finalStandings = calculateFinalRankings(
    pseudoTour,
    groupStandings,
    resolvedMatches,
  );
  return { groupStandings, finalStandings };
}

export function buildPublicEventSnapshotPayload(
  event: EventDoc,
  tournaments: TournamentDoc[],
  ruleTemplates: RuleTemplateService = getDefaultRuleTemplateService(),
) {
  const contactEmail = verifiedContact(event);
  return {
    generatedAt: new Date().toISOString(),
    id: event._id,
    name: event.name,
    clubName: event.clubName,
    regionalAssociation: event.regionalAssociation,
    venue: event.venue,
    ...(event.description ? { description: event.description } : {}),
    ...(contactEmail ? { contactEmail } : {}),
    startDate: event.startDate,
    endDate: event.endDate,
    tournamentDays: event.tournamentDays,
    ...(event.registrationOpensAt
      ? { registrationOpensAt: event.registrationOpensAt }
      : {}),
    ...(event.registrationClosesAt
      ? { registrationClosesAt: event.registrationClosesAt }
      : {}),
    ...(event.cancelled ? { cancelled: true } : {}),
    ...(event.cancelledAt ? { cancelledAt: event.cancelledAt } : {}),
    ...(event.cancellationReason
      ? { cancellationReason: event.cancellationReason }
      : {}),
    regulations: projectPublicEventRegulations(
      event.regulations,
      ruleTemplates,
    ),
    tournaments: tournaments.map((t) => ({
      ...toPublicTournamentSummary(t, event),
      rules: projectPublicTournamentRules(t, ruleTemplates),
    })),
  };
}

export function buildPublicTournamentSnapshotPayload(
  event: EventDoc,
  tour: TournamentDoc,
  ruleTemplates: RuleTemplateService = getDefaultRuleTemplateService(),
) {
  const baseEvent = {
    id: event._id,
    name: event.name,
    clubName: event.clubName,
    regionalAssociation: event.regionalAssociation,
    venue: event.venue,
    ...(event.registrationOpensAt
      ? { registrationOpensAt: event.registrationOpensAt }
      : {}),
    ...(event.registrationClosesAt
      ? { registrationClosesAt: event.registrationClosesAt }
      : {}),
    ...(event.cancelled ? { cancelled: true } : {}),
    ...(event.cancelledAt ? { cancelledAt: event.cancelledAt } : {}),
    ...(event.cancellationReason
      ? { cancellationReason: event.cancellationReason }
      : {}),
  };

  // Before the official schedule is published (UC-15), publish ONLY the approved/confirmed
  // participating teams (flat list, no draft group assignments) with empty groups/matches
  // and no standings so unofficial matchups are never leaked publicly.
  if (!tour.schedulePublished) {
    const approvedTeams = tour.teams
      .filter((team) => Boolean(team.registrationId) || Boolean(team.clubName))
      .map((team) => ({
        id: team.id,
        name: team.name,
        clubName: team.clubName,
        groupId: '',
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'de-CH'));

    return {
      generatedAt: new Date().toISOString(),
      event: baseEvent,
      tournament: toPublicTournamentSummary(tour, event),
      rules: projectPublicTournamentRules(tour, ruleTemplates),
      teams: approvedTeams,
      groups: [],
      matches: [],
    };
  }

  const showScores = tour.showScoresPublicly;
  const hasStarted = tour.matches.some((match) => match.status !== 'SCHEDULED');
  const participantIds = new Set([
    ...tour.teams.map((team) => team.id),
    ...tour.groups.flatMap((group) => group.teamIds),
    ...tour.matches
      .flatMap((match) => [match.homeSlot, match.awaySlot])
      .filter(
        (slot): slot is Extract<SlotSource, { type: 'TEAM' }> =>
          slot.type === 'TEAM',
      )
      .map((slot) => slot.teamId),
  ]);
  const teamById = new Map(tour.teams.map((team) => [team.id, team]));
  const publicTeamNames = new Map<string, string>(
    [...participantIds]
      .sort((left, right) => left.localeCompare(right))
      .map((teamId, index): [string, string] => {
        const team = teamById.get(teamId);
        const isAssigned = Boolean(team?.registrationId || team?.clubName);
        return [
          teamId,
          isAssigned && team?.name ? team.name : `Team ${index + 1}`,
        ];
      }),
  );
  const toPublicSlot = (slot: SlotSource): SlotSource => {
    switch (slot.type) {
      case 'TEAM':
        return { type: 'TEAM', teamId: slot.teamId };
      case 'GROUP_RANK':
        return { type: 'GROUP_RANK', groupId: slot.groupId, rank: slot.rank };
      case 'BEST_GROUP_RANK':
        return { type: 'BEST_GROUP_RANK', rank: slot.rank, order: slot.order };
      case 'MATCH_WINNER':
      case 'MATCH_LOSER':
        return { type: slot.type, matchId: slot.matchId };
    }
  };
  const publicGroups: Group[] = tour.groups.map((group) => ({
    id: group.id,
    name: group.name,
    teamIds: group.teamIds,
    ...(group.manualRankOrder !== undefined
      ? { manualRankOrder: group.manualRankOrder }
      : {}),
  }));
  const publicMatches: Match[] = tour.matches.map((match) => ({
    id: match.id,
    tournamentId: match.tournamentId,
    stage: match.stage,
    ...(match.stageLabelKey !== undefined
      ? { stageLabelKey: match.stageLabelKey }
      : {}),
    ...(match.placementRank !== undefined
      ? { placementRank: match.placementRank }
      : {}),
    ...(match.groupId !== undefined ? { groupId: match.groupId } : {}),
    fieldNumber: match.fieldNumber,
    kickoffTime: match.kickoffTime,
    homeSlot: toPublicSlot(match.homeSlot),
    awaySlot: toPublicSlot(match.awaySlot),
    status: match.status,
    ...(showScores && match.regularScore !== undefined
      ? { regularScore: match.regularScore }
      : {}),
    ...(showScores && match.penaltyScore !== undefined
      ? { penaltyScore: match.penaltyScore }
      : {}),
    ...(match.forfeitedSide !== undefined
      ? { forfeitedSide: match.forfeitedSide }
      : {}),
  }));

  const groupByTeamId = new Map(
    tour.groups.flatMap((group) =>
      group.teamIds.map((teamId) => [teamId, group.id] as const),
    ),
  );

  // Standings are only published once public scores are enabled AND at least one match has started.
  const standings =
    showScores && hasStarted ? computeTournamentStandings(tour) : null;
  const publicStandings = standings
    ? {
        groupStandings: standings.groupStandings.map((group) => ({
          ...group,
          rows: group.rows.map((row) => ({
            ...row,
            teamName: publicTeamNames.get(row.teamId) ?? row.teamName,
            clubName: teamById.get(row.teamId)?.clubName ?? row.clubName,
          })),
        })),
        finalStandings: standings.finalStandings.map((row) => ({
          ...row,
          teamName: publicTeamNames.get(row.teamId) ?? row.teamName,
          clubName: teamById.get(row.teamId)?.clubName ?? row.clubName,
        })),
      }
    : null;

  return {
    generatedAt: new Date().toISOString(),
    event: baseEvent,
    tournament: toPublicTournamentSummary(tour, event),
    rules: projectPublicTournamentRules(tour, ruleTemplates),
    teams: [...participantIds]
      .sort((left, right) => left.localeCompare(right))
      .map((teamId) => {
        const team = teamById.get(teamId);
        const isAssigned = Boolean(team?.registrationId || team?.clubName);
        return {
          id: teamId,
          name: publicTeamNames.get(teamId) ?? 'Team',
          clubName: isAssigned ? team?.clubName ?? '' : '',
          groupId: team?.groupId || groupByTeamId.get(teamId) || '',
        };
      }),
    groups: publicGroups,
    matches: publicMatches,
    ...(publicStandings
      ? {
          groupStandings: publicStandings.groupStandings,
          finalStandings: publicStandings.finalStandings,
        }
      : {}),
  };
}

export class PitcheetahSnapshotPublisher implements SnapshotPublisher {
  private readonly db: ApiDatabase;
  readonly store: SnapshotStore;
  private readonly ruleTemplates: RuleTemplateService;

  constructor(
    db: ApiDatabase,
    store: SnapshotStore,
    ruleTemplates: RuleTemplateService = getDefaultRuleTemplateService(),
  ) {
    this.db = db;
    this.store = store;
    this.ruleTemplates = ruleTemplates;
  }

  async publishDirectory(): Promise<void> {
    const publishedEvents = await this.db.events.listPublished();
    const items = await Promise.all(
      publishedEvents.map(async (ev) => {
        const tours = await this.db.tournaments.listByEventId(ev._id);
        return {
          id: ev._id,
          name: ev.name,
          clubName: ev.clubName,
          regionalAssociation: ev.regionalAssociation,
          venue: ev.venue,
          startDate: ev.startDate,
          endDate: ev.endDate,
          tournamentDays: ev.tournamentDays,
          ...(ev.registrationOpensAt
            ? { registrationOpensAt: ev.registrationOpensAt }
            : {}),
          ...(ev.registrationClosesAt
            ? { registrationClosesAt: ev.registrationClosesAt }
            : {}),
          ...(ev.cancelled ? { cancelled: true } : {}),
          ...(ev.cancelledAt ? { cancelledAt: ev.cancelledAt } : {}),
          ...(ev.cancellationReason
            ? { cancellationReason: ev.cancellationReason }
            : {}),
          tournaments: tours.map((tour) => toPublicTournamentSummary(tour, ev)),
        };
      }),
    );

    const payload = {
      generatedAt: new Date().toISOString(),
      items,
    };
    await this.store.putJson('directory.json', JSON.stringify(payload));
  }

  async publishEvent(eventId: string): Promise<void> {
    const event = await this.db.events.findById(eventId);
    if (!event || !event.published) {
      await this.removeEvent(eventId);
      return;
    }
    const tours = await this.db.tournaments.listByEventId(event._id);
    const payload = buildPublicEventSnapshotPayload(
      event,
      tours,
      this.ruleTemplates,
    );
    await Promise.all([
      this.store.putJson(`events/${event._id}.json`, JSON.stringify(payload)),
      ...tours.map((tour) => this.publishTournament(tour._id)),
    ]);
    // A concurrent unpublish may have deleted the object while the upload was pending.
    if (!(await this.db.events.findById(eventId))?.published) {
      await this.store.delete(`events/${eventId}.json`);
    }
  }

  async publishTournament(tournamentId: string): Promise<void> {
    const tour = await this.db.tournaments.findById(tournamentId);
    if (!tour) {
      await this.store.delete(`tournaments/${tournamentId}.json`);
      return;
    }
    const event = await this.db.events.findById(tour.eventId);
    if (!event || !event.published) {
      await this.store.delete(`tournaments/${tournamentId}.json`);
      return;
    }
    const payload = buildPublicTournamentSnapshotPayload(
      event,
      tour,
      this.ruleTemplates,
    );
    await this.store.putJson(
      `tournaments/${tour._id}.json`,
      JSON.stringify(payload),
    );
    if (!(await this.db.events.findById(tour.eventId))?.published ||
        !(await this.db.tournaments.findById(tournamentId))) {
      await this.removeTournament(tournamentId);
    }
  }

  async removeEvent(eventId: string): Promise<void> {
    const tours = await this.db.tournaments.listByEventId(eventId);
    await Promise.all([
      this.store.delete(`events/${eventId}.json`),
      ...tours.map((t) => this.store.delete(`tournaments/${t._id}.json`)),
    ]);
  }

  async removeTournament(tournamentId: string): Promise<void> {
    await this.store.delete(`tournaments/${tournamentId}.json`);
  }
}

/**
 * Serves static snapshot files from local/memory SnapshotStore during dev & test
 * with identical Cache-Control & ETag headers as GCS.
 */
export async function registerSnapshotServeRoutes(
  app: FastifyInstance,
  store: SnapshotStore,
): Promise<void> {
  const sendSnapshot = async (
    key: string,
    ifNoneMatch: string | undefined,
    reply: import('fastify').FastifyReply,
  ) => {
    const raw = await store.getJson(key);
    if (!raw) {
      return reply.code(404).send({
        error: { code: 'NOT_FOUND', message: 'Snapshot nicht gefunden.' },
      });
    }
    const etag = `"${createHash('sha1').update(raw).digest('hex')}"`;
    reply.header('Cache-Control', SNAPSHOT_CACHE_CONTROL);
    reply.header('ETag', etag);
    if (ifNoneMatch === etag) {
      return reply.code(304).send();
    }
    reply.type('application/json; charset=utf-8');
    return reply.code(200).send(raw);
  };

  app.get('/snapshots/directory.json', async (request, reply) =>
    sendSnapshot('directory.json', request.headers['if-none-match'], reply),
  );

  app.get<{ Params: { eventId: string } }>(
    '/snapshots/events/:eventId.json',
    async (request, reply) =>
      sendSnapshot(
        `events/${request.params.eventId}.json`,
        request.headers['if-none-match'],
        reply,
      ),
  );

  app.get<{ Params: { tournamentId: string } }>(
    '/snapshots/tournaments/:tournamentId.json',
    async (request, reply) =>
      sendSnapshot(
        `tournaments/${request.params.tournamentId}.json`,
        request.headers['if-none-match'],
        reply,
      ),
  );
}
