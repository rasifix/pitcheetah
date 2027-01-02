import {
  calculateTournamentDurationMinutes,
  isTournamentScheduled,
  parseTimeMinutes,
} from './planner.js';
import type {
  PlayingMode,
  SfvCategory,
  SfvRegionalAssociation,
  StrengthLevel,
  TeamRegistration,
  TeamRegistrationStatus,
  Tournament,
  TournamentEvent,
} from './types.js';

export const SFV_REGIONAL_ASSOCIATIONS: SfvRegionalAssociation[] = [
  'ACGF',
  'ACVF',
  'AFF',
  'AFV',
  'ANF',
  'AVF',
  'FTC',
  'FVBJ',
  'FVNWS',
  'FVRZ',
  'IFV',
  'OFV',
  'SOFV',
];

export const STRENGTH_LEVELS: StrengthLevel[] = [
  'PROMOTION',
  'LEVEL_1',
  'LEVEL_2',
  'LEVEL_3',
  'OPEN',
];

/**
 * Toggles a StrengthLevel in a multi-select list:
 * - Selecting 'OPEN' switches to ['OPEN'] (mutually exclusive with specific levels).
 * - Selecting a specific level removes 'OPEN', toggles that level, preserves at least
 *   one selection, and keeps canonical STRENGTH_LEVELS order (e.g. 1. & 2. Stärkeklasse).
 */
export function toggleStrengthLevel(
  current: StrengthLevel[],
  clicked: StrengthLevel,
): StrengthLevel[] {
  if (clicked === 'OPEN') {
    return ['OPEN'];
  }
  const withoutOpen: StrengthLevel[] = current.filter((l) => l !== 'OPEN');
  const exists = withoutOpen.includes(clicked);
  const next: StrengthLevel[] = exists
    ? withoutOpen.filter((l) => l !== clicked)
    : [...withoutOpen, clicked];
  if (next.length === 0) {
    return [clicked];
  }
  return STRENGTH_LEVELS.filter((l) => next.includes(l));
}

export const SFV_JUNIOREN_CATEGORIES: SfvCategory[] = [
  'JUNIOREN_G',
  'JUNIOREN_F',
  'JUNIOREN_E',
  'JUNIOREN_D7',
  'JUNIOREN_D9',
  'JUNIOREN_C',
  'JUNIOREN_B',
  'JUNIOREN_A',
];

export const SFV_JUNIORINNEN_CATEGORIES: SfvCategory[] = [
  'JUNIORINNEN_FF7',
  'JUNIORINNEN_FF9',
  'JUNIORINNEN_FF11',
  'JUNIORINNEN_FF14',
  'JUNIORINNEN_FF17',
  'JUNIORINNEN_FF21',
];

export const ALL_SFV_CATEGORIES: SfvCategory[] = [
  ...SFV_JUNIOREN_CATEGORIES,
  ...SFV_JUNIORINNEN_CATEGORIES,
];

interface SfvCategoryAgeRule {
  /** Offset subtracted from SFV seasonStartYear for the oldest allowed birth year */
  oldestOffset: number;
  /** Offset subtracted from SFV seasonStartYear for the youngest regular birth year */
  youngestOffset: number;
}

/**
 * Official SFV Kinder- und Jugendfussball birth-year offsets relative to the SFV season start year (July 1 – June 30).
 * Every category additionally permits the oldest birth year of the category below (maxRegularBirthYear + 1).
 * Example: Season 2026/27 -> seasonStartYear = 2026:
 * - Junioren G / FF-7:  2020–2021 (+ 2022)
 * - Junioren F / FF-9:  2018–2019 (+ 2020)
 * - Junioren E / FF-11: 2016–2017 (+ 2018)
 * - Junioren D7:        2014–2015 (+ 2016)  <-- only the 2 younger D birth years!
 * - Junioren D9 / FF-14: 2013–2015 (+ 2016)
 * - Junioren C:         2011–2012 (+ 2013)
 * - Junioren B:         2008–2010 (+ 2011)
 * - Junioren A:         2006–2007 (+ 2008)
 * - Juniorinnen FF-17:  2009–2012 (+ 2013)
 * - Juniorinnen FF-21:  2006–2009 (+ 2010)
 */
