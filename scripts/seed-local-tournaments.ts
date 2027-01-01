#!/usr/bin/env tsx
/**
 * Standalone local database & snapshot seeder for Pitcheetah.
 * NOT part of any application bundle — run manually for local exploration/testing.
 *
 * Usage:
 *   npx tsx --env-file-if-exists=apps/api/.env scripts/seed-local-tournaments.ts
 *   npx tsx --env-file-if-exists=apps/api/.env scripts/seed-local-tournaments.ts --events=60 --seed=2027 --reset
 *
 * Flags:
 *   --events=N   Number of events to generate (default: 60, min: 10, max: 200)
 *   --seed=N     Deterministic PRNG seed (default: 20270101)
 *   --reset      Remove previously seeded (`seed_*`) docs & snapshots before seeding (default: true)
 *   --no-reset   Keep existing `seed_*` records (not recommended with identical --seed)
 *   --clean-only Delete previously seeded (`seed_*`) records & refresh snapshots without inserting new ones
 */

import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import fs from 'node:fs';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { MongoClient } from 'mongodb';
import {
  BUILTIN_TEMPLATE_IDS,
  calculateFinalRankings,
  calculateGroupStandings,
  calculateTournamentDurationMinutes,
  deriveTournamentRegistrationStatus,
  evaluateTournamentTimeGuidelines,
  formatTimeMinutes,
  getDefaultFieldCountForCategory,
  getSfvAllowedBirthYears,
  getSwissClubs,
  getValidGroupCounts,
  getValidPlayingModes,
  isKinderfussballCategory,
  localizeEventRuleTemplate,
  localizeTournamentRuleTemplate,
  normalizeEventRegulations,
  normalizeTournamentRules,
  parseTimeMinutes,
  rawEventRuleTemplateSchema,
  rawTournamentRuleTemplateSchema,
  resolveTournamentMatches,
  toPublicEventRegulations,
  toPublicTournamentRules,
} from '@pitcheetah/shared';
import { generateTournamentSchedule } from '@pitcheetah/shared/domain/schedule';
import type {
  EventRegulations,
  EventRuleTemplate,
  Group,
  Match,
  PlayingFormat,
  PlayingMode,
  PrivatePlayer,
  RegistrationStatus,
  SfvCategory,
  SfvRegionalAssociation,
  SlotSource,
  StrengthLevel,
  SwissClub,
  Team,
  TeamRegistrationStatus,
  TiebreakerCriterion,
  Tournament,
  TournamentEvent,
  TournamentRuleTemplate,
  TournamentRules,
} from '@pitcheetah/shared';

const scrypt = promisify(scryptCallback);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SEED_PREFIX = 'seed_';

// ---------------------------------------------------------------------------
// Deterministic PRNG (Mulberry32)
// ---------------------------------------------------------------------------
class SeededRng {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  chance(probability: number): boolean {
    return this.next() < probability;
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)]!;
  }

  shuffle<T>(items: readonly T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(this.next() * (i + 1));
      [copy[i], copy[j]] = [copy[j]!, copy[i]!];
    }
    return copy;
  }
}

// ---------------------------------------------------------------------------
// Password hashing (identical to apps/api/src/lib/security.ts)
// ---------------------------------------------------------------------------
async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

function buildGuessablePassword(firstName: string): string {
  const ascii = firstName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z]/g, '');
  return `Pitcheetah-${ascii}-2027!`;
}

function asciiSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
}

// ---------------------------------------------------------------------------
// Date / time helpers
// ---------------------------------------------------------------------------
function addDays(base: Date, days: number): Date {
  const d = new Date(base.getTime());
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function nextWeekendOffset(base: Date, approxDaysAhead: number): Date {
  const target = addDays(base, approxDaysAhead);
  const dow = target.getUTCDay(); // 0=Sun, 6=Sat
  const deltaToSat = dow === 6 ? 0 : dow === 0 ? -1 : 6 - dow;
  return addDays(target, deltaToSat);
}

function minutesToHHMM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Swiss domain catalogs (inspired by turnieragenda.ch)
// ---------------------------------------------------------------------------
const ORGANIZER_PROFILES = [
  { firstName: 'Lukas', lastName: 'Meier', phone: '+41 79 310 11 01', association: 'FVRZ' as const },
  { firstName: 'Fabian', lastName: 'Keller', phone: '+41 79 310 11 02', association: 'AFV' as const },
  { firstName: 'Sandro', lastName: 'Brunner', phone: '+41 79 310 11 03', association: 'FVBJ' as const },
  { firstName: 'Nina', lastName: 'Schmid', phone: '+41 79 310 11 04', association: 'OFV' as const },
  { firstName: 'Marc', lastName: 'Weber', phone: '+41 79 310 11 05', association: 'IFV' as const },
  { firstName: 'Celine', lastName: 'Rochat', phone: '+41 79 310 11 06', association: 'ACVF' as const },
  { firstName: 'Matteo', lastName: 'Bernasconi', phone: '+41 79 310 11 07', association: 'FTC' as const },
  { firstName: 'Janik', lastName: 'Frei', phone: '+41 79 310 11 08', association: 'FVNWS' as const },
  { firstName: 'Laura', lastName: 'Hofer', phone: '+41 79 310 11 09', association: 'SOFV' as const },
  { firstName: 'Reto', lastName: 'Baumann', phone: '+41 79 310 11 10', association: 'FVRZ' as const },
  { firstName: 'Flavio', lastName: 'Giannini', phone: '+41 79 310 11 11', association: 'AVF' as const },
  { firstName: 'Tobias', lastName: 'Steiner', phone: '+41 79 310 11 12', association: 'AFF' as const },
] as const;

const TRAINER_PROFILES = [
  { firstName: 'Marco', lastName: 'Widmer', phone: '+41 78 420 22 01', association: 'FVRZ' as const },
  { firstName: 'Pascal', lastName: 'Bucher', phone: '+41 78 420 22 02', association: 'AFV' as const },
  { firstName: 'Simon', lastName: 'Graf', phone: '+41 78 420 22 03', association: 'OFV' as const },
  { firstName: 'Sarah', lastName: 'Moser', phone: '+41 78 420 22 04', association: 'FVBJ' as const },
  { firstName: 'Dario', lastName: 'Kaufmann', phone: '+41 78 420 22 05', association: 'IFV' as const },
  { firstName: 'Kevin', lastName: 'Wyss', phone: '+41 78 420 22 06', association: 'FVNWS' as const },
  { firstName: 'Elena', lastName: 'Fuchs', phone: '+41 78 420 22 07', association: 'SOFV' as const },
  { firstName: 'David', lastName: 'Roth', phone: '+41 78 420 22 08', association: 'ACGF' as const },
] as const;

const CATEGORIES_G_TO_D: readonly SfvCategory[] = [
  'JUNIOREN_G',
  'JUNIOREN_F',
  'JUNIOREN_E',
  'JUNIOREN_D7',
  'JUNIOREN_D9',
  'JUNIORINNEN_FF7',
  'JUNIORINNEN_FF9',
  'JUNIORINNEN_FF11',
  'JUNIORINNEN_FF14',
];

const CATEGORY_LABELS_DE: Record<SfvCategory, string> = {
  JUNIOREN_G: 'Junioren G',
  JUNIOREN_F: 'Junioren F',
  JUNIOREN_E: 'Junioren E',
  JUNIOREN_D7: 'Junioren D7',
  JUNIOREN_D9: 'Junioren D9',
  JUNIOREN_C: 'Junioren C',
  JUNIOREN_B: 'Junioren B',
  JUNIOREN_A: 'Junioren A',
  JUNIORINNEN_FF7: 'Juniorinnen FF-7',
  JUNIORINNEN_FF9: 'Juniorinnen FF-9',
  JUNIORINNEN_FF11: 'Juniorinnen FF-11',
  JUNIORINNEN_FF14: 'Juniorinnen FF-14',
  JUNIORINNEN_FF17: 'Juniorinnen FF-17',
  JUNIORINNEN_FF21: 'Juniorinnen FF-21',
};

const STRENGTH_LABELS_DE: Record<StrengthLevel, string> = {
  PROMOTION: 'Promotion',
  LEVEL_1: '1. Stärkeklasse',
  LEVEL_2: '2. Stärkeklasse',
  LEVEL_3: '3. Stärkeklasse',
  OPEN: 'offen',
};

function formatTournamentLabel(
  category: SfvCategory,
  strengthLevels: StrengthLevel[],
): string {
  const catLabel = CATEGORY_LABELS_DE[category];
  if (strengthLevels.includes('OPEN') || strengthLevels.length === 0) {
    return `${catLabel} · offen`;
  }
  const levels = strengthLevels.map((l) => STRENGTH_LABELS_DE[l]).join(' & ');
  return `${catLabel} · ${levels}`;
}

const INDOOR_TITLE_TEMPLATES = [
  'Hallenturnier {club}',
  '{club} Hallenmasters',
  'Raiffeisen Hallencup {town}',
  'Junioren-Hallenturnier {town}',
  'Winter-Cup {club}',
  'Neujahrs-Hallenturnier {town}',
  'Futsal Junioren-Cup {town}',
  'Dreikönigs-Hallenturnier {club}',
  'Chlausturnier {club}',
  'Kantonales Hallenmasters {town}',
  'Indoor Kids Cup {town}',
  'Hallen-Juniorenturnier {club}',
];

const OUTDOOR_TITLE_TEMPLATES = [
  'Junioren-Sommerturnier {club}',
  'Auffahrtsturnier {club}',
  'Pfingstturnier {town}',
  'Frühlingsturnier {club}',
  'Raiffeisen Junioren-Cup {town}',
  'Saisonabschluss-Turnier {club}',
  'Herbstturnier {club}',
  'Nachwuchs-Cup {town}',
  'Osterturnier {club}',
  'Sommercup {town}',
  'Kids Festival & Juniorenturnier {club}',
  'Regionales Juniorenturnier {town}',
];

const INDOOR_VENUES = [
  'Dreifachturnhalle {town}',
  'Sporthalle {town}',
  'Mehrzweckhalle {town}',
  'Stadthalle {town}',
  'Schulhaus-Dreifachhalle {town}',
  'Sportzentrum {town}',
];

const OUTDOOR_VENUES = [
  'Sportanlage {town}',
  'Sportplatz {town}',
  'Fussballanlage {town}',
  'Gemeindesportplatz {town}',
  'Sportpark {town}',
  'Fussballplatz {town}',
];

const INDOOR_DESCRIPTIONS = [
  'Beliebtes Junioren-Hallenturnier mit spannenden Spielen auf zwei Feldern. Grosse Festwirtschaft mit warmen Speisen, Kuchenbuffet und Gratis-Parkplätzen direkt bei der Halle.',
  'Traditionelles Winter-Hallenturnier nach SFV-Hallenrichtlinien. Kurze Wartezeiten, faire Spielpläne und tolle Preise für alle teilnehmenden Kinder.',
  'Modernes Hallenmasters für den Nachwuchs von G bis D. Garderoben vor Ort, Live-Resultate auf Grossbildschirm und familienfreundliche Verpflegung.',
];

const OUTDOOR_DESCRIPTIONS = [
  'Grosses Outdoor-Juniorenturnier auf gepflegten Rasen- und Kunstrasenplätzen. Festzelt, Grillstand, Tombola und Spielplatz für Geschwister vorhanden.',
  'Traditionelles Wochenend-Turnier mit kurzer Anreise und kompaktem Turnierablauf. Medaillen für alle Kinder in den Kategorien G und F sowie Pokale für die Top 3.',
  'Sportliches Nachwuchsturnier mit familiärer Atmosphäre. Genügend Parkplätze bei der Sportanlage; Anreise mit ÖV in 5 Gehminuten möglich.',
];

const TEAM_SUFFIXES = ['', '', '', 'a', 'b', 'rot', 'blau', 'weiss', 'gelb', 'schwarz', '1', '2'];

const FIRST_NAMES_FICTIONAL = [
  'Liam', 'Noah', 'Matteo', 'Leon', 'Luca', 'Finn', 'Elias', 'Julian',
  'Nico', 'Tim', 'Mia', 'Emma', 'Sofia', 'Lina', 'Elena', 'Lea',
  'Nora', 'Mila', 'Alina', 'Lara', 'Levin', 'Nevio', 'Mael', 'Nino',
];

const LAST_NAMES_FICTIONAL = [
  'Müller', 'Meier', 'Schmid', 'Keller', 'Weber', 'Huber', 'Schneider', 'Meyer',
  'Steiner', 'Fischer', 'Gerber', 'Brunner', 'Baumann', 'Frei', 'Zimmermann', 'Moser',
  'Widmer', 'Graf', 'Roth', 'Wyss', 'Bucher', 'Berger', 'Hofer', 'Studer',
];

const WEIGHTED_ASSOCIATIONS: readonly SfvRegionalAssociation[] = [
  'FVRZ', 'FVRZ', 'FVRZ', 'FVRZ',
  'AFV', 'AFV', 'AFV',
  'FVBJ', 'FVBJ', 'FVBJ',
  'OFV', 'OFV', 'OFV',
  'IFV', 'IFV',
  'FVNWS', 'FVNWS',
  'SOFV', 'SOFV',
  'ACVF', 'ACVF',
  'AFF',
  'ACGF',
  'ANF',
  'AVF',
  'FTC',
];

function extractTownFromClub(clubName: string): string {
  const cleaned = clubName
    .replace(
      /^(FC|SC|SV|AC|AS|CS|US|ES|BSC|GC|YF|Team|Fussballclub|Sportclub|FCO|FCL|FCB|FCZ)\s+/i,
      '',
    )
    .replace(/\s+\d{2,4}$/, '')
    .trim();
  return cleaned || clubName;
}

// ---------------------------------------------------------------------------
// Rule Templates Loader (reads packages/shared/rule-templates directly)
// ---------------------------------------------------------------------------
interface LoadedTemplates {
  defaultEvent: EventRuleTemplate;
  tournaments: TournamentRuleTemplate[];
  byId: Map<string, TournamentRuleTemplate>;
}

function loadRuleTemplates(): LoadedTemplates {
  const dir = path.join(REPO_ROOT, 'packages/shared/rule-templates');
  const rawEvent = rawEventRuleTemplateSchema.parse(
    JSON.parse(fs.readFileSync(path.join(dir, 'event/default.json'), 'utf8')),
  );
  const defaultEvent = localizeEventRuleTemplate(rawEvent, 'de');

  const tournamentsDir = path.join(dir, 'tournaments');
  const tournaments: TournamentRuleTemplate[] = fs
    .readdirSync(tournamentsDir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((file) => {
      const raw = rawTournamentRuleTemplateSchema.parse(
        JSON.parse(fs.readFileSync(path.join(tournamentsDir, file), 'utf8')),
      );
      return localizeTournamentRuleTemplate(raw, 'de');
    });

  return {
    defaultEvent,
    tournaments,
    byId: new Map(tournaments.map((t) => [t.id, t])),
  };
}

// ---------------------------------------------------------------------------
// Fictional player generator (strictly valid SFV birth years)
// ---------------------------------------------------------------------------
function generateFictionalPlayers(
  rng: SeededRng,
  category: SfvCategory,
  tournamentDate: string,
  maxSquadSize: number,
): PrivatePlayer[] {
  const allowed = getSfvAllowedBirthYears(category, tournamentDate);
  const count = Math.max(5, Math.min(maxSquadSize, rng.int(6, maxSquadSize)));
  const jerseyNumbers = rng.shuffle(
    Array.from({ length: 24 }, (_, idx) => idx + 1),
  );
  const players: PrivatePlayer[] = [];
  for (let i = 0; i < count; i += 1) {
    const birthYear = rng.chance(0.15)
      ? allowed.allowedLowerBirthYear
      : rng.int(allowed.minBirthYear, allowed.maxBirthYear);
    const month = String(rng.int(1, 12)).padStart(2, '0');
    const day = String(rng.int(1, 28)).padStart(2, '0');
    players.push({
      id: `${SEED_PREFIX}p_${i + 1}_${rng.int(1000, 9999)}`,
      firstName: rng.pick(FIRST_NAMES_FICTIONAL),
      lastName: rng.pick(LAST_NAMES_FICTIONAL),
      dateOfBirth: `${birthYear}-${month}-${day}`,
      jerseyNumber: jerseyNumbers[i] ?? i + 1,
    });
  }
  return players;
}

// ---------------------------------------------------------------------------
// Match scoring simulator for PAST_FINISHED and LIVE_TODAY tournaments
// ---------------------------------------------------------------------------
function simulateTournamentMatches(
  rng: SeededRng,
  tournament: {
    _id: string;
    eventId: string;
    playingMode: PlayingMode;
    tiebreakers: TiebreakerCriterion[];
    teams: Array<{ id: string; name: string; clubName: string; groupId: string }>;
    groups: Group[];
    matches: Match[];
  },
  mode: 'ALL_FINISHED' | 'LIVE_IN_PROGRESS',
): { matches: Match[]; activeRoundIndex: number } {
  const matches: Match[] = tournament.matches.map((m) => ({ ...m }));
  const isPostGroup = (m: Match) => m.stage !== 'GROUP';

  // Group matches by kickoffTime to represent rounds
  const kickoffOrder = [...new Set(matches.map((m) => m.kickoffTime))].sort();
  const liveRoundIdx =
    mode === 'LIVE_IN_PROGRESS'
      ? Math.max(1, Math.min(kickoffOrder.length - 2, Math.floor(kickoffOrder.length * 0.45)))
      : kickoffOrder.length;

  for (let idx = 0; idx < matches.length; idx += 1) {
    const match = matches[idx]!;
    const roundIdx = kickoffOrder.indexOf(match.kickoffTime);

    if (mode === 'LIVE_IN_PROGRESS') {
      if (roundIdx > liveRoundIdx) continue;
      if (roundIdx === liveRoundIdx) {
        match.status = 'LIVE';
        match.regularScore = { home: rng.int(0, 3), away: rng.int(0, 3) };
        continue;
      }
    }

    match.status = 'FINISHED';
    const homeGoals = rng.int(0, 5);
    const awayGoals = rng.int(0, 5);
    match.regularScore = { home: homeGoals, away: awayGoals };

    if (isPostGroup(match) && homeGoals === awayGoals) {
      // Knockout / placement draws require unequal penalty shootout scores
      const penWinner = rng.int(3, 5);
      const penLoser = Math.max(1, penWinner - rng.int(1, 2));
      match.penaltyScore = rng.chance(0.5)
        ? { home: penWinner, away: penLoser }
        : { home: penLoser, away: penWinner };
    }
  }

  // If ALL_FINISHED and any group ended in an unbreakable tie, assign deterministic manualRankOrder
  if (mode === 'ALL_FINISHED') {
    const domainTeams: Team[] = tournament.teams.map((t) => ({
      ...t,
      players: [],
    }));
    for (const group of tournament.groups) {
      const gs = calculateGroupStandings(
        group,
        domainTeams,
        matches,
        tournament.tiebreakers,
      );
      if (gs.hasUnresolvedTie) {
        group.manualRankOrder = gs.rows.map((r) => r.teamId);
      }
    }
  }

  return {
    matches,
    activeRoundIndex:
      mode === 'LIVE_IN_PROGRESS' ? liveRoundIdx : Math.max(0, kickoffOrder.length - 1),
  };
}

// ---------------------------------------------------------------------------
// Local snapshot writer (mirrors apps/api/src/services/snapshots.ts)
// ---------------------------------------------------------------------------
async function rebuildLocalSnapshots(
  db: ReturnType<MongoClient['db']>,
  snapshotDir: string,
  templates: LoadedTemplates,
) {
  const eventsCol = db.collection('events');
  const tournamentsCol = db.collection('tournaments');

  const publishedEvents = await eventsCol
    .find({ published: true })
    .sort({ startDate: 1 })
    .toArray();

  await mkdir(path.join(snapshotDir, 'events'), { recursive: true });
  await mkdir(path.join(snapshotDir, 'tournaments'), { recursive: true });

  const directoryItems: Array<Record<string, unknown>> = [];
  let tournamentSnapshotsWritten = 0;

  for (const ev of publishedEvents) {
    const eventId = String(ev._id);
    const tours = await tournamentsCol
      .find({ eventId })
      .sort({ date: 1, startTime: 1 })
      .toArray();

    const contactEmail = ev.contactEmailVerified
      ? ev.contactEmail
      : ev.lastVerifiedContactEmail;

    const toSummary = (tour: Record<string, unknown>) => {
      const pseudoEvent = {
        published: Boolean(ev.published),
        registrationOpensAt: ev.registrationOpensAt as string | undefined,
        registrationClosesAt: ev.registrationClosesAt as string | undefined,
      } as TournamentEvent;
      const confirmedTeamsCount = Number(tour.confirmedTeamsCount ?? 0);
      const pseudoTour = {
        cancelled: Boolean(tour.cancelledAt) || tour.registrationStatus === 'CANCELLED',
        confirmedTeamsCount,
        maxTeams: Number(tour.maxTeams ?? 0),
        registrationOpen: Boolean(tour.registrationOpen),
        schedulePublished: Boolean(tour.schedulePublished),
        matches: (tour.matches ?? []) as Match[],
        registrations: Array.from({ length: confirmedTeamsCount }, () => ({
          status: 'CONFIRMED' as const,
        })),
      } as unknown as Tournament;

      const durationInput = {
        id: String(tour._id),
        startTime: String(tour.startTime ?? '') || '09:00',
        maxTeams: Number(tour.maxTeams),
        groupCount: Number(tour.groupCount ?? 1),
        fieldCount: Number(tour.fieldCount),
        playingMode: (tour.playingMode ?? 'GROUP_ONLY') as PlayingMode,
        includeLowerPlacementGames: Boolean(tour.includeLowerPlacementGames),
        playTimeMinutes: Number(tour.playTimeMinutes),
        pauseMinutes: Number(tour.pauseMinutes),
      };
      const totalDurationMinutes = calculateTournamentDurationMinutes(durationInput);
      const startTimeStr = String(tour.startTime ?? '');
      const estimatedEndTime =
        startTimeStr && startTimeStr.includes(':')
          ? formatTimeMinutes(parseTimeMinutes(startTimeStr) + totalDurationMinutes)
          : undefined;
      const guidelines = evaluateTournamentTimeGuidelines(durationInput);

      return {
        id: String(tour._id),
        eventId: String(tour.eventId),
        customName: String(tour.customName),
        sfvCategory: tour.sfvCategory as SfvCategory,
        strengthLevels: (tour.strengthLevels ?? ['OPEN']) as StrengthLevel[],
        date: String(tour.date ?? ''),
        startTime: startTimeStr,
        maxTeams: Number(tour.maxTeams),
        confirmedTeamsCount,
        groupCount: Number(tour.groupCount ?? 1),
        fieldCount: Number(tour.fieldCount),
        playersOnPitch: tour.playersOnPitch as PlayingFormat,
        maxSquadSize: Number(tour.maxSquadSize),
        withReferee: Boolean(tour.withReferee),
        ...(tour.entryFeeChf !== undefined ? { entryFeeChf: Number(tour.entryFeeChf) } : {}),
        playingMode: (tour.playingMode ?? 'GROUP_ONLY') as PlayingMode,
        includeLowerPlacementGames: Boolean(tour.includeLowerPlacementGames),
        playTimeMinutes: Number(tour.playTimeMinutes),
        pauseMinutes: Number(tour.pauseMinutes),
        totalDurationMinutes,
        ...(estimatedEndTime ? { estimatedEndTime } : {}),
        minMatchesPerTeam: guidelines.minMatchesPerTeam,
        minPlayTimeMinutes: guidelines.minPlayTimeMinutes,
        showScoresPublicly: Boolean(tour.showScoresPublicly),
        schedulePublished: Boolean(tour.schedulePublished),
        registrationOpen: Boolean(tour.registrationOpen),
        registrationStatus: deriveTournamentRegistrationStatus(
          pseudoEvent,
          pseudoTour,
        ) as RegistrationStatus,
      };
    };

    const projectEventRegs = toPublicEventRegulations(
      normalizeEventRegulations(
        ev.regulations as EventRegulations,
        templates.defaultEvent,
      ),
    );

    const projectTourRules = (tour: Record<string, unknown>) => {
      const normalized = normalizeTournamentRules(
        tour.rules as TournamentRules,
        templates.tournaments,
        tour.sfvCategory as SfvCategory,
      );
      return toPublicTournamentRules(
        normalized,
        templates.byId.get(normalized.templateId),
        tour.sfvCategory as SfvCategory,
      );
    };

    const eventPayload = {
      generatedAt: new Date().toISOString(),
      id: eventId,
      name: ev.name,
      clubName: ev.clubName,
      regionalAssociation: ev.regionalAssociation,
      venue: ev.venue,
      ...(ev.description ? { description: ev.description } : {}),
      ...(contactEmail ? { contactEmail } : {}),
      startDate: ev.startDate,
      endDate: ev.endDate,
      tournamentDays: ev.tournamentDays,
      ...(ev.registrationOpensAt ? { registrationOpensAt: ev.registrationOpensAt } : {}),
      ...(ev.registrationClosesAt ? { registrationClosesAt: ev.registrationClosesAt } : {}),
      regulations: projectEventRegs,
      tournaments: tours.map((t) => ({
        ...toSummary(t),
        rules: projectTourRules(t),
      })),
    };

    await writeFile(
      path.join(snapshotDir, 'events', `${eventId}.json`),
      JSON.stringify(eventPayload),
      'utf8',
    );

    directoryItems.push({
      id: eventId,
      name: ev.name,
      clubName: ev.clubName,
      regionalAssociation: ev.regionalAssociation,
      venue: ev.venue,
      startDate: ev.startDate,
      endDate: ev.endDate,
      tournamentDays: ev.tournamentDays,
      ...(ev.registrationOpensAt ? { registrationOpensAt: ev.registrationOpensAt } : {}),
      ...(ev.registrationClosesAt ? { registrationClosesAt: ev.registrationClosesAt } : {}),
      tournaments: tours.map((t) => toSummary(t)),
    });

    for (const tour of tours) {
      const tourId = String(tour._id);
      const showScores = Boolean(tour.showScoresPublicly);
      const schedulePublished = Boolean(tour.schedulePublished);
      const tourTeams = (tour.teams ?? []) as Array<{
        id: string;
        name: string;
        clubName: string;
        groupId: string;
        registrationId?: string;
      }>;
      const tourGroups = (tour.groups ?? []) as Group[];
      const tourMatches = (tour.matches ?? []) as Match[];

      if (!schedulePublished) {
        const approvedTeams = tourTeams
          .filter((t) => Boolean(t.registrationId) || Boolean(t.clubName))
          .map((t) => ({
            id: t.id,
            name: t.name,
            clubName: t.clubName,
            groupId: '',
          }))
          .sort((a, b) => a.name.localeCompare(b.name, 'de-CH'));

        const tourPayload = {
          generatedAt: new Date().toISOString(),
          event: {
            id: eventId,
            name: ev.name,
            clubName: ev.clubName,
            regionalAssociation: ev.regionalAssociation,
            venue: ev.venue,
            ...(ev.registrationOpensAt ? { registrationOpensAt: ev.registrationOpensAt } : {}),
            ...(ev.registrationClosesAt ? { registrationClosesAt: ev.registrationClosesAt } : {}),
          },
          tournament: toSummary(tour),
          rules: projectTourRules(tour),
          teams: approvedTeams,
          groups: [],
          matches: [],
        };

        await writeFile(
          path.join(snapshotDir, 'tournaments', `${tourId}.json`),
          JSON.stringify(tourPayload),
          'utf8',
        );
        tournamentSnapshotsWritten += 1;
        continue;
      }

      const hasStarted = tourMatches.some((m) => m.status !== 'SCHEDULED');

      const participantIds = new Set([
        ...tourTeams.map((t) => t.id),
        ...tourGroups.flatMap((g) => g.teamIds),
        ...tourMatches
          .flatMap((m) => [m.homeSlot, m.awaySlot])
          .filter(
            (slot): slot is Extract<SlotSource, { type: 'TEAM' }> =>
              slot.type === 'TEAM',
          )
          .map((slot) => slot.teamId),
      ]);

      const sortedParticipantIds = [...participantIds].sort((a, b) =>
        a.localeCompare(b),
      );
      const teamById = new Map(tourTeams.map((t) => [t.id, t]));
      const groupByTeamId = new Map(
        tourGroups.flatMap((g) => g.teamIds.map((id) => [id, g.id] as const)),
      );
      const publicTeamNames = new Map<string, string>(
        sortedParticipantIds.map((teamId, idx) => {
          const team = teamById.get(teamId);
          const isAssigned = Boolean(team?.registrationId || team?.clubName);
          return [
            teamId,
            isAssigned && team?.name ? team.name : `Team ${idx + 1}`,
          ];
        }),
      );

      let publicStandings:
        | {
            groupStandings: ReturnType<typeof calculateGroupStandings>[];
            finalStandings: ReturnType<typeof calculateFinalRankings>;
          }
        | undefined;

      if (showScores && hasStarted) {
        const domainTeams: Team[] = tourTeams.map((t) => ({
          id: t.id,
          name: t.name,
          clubName: t.clubName,
          groupId: t.groupId,
          players: [],
        }));
        const groupStandings = tourGroups.map((g) =>
          calculateGroupStandings(
            g,
            domainTeams,
            tourMatches,
            (tour.tiebreakers ?? [
              'POINTS',
              'GOAL_DIFFERENCE',
              'GOALS_SCORED',
              'HEAD_TO_HEAD',
            ]) as TiebreakerCriterion[],
          ),
        );
        const pseudoTour = {
          id: tourId,
          eventId,
          teams: domainTeams,
          groups: tourGroups,
          matches: tourMatches,
          tiebreakers: tour.tiebreakers,
          playingMode: tour.playingMode,
        } as unknown as Tournament;
        const resolvedMatches = resolveTournamentMatches(
          pseudoTour,
          groupStandings,
        );
        const finalStandings = calculateFinalRankings(
          pseudoTour,
          groupStandings,
          resolvedMatches,
        );

        publicStandings = {
          groupStandings: groupStandings.map((gs) => ({
            ...gs,
            rows: gs.rows.map((row) => ({
              ...row,
              teamName: publicTeamNames.get(row.teamId) ?? row.teamName,
              clubName: teamById.get(row.teamId)?.clubName ?? row.clubName,
            })),
          })),
          finalStandings: finalStandings.map((row) => ({
            ...row,
            teamName: publicTeamNames.get(row.teamId) ?? row.teamName,
            clubName: teamById.get(row.teamId)?.clubName ?? row.clubName,
          })),
        };
      }

      const tourPayload = {
        generatedAt: new Date().toISOString(),
        event: {
          id: eventId,
          name: ev.name,
          clubName: ev.clubName,
          regionalAssociation: ev.regionalAssociation,
          venue: ev.venue,
          ...(ev.registrationOpensAt ? { registrationOpensAt: ev.registrationOpensAt } : {}),
          ...(ev.registrationClosesAt ? { registrationClosesAt: ev.registrationClosesAt } : {}),
        },
        tournament: toSummary(tour),
        rules: projectTourRules(tour),
        teams: sortedParticipantIds.map((teamId) => {
          const t = teamById.get(teamId);
          const isAssigned = Boolean(t?.registrationId || t?.clubName);
          return {
            id: teamId,
            name: publicTeamNames.get(teamId) ?? 'Team',
            clubName: isAssigned ? t?.clubName ?? '' : '',
            groupId: t?.groupId || groupByTeamId.get(teamId) || '',
          };
        }),
        groups: tourGroups.map((g) => ({
          id: g.id,
          name: g.name,
          teamIds: g.teamIds,
          ...(g.manualRankOrder !== undefined
            ? { manualRankOrder: g.manualRankOrder }
            : {}),
        })),
        matches: tourMatches.map((m) => ({
          id: m.id,
          tournamentId: m.tournamentId,
          stage: m.stage,
          ...(m.stageLabelKey !== undefined ? { stageLabelKey: m.stageLabelKey } : {}),
          ...(m.placementRank !== undefined ? { placementRank: m.placementRank } : {}),
          ...(m.groupId !== undefined ? { groupId: m.groupId } : {}),
          fieldNumber: m.fieldNumber,
          kickoffTime: m.kickoffTime,
          homeSlot: m.homeSlot,
          awaySlot: m.awaySlot,
          status: m.status,
          ...(showScores && m.regularScore !== undefined
            ? { regularScore: m.regularScore }
            : {}),
          ...(showScores && m.penaltyScore !== undefined
            ? { penaltyScore: m.penaltyScore }
            : {}),
          ...(m.forfeitedSide !== undefined ? { forfeitedSide: m.forfeitedSide } : {}),
        })),
        ...(publicStandings ?? {}),
      };

      await writeFile(
        path.join(snapshotDir, 'tournaments', `${tourId}.json`),
        JSON.stringify(tourPayload),
        'utf8',
      );
      tournamentSnapshotsWritten += 1;
    }
  }

  await writeFile(
    path.join(snapshotDir, 'directory.json'),
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      items: directoryItems,
    }),
    'utf8',
  );

  return {
    eventsPublished: directoryItems.length,
    tournamentsPublished: tournamentSnapshotsWritten,
  };
}