const SFV_AGE_RULES: Record<SfvCategory, SfvCategoryAgeRule> = {
  JUNIOREN_G: { oldestOffset: 6, youngestOffset: 5 },
  JUNIOREN_F: { oldestOffset: 8, youngestOffset: 7 },
  JUNIOREN_E: { oldestOffset: 10, youngestOffset: 9 },
  JUNIOREN_D7: { oldestOffset: 12, youngestOffset: 11 },
  JUNIOREN_D9: { oldestOffset: 13, youngestOffset: 11 },
  JUNIOREN_C: { oldestOffset: 15, youngestOffset: 14 },
  JUNIOREN_B: { oldestOffset: 18, youngestOffset: 16 },
  JUNIOREN_A: { oldestOffset: 20, youngestOffset: 19 },
  JUNIORINNEN_FF7: { oldestOffset: 6, youngestOffset: 5 },
  JUNIORINNEN_FF9: { oldestOffset: 8, youngestOffset: 7 },
  JUNIORINNEN_FF11: { oldestOffset: 10, youngestOffset: 9 },
  JUNIORINNEN_FF14: { oldestOffset: 13, youngestOffset: 11 },
  JUNIORINNEN_FF17: { oldestOffset: 17, youngestOffset: 14 },
  JUNIORINNEN_FF21: { oldestOffset: 20, youngestOffset: 17 },
};

export interface SfvSeasonInfo {
  startYear: number;
  endYear: number;
  label: string;
}

/**
 * Determines the SFV season (July 1 – June 30) for a given tournament date (YYYY-MM-DD).
 * e.g. '2027-01-30' -> Season 2026/27 (startYear = 2026).
 */
export function getSfvSeason(tournamentDate?: string): SfvSeasonInfo {
  const effectiveDate =
    tournamentDate && tournamentDate.length >= 7
      ? tournamentDate
      : new Date().toISOString().slice(0, 10);
  const year = Number.parseInt(effectiveDate.slice(0, 4), 10) || 2027;
  const month = Number.parseInt(effectiveDate.slice(5, 7), 10) || 1;
  const startYear = month >= 7 ? year : year - 1;
  const endYear = startYear + 1;
  return {
    startYear,
    endYear,
    label: `${startYear}/${String(endYear).slice(-2)}`,
  };
}

export interface SfvAllowedBirthYears {
  seasonLabel: string;
  /** Oldest allowed birth year (inclusive) */
  minBirthYear: number;
  /** Youngest regular birth year (inclusive) */
  maxBirthYear: number;
  /** Allowed lower birth year (oldest year of the category below = maxBirthYear + 1) */
  allowedLowerBirthYear: number;
  /** Compact regular range like "2014–2015" */
  regularRange: string;
  /** Compact allowed range including lower year like "2014–2015 (+2016)" */
  allowedSummary: string;
}

export function getSfvAllowedBirthYears(
  category: SfvCategory,
  tournamentDate?: string,
): SfvAllowedBirthYears {
  const season = getSfvSeason(tournamentDate);
  const rule = SFV_AGE_RULES[category];
  const minBirthYear = season.startYear - rule.oldestOffset;
  const maxBirthYear = season.startYear - rule.youngestOffset;
  const allowedLowerBirthYear = maxBirthYear + 1;
  const regularRange = `${minBirthYear}–${maxBirthYear}`;
  return {
    seasonLabel: season.label,
    minBirthYear,
    maxBirthYear,
    allowedLowerBirthYear,
    regularRange,
    allowedSummary: `${regularRange} (+${allowedLowerBirthYear})`,
  };
}

export function getSfvMinBirthYear(
  category: SfvCategory,
  tournamentDate?: string,
): number {
  return getSfvAllowedBirthYears(category, tournamentDate).minBirthYear;
}

export type SfvAgeCheckStatus =
  | 'ELIGIBLE'
  | 'YOUNGER_PLAYING_UP'
  | 'OVER_AGE'
  | 'UNDER_AGE'
  | 'INVALID';

/**
 * Validates a player's date of birth against the SFV category's allowed birth years:
 * - minBirthYear .. maxBirthYear -> ELIGIBLE (regular category birth years)
 * - maxBirthYear + 1 -> YOUNGER_PLAYING_UP (oldest lower category birth year, allowed)
 * - birthYear < minBirthYear -> OVER_AGE (invalid / warning)
 * - birthYear > maxBirthYear + 1 -> UNDER_AGE (too young / invalid / warning)
 * - empty or unparseable date -> INVALID (warning)
 */
export function checkSfvPlayerAge(
  category: SfvCategory,
  dateOfBirth: string,
  tournamentDate?: string,
): SfvAgeCheckStatus {
  if (!dateOfBirth || dateOfBirth.length < 4) return 'INVALID';
  const birthYear = Number.parseInt(dateOfBirth.slice(0, 4), 10);
  if (Number.isNaN(birthYear) || birthYear < 1990) return 'INVALID';

  const { minBirthYear, maxBirthYear, allowedLowerBirthYear } =
    getSfvAllowedBirthYears(category, tournamentDate);
  if (birthYear < minBirthYear) return 'OVER_AGE';
  if (birthYear > allowedLowerBirthYear) return 'UNDER_AGE';
  if (birthYear > maxBirthYear) return 'YOUNGER_PLAYING_UP';
  return 'ELIGIBLE';
}

export function isSfvPlayerBirthYearValid(status: SfvAgeCheckStatus): boolean {
  return status === 'ELIGIBLE' || status === 'YOUNGER_PLAYING_UP';
}

/**
 * Checks whether registration is currently open for a published, non-cancelled Event.
 */
export function isRegistrationWindowOpen(
  event: Pick<
    TournamentEvent,
    'published' | 'cancelled' | 'registrationOpensAt' | 'registrationClosesAt'
  >,
  now: Date = new Date(),
): boolean {
  if (!event.published || event.cancelled) return false;
  if (!event.registrationOpensAt || !event.registrationClosesAt) return false;
  const opensAt = new Date(event.registrationOpensAt);
  const closesAt = new Date(event.registrationClosesAt);
  if (
    Number.isNaN(opensAt.getTime()) ||
    Number.isNaN(closesAt.getTime()) ||
    closesAt.getTime() <= opensAt.getTime()
  ) return false;
  return now.getTime() >= opensAt.getTime() && now.getTime() < closesAt.getTime();
}

/**
 * Unpublishing an Event (PUBLISHED -> PRIVATE) is strictly blocked once any team
 * has registered in any of its tournaments (use explicit Event Cancellation instead).
 */
export function canUnpublishEvent(
  event: Pick<TournamentEvent, 'published' | 'cancelled' | 'tournaments'>,
): boolean {
  if (!event.published || event.cancelled) return false;
  return event.tournaments.every((t) => t.registrations.length === 0);
}

export const MIN_TEAMS_PER_GROUP = 3;

export function isKinderfussballCategory(category: SfvCategory): boolean {
  return (
    category === 'JUNIOREN_G' ||
    category === 'JUNIOREN_F' ||
    category === 'JUNIORINNEN_FF7' ||
    category === 'JUNIORINNEN_FF9'
  );
}

export function isCategoryCOrAbove(category: SfvCategory): boolean {
  return (
    category === 'JUNIOREN_C' ||
    category === 'JUNIOREN_B' ||
    category === 'JUNIOREN_A' ||
    category === 'JUNIORINNEN_FF17' ||
    category === 'JUNIORINNEN_FF21'
  );
}

/**
 * Default number of fields for a given SFV category:
 * - D7 through A and FF-14 through FF-21 -> 1 field
 * - G, F, E and FF-7, FF-9, FF-11 -> 2 fields
 */
export function getDefaultFieldCountForCategory(category: SfvCategory): number {
  switch (category) {
    case 'JUNIOREN_D7':
    case 'JUNIOREN_D9':
    case 'JUNIOREN_C':
    case 'JUNIOREN_B':
    case 'JUNIOREN_A':
    case 'JUNIORINNEN_FF14':
    case 'JUNIORINNEN_FF17':
    case 'JUNIORINNEN_FF21':
      return 1;
    default:
      return 2;
  }
}

/**
 * Valid group counts from {1, 2, 3, 4} for the selected number of teams.
 * Every group must contain at least 3 teams (`Math.floor(maxTeams / g) >= 3`; 1 group is always allowed).
 * Example: 9 teams -> [1, 2, 3] (4 groups would yield groups of 2 teams).
 */
export function getValidGroupCounts(maxTeams: number): number[] {
  return [1, 2, 3, 4].filter(
    (g) => g === 1 || Math.floor(maxTeams / g) >= MIN_TEAMS_PER_GROUP,
  );
}

/**
 * Sensible default group count for a given number of teams, always guaranteed to be
 * included in `getValidGroupCounts(maxTeams)`.
 * - 1..6 teams -> 1 group
 * - 7..10 teams -> 2 groups
 * - 11..12 teams -> 3 groups
 * - 13..16 teams -> 4 groups
 */