// ---------------------------------------------------------------------------
// CLI argument parser & local safety guard
// ---------------------------------------------------------------------------
function parseCliArgs(argv: string[]) {
  let eventsCount = 60;
  let seed = 20270101;
  let reset = true;
  let cleanOnly = false;

  for (const arg of argv) {
    if (arg.startsWith('--events=')) {
      const val = Number.parseInt(arg.slice('--events='.length), 10);
      if (Number.isFinite(val) && val >= 10 && val <= 200) eventsCount = val;
    } else if (arg.startsWith('--seed=')) {
      const val = Number.parseInt(arg.slice('--seed='.length), 10);
      if (Number.isFinite(val)) seed = val;
    } else if (arg === '--no-reset') {
      reset = false;
    } else if (arg === '--reset') {
      reset = true;
    } else if (arg === '--clean-only') {
      cleanOnly = true;
    }
  }

  return { eventsCount, seed, reset, cleanOnly };
}

function assertLocalMongoUri(uri: string): void {
  const lower = uri.toLowerCase();
  const isLocal =
    lower.includes('127.0.0.1') ||
    lower.includes('localhost') ||
    lower.includes('[::1]');
  if (!isLocal || lower.includes('firestore.goog')) {
    throw new Error(
      `Refusing to seed non-local MongoDB URI. This script is strictly for local development.`,
    );
  }
}