export function getRecommendedGroupCount(maxTeams: number): number {
  const valid = getValidGroupCounts(maxTeams);
  const preferred =
    maxTeams <= 6 ? 1 : maxTeams <= 10 ? 2 : maxTeams <= 12 ? 3 : 4;
  if (valid.includes(preferred)) return preferred;
  return valid[valid.length - 1] ?? 1;
}

/**
 * Valid playing modes constrained by group count (see specs/domain-rules.md).
 */
export function getValidPlayingModes(groupCount: number): PlayingMode[] {
  if (groupCount <= 1) {
    return ['GROUP_ONLY', 'GROUP_AND_PLACEMENT'];
  }
  if (groupCount === 2) {
    return [
      'GROUP_ONLY',
      'GROUP_AND_PLACEMENT',
      'GROUP_AND_KNOCKOUT',
      'GROUP_AND_KNOCKOUT_PLACEMENT',
    ];
  }
  return ['GROUP_ONLY', 'GROUP_AND_KNOCKOUT', 'GROUP_AND_KNOCKOUT_PLACEMENT'];
}

/**
 * Validates that two scheduled tournaments inside the same Event do not overlap (v1 non-parallel rule).
 * Unscheduled tournaments (empty date or startTime) never trigger an overlap.
 */
export function hasTournamentTimeOverlap(
  existing: Tournament[],
  candidate: Pick<
    Tournament,
    | 'date'
    | 'startTime'
    | 'maxTeams'
    | 'groupCount'
    | 'fieldCount'
    | 'playTimeMinutes'
    | 'pauseMinutes'
    | 'playingMode'
    | 'includeLowerPlacementGames'
  >,
  excludeId?: string,
): boolean {
  if (!isTournamentScheduled(candidate)) return false;
  const candStart = parseTimeMinutes(candidate.startTime);
  const candEnd = candStart + calculateTournamentDurationMinutes(candidate);

  return existing.some((tour) => {
    if (excludeId && tour.id === excludeId) return false;
    if (!isTournamentScheduled(tour)) return false;
    if (tour.date !== candidate.date) return false;
    const start = parseTimeMinutes(tour.startTime);
    const end = start + calculateTournamentDurationMinutes(tour);
    return candStart < end && start < candEnd;
  });
}

/**
 * Builds the full team display name from required Club Name + optional Team Suffix
 * (e.g., "FC Muster" + "orange" -> "FC Muster orange"; "FC Muster" + "" -> "FC Muster").
 */
export function formatFullTeamName(
  clubName: string,
  teamSuffix?: string,
): string {
  const club = clubName.trim();
  const suffix = (teamSuffix ?? '').trim();
  if (!suffix) return club;
  if (!club) return suffix;
  return `${club} ${suffix}`;
}

/**
 * Registrations that count as confirmed participating teams in the tournament.
 */
export function isActiveConfirmedRegistration(
  status: TeamRegistrationStatus,
): boolean {
  return status === 'CONFIRMED' || status === 'PAID';
}

/**
 * Returns all active (non-CANCELLED, non-NO_SHOW) registrations in a tournament
 * belonging to the given trainer email (either as responsible coach or submitter).
 */
export function getTrainerActiveRegistrationsForTournament(
  tournament: Pick<Tournament, 'registrations'>,
  trainerEmail?: string | null,
): TeamRegistration[] {
  const norm = trainerEmail?.trim().toLowerCase();
  if (!norm) return [];
  return tournament.registrations.filter(
    (r) =>
      r.status !== 'CANCELLED' &&
      r.status !== 'NO_SHOW' &&
      (r.trainerEmail.trim().toLowerCase() === norm ||
        r.registeredByEmail?.trim().toLowerCase() === norm),
  );
}

/**
 * Counts actively participating (CONFIRMED + PAID) teams in a tournament.
 */
export function countConfirmedTeams(
  registrations: Pick<TeamRegistration, 'status'>[],
): number {
  return registrations.filter((r) => isActiveConfirmedRegistration(r.status))
    .length;
}

export interface TournamentCapacityCheckInput {
  maxTeams: number;
  cancelled?: boolean;
  hasStarted?: boolean;
  registrations: Pick<TeamRegistration, 'status'>[];
}

/**
 * True when the tournament has reached its hard confirmed capacity (`CONFIRMED + PAID >= maxTeams`).
 */
export function isTournamentFull(
  tournament: TournamentCapacityCheckInput,
): boolean {
  return countConfirmedTeams(tournament.registrations) >= tournament.maxTeams;
}

/**
 * Fresh registration status rule:
 * - While confirmed capacity is not full -> always 'PENDING' (Ausstehend), so the organizer decides.
 * - Once the tournament is already full -> automatically 'WAITLISTED' (Warteliste).
 */
export function getInitialRegistrationStatus(
  tournament: TournamentCapacityCheckInput,
): 'PENDING' | 'WAITLISTED' {
  return isTournamentFull(tournament) ? 'WAITLISTED' : 'PENDING';
}

const ALLOWED_REGISTRATION_TRANSITIONS: Record<
  TeamRegistrationStatus,
  readonly TeamRegistrationStatus[]
> = {
  PENDING: ['CONFIRMED', 'WAITLISTED', 'CANCELLED'],
  WAITLISTED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PAID', 'WAITLISTED', 'CANCELLED', 'NO_SHOW'],
  PAID: ['CONFIRMED', 'CANCELLED', 'NO_SHOW'],
  CANCELLED: [],
  NO_SHOW: [],
};

/**
 * Counts schedule slots currently occupied (CONFIRMED + PAID + NO_SHOW).
 * NO_SHOW teams stay in their scheduled slots with forfeited matches, so they
 * still occupy a tournament slot and cannot be overwritten by new confirmations.
 */
export function countOccupiedTournamentSlots(
  registrations: Pick<TeamRegistration, 'status'>[],
): number {
  return registrations.filter(
    (r) => isActiveConfirmedRegistration(r.status) || r.status === 'NO_SHOW',
  ).length;
}

/**
 * Enforces registration state machine guards (specs/state-machines.md):
 * - No transitions on a cancelled tournament.
 * - CANCELLED and NO_SHOW are terminal states (no outgoing transitions).
 * - PENDING / WAITLISTED cannot jump directly to PAID or NO_SHOW.
 * - PAID teams CANNOT be moved back to WAITLISTED (only CONFIRMED undo, CANCELLED before kickoff, or NO_SHOW).
 * - Post-kickoff (hasStarted === true): moving to WAITLISTED or CANCELLED is blocked.
 * - Hard capacity invariant: entering CONFIRMED is blocked once occupied slots >= maxTeams.
 */
export function canTransitionRegistrationStatus(
  tournament: TournamentCapacityCheckInput,
  currentStatus: TeamRegistrationStatus,
  targetStatus: TeamRegistrationStatus,
): boolean {
  if (tournament.cancelled) return false;
  if (currentStatus === targetStatus) return false;
  if (!ALLOWED_REGISTRATION_TRANSITIONS[currentStatus].includes(targetStatus)) {
    return false;
  }
  if (
    tournament.hasStarted &&
    (targetStatus === 'WAITLISTED' || targetStatus === 'CANCELLED')
  ) {
    return false;
  }
  const enteringConfirmed =
    isActiveConfirmedRegistration(targetStatus) &&
    !isActiveConfirmedRegistration(currentStatus);
  if (
    enteringConfirmed &&
    countOccupiedTournamentSlots(tournament.registrations) >= tournament.maxTeams
  ) {
    return false;
  }
  return true;
}

/**
 * Self-cancellation rule:
 * Before tournament kickoff, the responsible coach may cancel their registration
 * from PENDING, WAITLISTED, CONFIRMED, or PAID.
 * For CONFIRMED or PAID, explicit confirmation of the cancellation policy is required
 * and the Organizer is notified immediately by email.
 */
export function canCancelTournament(
  event: Pick<TournamentEvent, 'cancelled'>,
  tournament: Pick<Tournament, 'cancelled' | 'registrationStatus'>,
): boolean {
  if (event.cancelled) return false;
  if (tournament.cancelled || tournament.registrationStatus === 'CANCELLED') {
    return false;
  }
  return tournament.registrationStatus !== 'FINISHED';
}

export function canCancelEvent(
  event: Pick<TournamentEvent, 'cancelled'>,
  tournaments: Array<Pick<Tournament, 'cancelled' | 'registrationStatus'>>,
): boolean {
  if (event.cancelled) return false;
  if (tournaments.length === 0) return true;
  const nonCancelled = tournaments.filter(
    (t) => !t.cancelled && t.registrationStatus !== 'CANCELLED',
  );
  if (nonCancelled.length === 0) return true;
  return !nonCancelled.every((t) => t.registrationStatus === 'FINISHED');
}

export function canTrainerCancelRegistration(
  status: TeamRegistrationStatus,
  hasStarted: boolean = false,
): boolean {
  if (hasStarted) return false;
  return (
    status === 'PENDING' ||
    status === 'WAITLISTED' ||
    status === 'CONFIRMED' ||
    status === 'PAID'
  );
}