// ---------------------------------------------------------------------------
// Main seeding routine
// ---------------------------------------------------------------------------
async function main() {
  const { eventsCount, seed, reset, cleanOnly } = parseCliArgs(
    process.argv.slice(2),
  );
  const mongoUri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017';
  const mongoDbName = process.env.MONGODB_DB ?? 'pitcheetah';
  const snapshotLocalDir = process.env.SNAPSHOT_LOCAL_DIR
    ? path.resolve(REPO_ROOT, 'apps/api', process.env.SNAPSHOT_LOCAL_DIR)
    : path.resolve(REPO_ROOT, 'apps/api/data/snapshots');

  assertLocalMongoUri(mongoUri);

  const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();

  try {
    const db = client.db(mongoDbName);
    const templates = loadRuleTemplates();
    const clubs = await getSwissClubs();
    const clubsByAssoc = new Map<SfvRegionalAssociation, SwissClub[]>();
    for (const club of clubs) {
      const list = clubsByAssoc.get(club.regionalAssociation) ?? [];
      list.push(club);
      clubsByAssoc.set(club.regionalAssociation, list);
    }

    const seedRegex = { $regex: `^${SEED_PREFIX}` };

    if (reset || cleanOnly) {
      await Promise.all([
        db.collection('users').deleteMany({ _id: seedRegex }),
        db.collection('events').deleteMany({ _id: seedRegex }),
        db.collection('tournaments').deleteMany({ _id: seedRegex }),
        db.collection('registrations').deleteMany({ _id: seedRegex }),
        db.collection('activity_logs').deleteMany({ _id: seedRegex }),
      ]);

      // Remove stale seed_*.json snapshots
      for (const sub of ['events', 'tournaments']) {
        const dirPath = path.join(snapshotLocalDir, sub);
        if (fs.existsSync(dirPath)) {
          const files = await readdir(dirPath);
          await Promise.all(
            files
              .filter((f) => f.startsWith(SEED_PREFIX) && f.endsWith('.json'))
              .map((f) => rm(path.join(dirPath, f), { force: true })),
          );
        }
      }
      console.log('Cleared previous seed_* documents and snapshots.');
    }

    if (cleanOnly) {
      const snapStats = await rebuildLocalSnapshots(
        db,
        snapshotLocalDir,
        templates,
      );
      console.log(
        `Clean complete. Rebuilt local snapshots (${snapStats.eventsPublished} events, ${snapStats.tournamentsPublished} tournaments).`,
      );
      return;
    }

    const rng = new SeededRng(seed);
    const now = new Date();
    const nowIso = now.toISOString();

    // 1. Create 12 Organizers + 8 Trainers
    const organizerCredentials: Array<{
      id: string;
      name: string;
      email: string;
      password: string;
      club: SwissClub;
    }> = [];
    const trainerCredentials: Array<{
      id: string;
      name: string;
      email: string;
      password: string;
      phone: string;
      club: SwissClub;
    }> = [];

    const userDocs: Array<Record<string, unknown>> = [];

    for (let i = 0; i < ORGANIZER_PROFILES.length; i += 1) {
      const p = ORGANIZER_PROFILES[i]!;
      const pool = clubsByAssoc.get(p.association) ?? clubs;
      const club = rng.pick(pool);
      const id = `${SEED_PREFIX}u_org_${String(i + 1).padStart(2, '0')}`;
      const email = `${asciiSlug(p.firstName)}.${asciiSlug(p.lastName)}@seed.pitcheetah.local`;
      const password = buildGuessablePassword(p.firstName);
      const passwordHash = await hashPassword(password);
      const fullName = `${p.firstName} ${p.lastName}`;

      organizerCredentials.push({ id, name: fullName, email, password, club });
      userDocs.push({
        _id: id,
        email,
        passwordHash,
        firstName: p.firstName,
        lastName: p.lastName,
        name: fullName,
        phone: p.phone,
        defaultClubName: club.name,
        defaultClubSfvClubNumber: club.sfvClubNumber,
        emailVerified: true,
        platformAdmin: false,
        canCreateEvents: true,
        sessionIds: [],
        savedTeams: [],
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    }

    for (let i = 0; i < TRAINER_PROFILES.length; i += 1) {
      const p = TRAINER_PROFILES[i]!;
      const pool = clubsByAssoc.get(p.association) ?? clubs;
      const club = rng.pick(pool);
      const id = `${SEED_PREFIX}u_trn_${String(i + 1).padStart(2, '0')}`;
      const email = `${asciiSlug(p.firstName)}.${asciiSlug(p.lastName)}@seed.pitcheetah.local`;
      const password = buildGuessablePassword(p.firstName);
      const passwordHash = await hashPassword(password);
      const fullName = `${p.firstName} ${p.lastName}`;

      trainerCredentials.push({
        id,
        name: fullName,
        email,
        password,
        phone: p.phone,
        club,
      });
      userDocs.push({
        _id: id,
        email,
        passwordHash,
        firstName: p.firstName,
        lastName: p.lastName,
        name: fullName,
        phone: p.phone,
        defaultClubName: club.name,
        defaultClubSfvClubNumber: club.sfvClubNumber,
        emailVerified: true,
        platformAdmin: false,
        canCreateEvents: false,
        sessionIds: [],
        savedTeams: [
          {
            id: `${SEED_PREFIX}saved_team_${i + 1}`,
            clubName: club.name,
            teamSuffix: rng.pick(['a', 'rot', 'blau', '']),
            sfvCategory: rng.pick(['JUNIOREN_E', 'JUNIOREN_D7', 'JUNIOREN_F']),
            players: generateFictionalPlayers(rng, 'JUNIOREN_E', toIsoDate(now), 9),
          },
        ],
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    }

    await db.collection('users').insertMany(userDocs);

    // 2. Plan Event scenarios for balanced distribution
    type EventScenario =
      | 'PAST_FINISHED'
      | 'LIVE_TODAY'
      | 'FUTURE_PRE_REG'
      | 'FUTURE_REG_CLOSED'
      | 'FUTURE_REG_OPEN';

    const scenarioPlan: EventScenario[] = [];
    const pastCount = Math.max(4, Math.round(eventsCount * 0.1));
    const liveCount = Math.max(2, Math.round(eventsCount * 0.05));
    const preRegCount = Math.max(6, Math.round(eventsCount * 0.15));
    const regClosedCount = Math.max(6, Math.round(eventsCount * 0.15));
    const regOpenCount = Math.max(
      1,
      eventsCount - pastCount - liveCount - preRegCount - regClosedCount,
    );

    for (let i = 0; i < pastCount; i += 1) scenarioPlan.push('PAST_FINISHED');
    for (let i = 0; i < liveCount; i += 1) scenarioPlan.push('LIVE_TODAY');
    for (let i = 0; i < preRegCount; i += 1) scenarioPlan.push('FUTURE_PRE_REG');
    for (let i = 0; i < regClosedCount; i += 1) scenarioPlan.push('FUTURE_REG_CLOSED');
    for (let i = 0; i < regOpenCount; i += 1) scenarioPlan.push('FUTURE_REG_OPEN');

    const shuffledScenarios = rng.shuffle(scenarioPlan);
    const eventDocs: Array<Record<string, unknown>> = [];
    const tournamentDocs: Array<Record<string, unknown>> = [];
    const registrationDocs: Array<Record<string, unknown>> = [];

    const stats = {
      eventsByScenario: new Map<EventScenario, number>(),
      indoorEvents: 0,
      outdoorEvents: 0,
      tournamentsTotal: 0,
      knockoutTournaments: 0,
      nonKnockoutTournaments: 0,
      fullyBookedTournaments: 0,
      partiallyBookedTournaments: 0,
      registrationsTotal: 0,
    };

    const defaultEventRegulations: EventRegulations = {
      entries: templates.defaultEvent.entries.map((entry) => ({
        id: `evrule_${entry.key}`,
        templateKey: entry.key,
        title: entry.title,
        explanation: entry.explanation,
        enabled: entry.defaultEnabled,
      })),
    };

    for (let evIdx = 0; evIdx < eventsCount; evIdx += 1) {
      const scenario = shuffledScenarios[evIdx]!;
      stats.eventsByScenario.set(
        scenario,
        (stats.eventsByScenario.get(scenario) ?? 0) + 1,
      );

      const eventId = `${SEED_PREFIX}ev_${String(evIdx + 1).padStart(3, '0')}`;
      const assoc = rng.pick(WEIGHTED_ASSOCIATIONS);
      const assocClubs = clubsByAssoc.get(assoc) ?? clubs;
      const hostClub = rng.pick(assocClubs);
      const town = extractTownFromClub(hostClub.name);

      // Assign 1 primary organizer (+ 30% chance of a co-organizer)
      const primaryOrg = organizerCredentials[evIdx % organizerCredentials.length]!;
      const coOrg = rng.chance(0.3)
        ? organizerCredentials[(evIdx + 3) % organizerCredentials.length]!
        : undefined;
      const organizers = coOrg && coOrg.id !== primaryOrg.id
        ? [primaryOrg, coOrg]
        : [primaryOrg];

      // Determine dates & registration window based on scenario
      let startDateObj: Date;
      let regOpensAt: Date;
      let regClosesAt: Date;

      if (scenario === 'PAST_FINISHED') {
        startDateObj = nextWeekendOffset(now, -rng.int(7, 45));
        if (startDateObj >= addDays(now, -2)) {
          startDateObj = addDays(now, -rng.int(7, 21));
        }
        regOpensAt = addDays(startDateObj, -75);
        regClosesAt = addDays(startDateObj, -10);
      } else if (scenario === 'LIVE_TODAY') {
        startDateObj = now;
        regOpensAt = addDays(now, -60);
        regClosesAt = addDays(now, -5);
      } else if (scenario === 'FUTURE_PRE_REG') {
        startDateObj = nextWeekendOffset(now, rng.int(60, 175));
        regOpensAt = addDays(now, rng.int(5, 35));
        regClosesAt = addDays(startDateObj, -10);
      } else if (scenario === 'FUTURE_REG_CLOSED') {
        startDateObj = nextWeekendOffset(now, rng.int(3, 18));
        if (startDateObj <= now) startDateObj = addDays(now, rng.int(4, 12));
        regOpensAt = addDays(now, -60);
        regClosesAt = addDays(now, -rng.int(1, 7));
      } else {
        // FUTURE_REG_OPEN
        startDateObj = nextWeekendOffset(now, rng.int(18, 180));
        regOpensAt = addDays(now, -rng.int(5, 40));
        regClosesAt = addDays(startDateObj, -rng.int(5, 14));
        if (regClosesAt <= now) {
          regClosesAt = addDays(now, rng.int(3, 10));
        }
      }

      // Indoor vs Outdoor — align roughly with season while ensuring strong mix (~45% indoor / ~55% outdoor)
      const month = startDateObj.getUTCMonth() + 1;
      const isWinterMonth = month === 11 || month === 12 || month === 1 || month === 2 || month === 3;
      const isIndoor = isWinterMonth ? rng.chance(0.75) : rng.chance(0.25);
      if (isIndoor) stats.indoorEvents += 1;
      else stats.outdoorEvents += 1;

      const titleTemplate = rng.pick(
        isIndoor ? INDOOR_TITLE_TEMPLATES : OUTDOOR_TITLE_TEMPLATES,
      );
      const eventName = titleTemplate
        .replace('{club}', hostClub.name)
        .replace('{town}', town);
      const venue = rng
        .pick(isIndoor ? INDOOR_VENUES : OUTDOOR_VENUES)
        .replace('{town}', town);
      const description = rng.pick(
        isIndoor ? INDOOR_DESCRIPTIONS : OUTDOOR_DESCRIPTIONS,
      );

      // 1 or 2 tournament days (LIVE_TODAY is always 1 day so all live matches are today)
      const numDays = scenario === 'LIVE_TODAY' ? 1 : rng.chance(0.65) ? 2 : 1;
      const tournamentDays = Array.from({ length: numDays }, (_, d) =>
        toIsoDate(addDays(startDateObj, d)),
      );
      const startDate = tournamentDays[0]!;
      const endDate = tournamentDays[tournamentDays.length - 1]!;
      const defaultEntryFeeChf = rng.pick([80, 90, 100, 110, 120, 130, 140, 150]);

      const eventCode = `PT${String(evIdx + 101)}`;
      const deskPasswordHash = await hashPassword(`Desk-${eventCode}-2027!`);

      const eventRegulations: EventRegulations = {
        entries: defaultEventRegulations.entries.map((e) => ({ ...e })),
        ...(rng.chance(0.35)
          ? {
              cancellationAddendum:
                'Bei kurzfristigen Ausfällen am Turniertag bitte direkt die Turnierleitung telefonisch informieren.',
            }
          : {}),
      };

      const eventDoc = {
        _id: eventId,
        name: eventName,
        clubName: hostClub.name,
        regionalAssociation: assoc,
        venue,
        description,
        contactEmail: primaryOrg.email,
        contactEmailVerified: true,
        lastVerifiedContactEmail: primaryOrg.email,
        tournamentDays,
        startDate,
        endDate,
        dayStartTime: '08:00',
        dayEndTime: '19:30',
        defaultEntryFeeChf,
        published: true,
        registrationOpensAt: regOpensAt.toISOString(),
        registrationClosesAt: regClosesAt.toISOString(),
        organizerUserIds: organizers.map((o) => o.id),
        organizerEmails: organizers.map((o) => o.email),
        sharedDesk: {
          eventCode,
          passwordHash: deskPasswordHash,
          tokenVersion: 1,
        },
        regulations: eventRegulations,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      eventDocs.push(eventDoc);

      // Build 2–4 sequential tournaments for this event (strictly categories G to D)
      const desiredTours = numDays === 2 ? rng.int(3, 4) : rng.int(2, 3);
      const chosenCategories = rng.shuffle(CATEGORIES_G_TO_D).slice(0, desiredTours);

      // Track next available minute per day so tournaments never overlap
      const dayCursorMinutes = new Map<string, number>(
        tournamentDays.map((d) => [d, 8 * 60 + 30]), // start at 08:30
      );

      for (let tIdx = 0; tIdx < chosenCategories.length; tIdx += 1) {
        const category = chosenCategories[tIdx]!;
        const isKifu = isKinderfussballCategory(category);
        const tourId = `${SEED_PREFIX}t_${String(evIdx + 1).padStart(3, '0')}_${tIdx + 1}`;

        const strengthLevels: StrengthLevel[] = isKifu
          ? ['OPEN']
          : rng.pick([
              ['PROMOTION'],
              ['LEVEL_1'],
              ['LEVEL_1', 'LEVEL_2'],
              ['LEVEL_2'],
              ['LEVEL_2', 'LEVEL_3'],
              ['LEVEL_3'],
              ['OPEN'],
            ]);

        const maxTeams = rng.pick(isKifu ? [6, 8] : [6, 8, 9, 10, 12]);
        const validGroupCounts = getValidGroupCounts(maxTeams);
        const groupCount =
          maxTeams >= 8 && validGroupCounts.includes(2) && rng.chance(0.75)
            ? 2
            : rng.pick(validGroupCounts);
        const validModes = getValidPlayingModes(groupCount);

        // Explicitly balance knockout vs non-knockout playing modes
        const koModes = validModes.filter(
          (m) => m === 'GROUP_AND_KNOCKOUT' || m === 'GROUP_AND_KNOCKOUT_PLACEMENT',
        );
        const nonKoModes = validModes.filter(
          (m) => m === 'GROUP_ONLY' || m === 'GROUP_AND_PLACEMENT',
        );
        const preferKo = !isKifu && koModes.length > 0 && rng.chance(0.6);
        const playingMode: PlayingMode = preferKo
          ? rng.pick(koModes)
          : nonKoModes.length > 0
            ? rng.pick(nonKoModes)
            : rng.pick(validModes);

        const includeLowerPlacementGames =
          playingMode === 'GROUP_AND_KNOCKOUT_PLACEMENT' ||
          playingMode === 'GROUP_AND_PLACEMENT';

        const fieldCount = isIndoor
          ? rng.pick([1, 2])
          : Math.max(getDefaultFieldCountForCategory(category), rng.pick([1, 2, 3]));
        const playTimeMinutes = isIndoor ? rng.pick([9, 10, 12]) : rng.pick([10, 12, 14]);
        const pauseMinutes = rng.pick([2, 3]);

        const playersOnPitch: PlayingFormat = isIndoor
          ? category === 'JUNIOREN_G' || category === 'JUNIORINNEN_FF7'
            ? '4v4'
            : category === 'JUNIOREN_F' || category === 'JUNIORINNEN_FF9'
              ? '5v5'
              : '5v5'
          : category === 'JUNIOREN_G' || category === 'JUNIORINNEN_FF7'
            ? '4v4'
            : category === 'JUNIOREN_F' || category === 'JUNIORINNEN_FF9'
              ? '5v5'
              : category === 'JUNIOREN_E' || category === 'JUNIORINNEN_FF11'
                ? '7v7'
                : category === 'JUNIOREN_D7'
                  ? '7v7'
                  : '9v9';

        const maxSquadSize =
          playersOnPitch === '4v4'
            ? 7
            : playersOnPitch === '5v5'
              ? 9
              : playersOnPitch === '7v7'
                ? 11
                : 13;

        const durationMinutes = calculateTournamentDurationMinutes({
          maxTeams,
          groupCount,
          fieldCount,
          playTimeMinutes,
          pauseMinutes,
          playingMode,
          includeLowerPlacementGames,
        });

        // Pick day with earliest free cursor that fits within day window (up to 20:30)
        let chosenDay: string | undefined;
        let startMin = 8 * 60 + 30;
        for (const day of tournamentDays) {
          const cursor = dayCursorMinutes.get(day)!;
          if (cursor + durationMinutes <= 20 * 60 + 30) {
            chosenDay = day;
            startMin = cursor;
            break;
          }
        }
        if (!chosenDay) {
          // Skip adding another tournament if all days are full
          continue;
        }
        // Advance cursor by duration + 15 min buffer (rounded to 15 min)
        const nextCursor = Math.ceil((startMin + durationMinutes + 15) / 15) * 15;
        dayCursorMinutes.set(chosenDay, nextCursor);

        const templateId = isIndoor
          ? rng.chance(0.55)
            ? BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL
            : BUILTIN_TEMPLATE_IDS.INDOOR_HALL
          : BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR;
        const tpl = templates.byId.get(templateId)!;

        const showScoresPublicly = isKifu ? rng.chance(0.15) : rng.chance(0.92);
        const playerListRequired = isKifu ? rng.chance(0.25) : rng.chance(0.75);
        const withReferee = isKifu ? rng.chance(0.25) : rng.chance(0.85);
        const entryFeeChf = isKifu
          ? Math.max(50, defaultEntryFeeChf - 30)
          : defaultEntryFeeChf;

        const tiebreakers: TiebreakerCriterion[] = [
          'POINTS',
          'GOAL_DIFFERENCE',
          'GOALS_SCORED',
          'HEAD_TO_HEAD',
        ];

        // Decide how many teams are confirmed/paid/pending/waitlisted
        let confirmedTarget = 0;
        let pendingTarget = 0;
        let waitlistTarget = 0;
        let schedulePublished = false;
        let registrationOpen = true;

        if (scenario === 'PAST_FINISHED' || scenario === 'LIVE_TODAY') {
          confirmedTarget = maxTeams;
          schedulePublished = true;
          registrationOpen = false;
        } else if (scenario === 'FUTURE_PRE_REG') {
          confirmedTarget = 0;
          schedulePublished = false;
          registrationOpen = true;
        } else if (scenario === 'FUTURE_REG_CLOSED') {
          const isFull = rng.chance(0.65);
          confirmedTarget = isFull ? maxTeams : rng.int(Math.max(2, maxTeams - 3), maxTeams - 1);
          schedulePublished = isFull && rng.chance(0.8);
          registrationOpen = false;
        } else {
          // FUTURE_REG_OPEN: rich mix of fully booked (WAITLIST), half-full (OPEN), and low-fill (OPEN)
          const fillRoll = rng.next();
          if (fillRoll < 0.32) {
            // Fully booked!
            confirmedTarget = maxTeams;
            waitlistTarget = rng.int(1, 3);
            schedulePublished = false;
            registrationOpen = true;
          } else if (fillRoll < 0.72) {
            // Partially filled (not enough teams yet)
            confirmedTarget = rng.int(2, Math.max(2, maxTeams - 2));
            pendingTarget = rng.int(0, 2);
            schedulePublished = false;
            registrationOpen = true;
          } else {
            // Very early / almost empty
            confirmedTarget = rng.int(0, 2);
            pendingTarget = rng.int(0, 1);
            schedulePublished = false;
            registrationOpen = true;
          }
        }

        // Create registrations with realistic Swiss clubs (preferring same Regionalverband + neighbors)
        const visitingPool = rng.shuffle([
          ...assocClubs.slice(0, 40),
          ...rng.shuffle(clubs).slice(0, 20),
        ]);
        const usedTeamNames = new Set<string>();
        const confirmedRegs: Array<{
          _id: string;
          teamName: string;
          clubName: string;
        }> = [];

        const makeReg = (
          regSeq: number,
          status: TeamRegistrationStatus,
        ) => {
          const club = visitingPool[regSeq % visitingPool.length] ?? hostClub;
          const suffix = rng.pick(TEAM_SUFFIXES);
          let teamName = suffix ? `${club.name} ${suffix}` : club.name;
          if (usedTeamNames.has(teamName)) {
            teamName = `${club.name} ${regSeq + 1}`;
          }
          usedTeamNames.add(teamName);

          const trainer = rng.pick(trainerCredentials);
          const regId = `${SEED_PREFIX}reg_${tourId.slice(SEED_PREFIX.length)}_${String(regSeq + 1).padStart(2, '0')}`;
          const isConfirmedOrPaid = status === 'CONFIRMED' || status === 'PAID';
          const players =
            playerListRequired && isConfirmedOrPaid
              ? generateFictionalPlayers(rng, category, chosenDay!, maxSquadSize)
              : [];

          registrationDocs.push({
            _id: regId,
            eventId,
            tournamentId: tourId,
            submitterUserId: trainer.id,
            teamName,
            clubName: club.name,
            trainerName: trainer.name,
            trainerEmail: trainer.email,
            trainerEmailVerified: true,
            trainerPhone: trainer.phone,
            status,
            players,
            createdAt: addDays(now, -rng.int(1, 30)).toISOString(),
            updatedAt: nowIso,
          });
          stats.registrationsTotal += 1;

          if (isConfirmedOrPaid) {
            confirmedRegs.push({ _id: regId, teamName, clubName: club.name });
          }
        };

        let regSeq = 0;
        for (let c = 0; c < confirmedTarget; c += 1) {
          const status: TeamRegistrationStatus =
            scenario === 'PAST_FINISHED' || scenario === 'LIVE_TODAY'
              ? 'PAID'
              : rng.chance(0.55)
                ? 'PAID'
                : 'CONFIRMED';
          makeReg(regSeq++, status);
        }
        for (let p = 0; p < pendingTarget; p += 1) {
          makeReg(regSeq++, 'PENDING');
        }
        for (let w = 0; w < waitlistTarget; w += 1) {
          makeReg(regSeq++, 'WAITLISTED');
        }

        // Generate stable slot schedule matching apps/api/src/services/scheduleGeneration.ts
        const slotPrefix = `${tourId}-slot-`;
        const domainTeams: Team[] = Array.from({ length: maxTeams }, (_, idx) => {
          const reg = confirmedRegs[idx];
          return {
            id: `${slotPrefix}${String(idx + 1).padStart(3, '0')}`,
            name: reg?.teamName ?? `Team ${idx + 1}`,
            clubName: reg?.clubName ?? '',
            groupId: '',
            players: [],
          };
        });

        const generated = generateTournamentSchedule({
          tournamentId: tourId,
          startTime: minutesToHHMM(startMin),
          playTimeMinutes,
          pauseMinutes,
          fieldCount,
          groupCount,
          playingMode,
          includeLowerPlacementGames,
          teams: domainTeams,
        });

        const groupByTeamId = new Map<string, string>();
        for (const group of generated.groups) {
          for (const teamId of group.teamIds) groupByTeamId.set(teamId, group.id);
        }

        const teamsWithRefs = domainTeams.map((t, idx) => {
          const reg = confirmedRegs[idx];
          return {
            id: t.id,
            name: t.name,
            clubName: t.clubName,
            groupId: groupByTeamId.get(t.id) ?? '',
            ...(reg ? { registrationId: reg._id } : {}),
          };
        });

        let finalMatches = generated.matches;
        let activeRoundIndex = 0;

        if (scenario === 'PAST_FINISHED') {
          const sim = simulateTournamentMatches(
            rng,
            {
              _id: tourId,
              eventId,
              playingMode,
              tiebreakers,
              teams: teamsWithRefs,
              groups: generated.groups,
              matches: generated.matches,
            },
            'ALL_FINISHED',
          );
          finalMatches = sim.matches;
          activeRoundIndex = sim.activeRoundIndex;
        } else if (scenario === 'LIVE_TODAY' && tIdx === 0) {
          // Make the first tournament of today's live event actively LIVE
          const sim = simulateTournamentMatches(
            rng,
            {
              _id: tourId,
              eventId,
              playingMode,
              tiebreakers,
              teams: teamsWithRefs,
              groups: generated.groups,
              matches: generated.matches,
            },
            'LIVE_IN_PROGRESS',
          );
          finalMatches = sim.matches;
          activeRoundIndex = sim.activeRoundIndex;
        }

        const pseudoEvent = {
          published: true,
          registrationOpensAt: regOpensAt.toISOString(),
          registrationClosesAt: regClosesAt.toISOString(),
        } as TournamentEvent;
        const pseudoTour = {
          confirmedTeamsCount: confirmedRegs.length,
          maxTeams,
          registrationOpen,
          schedulePublished,
          matches: finalMatches,
          registrations: confirmedRegs.map(() => ({ status: 'CONFIRMED' as const })),
        } as unknown as Tournament;
        const derivedStatus = deriveTournamentRegistrationStatus(
          pseudoEvent,
          pseudoTour,
          now,
        );

        const tourRules: TournamentRules = {
          templateId: tpl.id,
          templateVersion: tpl.version,
          forfeitScore: { ...tpl.defaultForfeitScore },
          overrides: [],
          customRules: [],
        };

        tournamentDocs.push({
          _id: tourId,
          eventId,
          customName: formatTournamentLabel(category, strengthLevels),
          sfvCategory: category,
          strengthLevels,
          date: chosenDay,
          startTime: minutesToHHMM(startMin),
          maxTeams,
          confirmedTeamsCount: confirmedRegs.length,
          groupCount,
          fieldCount,
          playersOnPitch,
          maxSquadSize,
          withReferee,
          entryFeeChf,
          playingMode,
          includeLowerPlacementGames,
          playTimeMinutes,
          pauseMinutes,
          tiebreakers,
          showScoresPublicly,
          playerListRequired,
          schedulePublished,
          registrationOpen,
          registrationStatus: derivedStatus,
          activeRoundIndex,
          rules: tourRules,
          teams: teamsWithRefs,
          groups: generated.groups,
          matches: finalMatches,
          createdAt: nowIso,
          updatedAt: nowIso,
        });

        stats.tournamentsTotal += 1;
        if (
          playingMode === 'GROUP_AND_KNOCKOUT' ||
          playingMode === 'GROUP_AND_KNOCKOUT_PLACEMENT'
        ) {
          stats.knockoutTournaments += 1;
        } else {
          stats.nonKnockoutTournaments += 1;
        }
        if (confirmedRegs.length >= maxTeams) {
          stats.fullyBookedTournaments += 1;
        } else {
          stats.partiallyBookedTournaments += 1;
        }
      }
    }

    if (eventDocs.length > 0) await db.collection('events').insertMany(eventDocs);
    if (tournamentDocs.length > 0) {
      await db.collection('tournaments').insertMany(tournamentDocs);
    }
    if (registrationDocs.length > 0) {
      await db.collection('registrations').insertMany(registrationDocs);
    }

    // 3. Rebuild local snapshots so web + MCP immediately see all events
    const snapStats = await rebuildLocalSnapshots(
      db,
      snapshotLocalDir,
      templates,
    );

    // 4. Print clear summary & credentials
    console.log('\n=== Pitcheetah Local Seed Summary ===');
    console.log(`Seed: ${seed}`);
    console.log(`Events created:       ${eventDocs.length} (${stats.indoorEvents} indoor, ${stats.outdoorEvents} outdoor)`);
    console.log(`  - Past finished:    ${stats.eventsByScenario.get('PAST_FINISHED') ?? 0}`);
    console.log(`  - Live today:       ${stats.eventsByScenario.get('LIVE_TODAY') ?? 0}`);
    console.log(`  - Future pre-reg:   ${stats.eventsByScenario.get('FUTURE_PRE_REG') ?? 0}`);
    console.log(`  - Future closed:    ${stats.eventsByScenario.get('FUTURE_REG_CLOSED') ?? 0}`);
    console.log(`  - Future reg open:  ${stats.eventsByScenario.get('FUTURE_REG_OPEN') ?? 0}`);
    console.log(`Tournaments created:  ${stats.tournamentsTotal}`);
    console.log(`  - With knockout:    ${stats.knockoutTournaments}`);
    console.log(`  - Without knockout: ${stats.nonKnockoutTournaments}`);
    console.log(`  - Fully booked:     ${stats.fullyBookedTournaments}`);
    console.log(`  - Partially booked: ${stats.partiallyBookedTournaments}`);
    console.log(`Registrations:        ${stats.registrationsTotal}`);
    console.log(
      `Local snapshots:      ${snapStats.eventsPublished} events, ${snapStats.tournamentsPublished} tournaments -> ${snapshotLocalDir}`,
    );

    console.log('\n=== Organizer Accounts (Password rule: Pitcheetah-<FirstName>-2027!) ===');
    for (const org of organizerCredentials) {
      console.log(`  ${org.email.padEnd(42)} | ${org.password.padEnd(26)} | ${org.club.name} (${org.club.regionalAssociation})`);
    }

    console.log('\n=== Trainer Accounts (Password rule: Pitcheetah-<FirstName>-2027!) ===');
    for (const trn of trainerCredentials) {
      console.log(`  ${trn.email.padEnd(42)} | ${trn.password.padEnd(26)} | ${trn.club.name} (${trn.club.regionalAssociation})`);
    }
    console.log('');
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error('Local seed script failed:', err);
  process.exit(1);
});