export function requiresCancellationPolicyConfirmation(
  status: TeamRegistrationStatus,
): boolean {
  return status === 'CONFIRMED' || status === 'PAID';
}

export function deriveTournamentRegistrationStatus(
  event: TournamentEvent,
  tournament: Tournament,
  now: Date = new Date(),
): Tournament['registrationStatus'] {
  if (tournament.cancelled) return 'CANCELLED';
  const isAllMatchesFinished =
    tournament.matches.length > 0 &&
    tournament.matches.every(
      (m) => m.status === 'FINISHED' || m.status === 'FORFEITED',
    );
  if (isAllMatchesFinished) {
    return 'FINISHED';
  }
  if (event.cancelled) return 'CANCELLED';
  const hasDoneMatch = tournament.matches.some(
    (m) => m.status === 'FINISHED' || m.status === 'FORFEITED',
  );
  const hasPendingMatch = tournament.matches.some(
    (m) => m.status === 'SCHEDULED' || m.status === 'LIVE',
  );
  if (
    tournament.matches.some((m) => m.status === 'LIVE') ||
    (hasDoneMatch && hasPendingMatch)
  ) {
    return 'LIVE';
  }
  if (
    !tournament.registrationOpen ||
    tournament.schedulePublished ||
    !isRegistrationWindowOpen(event, now)
  ) {
    return 'CLOSED';
  }
  const confirmedCount = tournament.registrations.filter((r) =>
    isActiveConfirmedRegistration(r.status),
  ).length;
  return confirmedCount >= tournament.maxTeams ? 'WAITLIST' : 'OPEN';
}

/**
 * Computes the live registration status for a public snapshot entry against `now`.
 * Static snapshots (directory.json, events/:id.json, tournaments/:id.json) may have been
 * generated before `registrationOpensAt` (baking 'CLOSED') or before `registrationClosesAt`
 * (baking 'OPEN' / 'WAITLIST'). Re-evaluating against `now` ensures the UI never shows a
 * stale 'CLOSED' or stale 'OPEN' status once the window opens or expires.
 */
export function deriveEffectivePublicRegistrationStatus(
  event: Pick<
    TournamentEvent,
    'cancelled' | 'registrationOpensAt' | 'registrationClosesAt'
  >,
  tournament: Pick<
    Tournament,
    | 'registrationStatus'
    | 'registrationOpen'
    | 'schedulePublished'
    | 'confirmedTeamsCount'
    | 'maxTeams'
  >,
  now: Date = new Date(),
): Tournament['registrationStatus'] {
  if (tournament.registrationStatus === 'FINISHED') {
    return 'FINISHED';
  }
  if (event.cancelled || tournament.registrationStatus === 'CANCELLED') {
    return 'CANCELLED';
  }
  if (tournament.registrationStatus === 'LIVE') {
    return tournament.registrationStatus;
  }
  if (
    !tournament.registrationOpen ||
    tournament.schedulePublished ||
    !isRegistrationWindowOpen(
      {
        published: true,
        cancelled: event.cancelled,
        registrationOpensAt: event.registrationOpensAt,
        registrationClosesAt: event.registrationClosesAt,
      },
      now,
    )
  ) {
    return 'CLOSED';
  }
  if (
    tournament.registrationStatus === 'WAITLIST' ||
    tournament.confirmedTeamsCount >= tournament.maxTeams
  ) {
    return 'WAITLIST';
  }
  return 'OPEN';
}

const swissClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function cancellationCharge(
  status: TeamRegistrationStatus,
  date: string,
  startTime: string,
  now = new Date(),
  registrationClosesAt?: string,
): 0 | 50 | 100 | null {
  if (!canTrainerCancelRegistration(status)) return null;
  if (!date) return 0;
  const [today, time] = swissClock.format(now).split(' ');
  if (date < today || (today === date && startTime && time >= startTime)) return null;
  const days = (Date.parse(date) - Date.parse(today)) / 86_400_000;
  if (!Number.isFinite(days)) return null;
  if (!requiresCancellationPolicyConfirmation(status)) return 0;
  const closesAtMs = registrationClosesAt
    ? Date.parse(registrationClosesAt)
    : Number.NaN;
  if (!Number.isFinite(closesAtMs) || now.getTime() < closesAtMs) return 0;
  return days >= 14 ? 50 : 100;
}
