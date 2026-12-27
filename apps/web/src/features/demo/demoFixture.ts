import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
} from '@pitcheetah/shared/domain/regulations';
import {
  buildTournamentRounds,
  getActiveRoundIndex,
  hasTournamentMatchesStarted,
} from '@pitcheetah/shared/domain/rounds';
import {
  generatePreviewSchedule,
  generateTournamentSchedule,
} from '@pitcheetah/shared/domain/schedule';
import type {
  Match,
  SfvRegionalAssociation,
  SpeakerPlayer,
  Team,
} from '@pitcheetah/shared/domain/types';
import type {
  DeskRostersDto,
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
  PublicTeamDto,
} from '../../api/types';

export interface DemoEventMeta {
  id: string;
  name: string;
  clubName: string;
  regionalAssociation: SfvRegionalAssociation;
  venue: string;
}

export type DemoSamplePreset = 'standard' | 'large';

export type DemoSource =
  | { kind: 'sample'; preset?: DemoSamplePreset }
  | {
      kind: 'cloned';
      sourceEventId: string;
      sourceTournamentId: string;
      sourceEventName: string;
      sourceTournamentName: string;
    };

export function getActiveSamplePreset(
  source: DemoSource,
): DemoSamplePreset | null {
  if (source.kind !== 'sample') return null;
  return source.preset ?? 'standard';
}

export interface DemoState {
  version: number;
  updatedAt: number;
  source: DemoSource;
  event: DemoEventMeta;
  tournament: OrganizerTournamentDto;
  rosters: DeskRostersDto;
  initialTournament: OrganizerTournamentDto;
  initialRosters: DeskRostersDto;
}

const SAMPLE_FIRST_NAMES = [
  'Lukas',
  'Mia',
  'Noah',
  'Lena',
  'Leon',
  'Elena',
  'Matteo',
  'Sofia',
  'Julian',
  'Nora',
  'Elias',
  'Lara',
  'Tim',
  'Alina',
];

const SAMPLE_LAST_NAMES = [
  'Keller',
  'Schmid',
  'Meier',
  'Müller',
  'Weber',
  'Huber',
  'Steiner',
  'Brunner',
  'Baumann',
  'Frei',
  'Moser',
  'Widmer',
  'Graf',
  'Roth',
];

const JERSEY_NUMBERS = [1, 4, 6, 7, 9, 10, 11];

/**
 * Generates purely fictional player rosters for Speaker drawer previews.
 * Never reads or stores real player data or dates of birth.
 */
export function createSyntheticRosters(
  teams: PublicTeamDto[],
  playerListRequired: boolean,
): DeskRostersDto {
  if (!playerListRequired) {
    return { playerListRequired: false, items: [] };
  }

  return {
    playerListRequired: true,
    items: teams.map((team, teamIdx) => {
      const players: SpeakerPlayer[] = JERSEY_NUMBERS.map((jerseyNumber, idx) => {
        const firstIdx = (teamIdx * 3 + idx) % SAMPLE_FIRST_NAMES.length;
        const lastIdx = (teamIdx * 5 + idx * 2) % SAMPLE_LAST_NAMES.length;
        return {
          id: `demo-p-${team.id}-${jerseyNumber}`,
          firstName: SAMPLE_FIRST_NAMES[firstIdx],
          lastName: SAMPLE_LAST_NAMES[lastIdx],
          jerseyNumber,
        };
      });
      return {
        teamId: team.id,
        teamName: team.name,
        players,
      };
    }),
  };
}

function deepCloneTournament(
  tour: OrganizerTournamentDto,
): OrganizerTournamentDto {
  return {
    ...tour,
    strengthLevels: [...tour.strengthLevels],
    tiebreakers: [...tour.tiebreakers],
    rules: {
      ...tour.rules,
      forfeitScore: { ...tour.rules.forfeitScore },
      overrides: tour.rules.overrides.map((o) => ({ ...o })),
      customRules: tour.rules.customRules.map((c) => ({ ...c })),
    },
    teams: tour.teams.map((tm) => ({ ...tm })),
    groups: tour.groups.map((g) => ({
      ...g,
      teamIds: [...g.teamIds],
      manualRankOrder: g.manualRankOrder ? [...g.manualRankOrder] : undefined,
    })),
    matches: tour.matches.map((m) => ({
      ...m,
      homeSlot: { ...m.homeSlot },
      awaySlot: { ...m.awaySlot },
      regularScore: m.regularScore ? { ...m.regularScore } : undefined,
      penaltyScore: m.penaltyScore ? { ...m.penaltyScore } : undefined,
    })),
  };
}

function deepCloneRosters(rosters: DeskRostersDto): DeskRostersDto {
  return {
    playerListRequired: rosters.playerListRequired,
    items: rosters.items.map((item) => ({
      teamId: item.teamId,
      teamName: item.teamName,
      players: item.players.map((p) => ({ ...p })),
    })),
  };
}

const STANDARD_TEAMS: Array<{ id: string; name: string; clubName: string }> = [
  { id: 'demo-t-1', name: 'FC Musterstadt a', clubName: 'FC Musterstadt' },
  { id: 'demo-t-2', name: 'SC Bergdorf', clubName: 'SC Bergdorf' },
  { id: 'demo-t-3', name: 'FC Seeufer', clubName: 'FC Seeufer' },
  { id: 'demo-t-4', name: 'SV Talblick', clubName: 'SV Talblick' },
  { id: 'demo-t-5', name: 'FC Sonnenberg', clubName: 'FC Sonnenberg' },
  { id: 'demo-t-6', name: 'AS Oberdorf', clubName: 'AS Oberdorf' },
  { id: 'demo-t-7', name: 'FC Waldrand', clubName: 'FC Waldrand' },
  { id: 'demo-t-8', name: 'FC Rebberg', clubName: 'FC Rebberg' },
];

const LARGE_TEAMS: Array<{ id: string; name: string; clubName: string }> = [
  { id: 'demo-l-1', name: 'FC Musterstadt a', clubName: 'FC Musterstadt' },
  { id: 'demo-l-2', name: 'SC Bergdorf', clubName: 'SC Bergdorf' },
  { id: 'demo-l-3', name: 'FC Seeufer', clubName: 'FC Seeufer' },
  { id: 'demo-l-4', name: 'SV Talblick', clubName: 'SV Talblick' },
  { id: 'demo-l-5', name: 'FC Sonnenberg', clubName: 'FC Sonnenberg' },
  { id: 'demo-l-6', name: 'AS Oberdorf', clubName: 'AS Oberdorf' },
  { id: 'demo-l-7', name: 'FC Waldrand', clubName: 'FC Waldrand' },
  { id: 'demo-l-8', name: 'FC Rebberg', clubName: 'FC Rebberg' },
  { id: 'demo-l-9', name: 'FC Aaretal', clubName: 'FC Aaretal' },
  { id: 'demo-l-10', name: 'SC Lindenhof', clubName: 'SC Lindenhof' },
  { id: 'demo-l-11', name: 'FC Buchsi', clubName: 'FC Buchsi' },
  { id: 'demo-l-12', name: 'SV Gurten', clubName: 'SV Gurten' },
  { id: 'demo-l-13', name: 'FC Limmat', clubName: 'FC Limmat' },
  { id: 'demo-l-14', name: 'SC Sternenberg', clubName: 'SC Sternenberg' },
  { id: 'demo-l-15', name: 'FC Wasseramt', clubName: 'FC Wasseramt' },
  { id: 'demo-l-16', name: 'FC Musterstadt b', clubName: 'FC Musterstadt' },
];

const LARGE_FINISHED_SCORES: ReadonlyArray<{ home: number; away: number }> = [
  { home: 3, away: 1 },
  { home: 1, away: 1 },
  { home: 0, away: 2 },
  { home: 2, away: 0 },
  { home: 2, away: 2 },
  { home: 4, away: 1 },
  { home: 1, away: 0 },
  { home: 0, away: 3 },
];

const LARGE_LIVE_SCORES: ReadonlyArray<{ home: number; away: number }> = [
  { home: 2, away: 1 },
  { home: 0, away: 0 },
  { home: 1, away: 2 },
  { home: 3, away: 0 },
];

function createLargeSampleDemoState(): DemoState {
  const tournamentId = 'demo-sample-d9-large';
  const eventMeta: DemoEventMeta = {
    id: 'demo-sample-event-large',
    name: 'Muster-Grossturnier (Demo)',
    clubName: 'FC Musterstadt',
    regionalAssociation: 'FVBJ',
    venue: 'Sportanlage Mittelholz (4 Felder)',
  };

  const scheduleTeams: Team[] = LARGE_TEAMS.map((tm) => ({
    ...tm,
    groupId: '',
    players: [],
  }));

  const generated = generateTournamentSchedule({
    tournamentId,
    startTime: '08:30',
    playTimeMinutes: 12,
    pauseMinutes: 3,
    fieldCount: 4,
    groupCount: 4,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: true,
    teams: scheduleTeams,
  });

  const teams: PublicTeamDto[] = LARGE_TEAMS.map((tm) => {
    const grp = generated.groups.find((g) => g.teamIds.includes(tm.id));
    return { ...tm, groupId: grp?.id ?? '' };
  });

  const rounds = buildTournamentRounds(generated.matches);
  const finishedIds = new Map<string, number>();
  let finishedIdx = 0;
  for (const round of rounds.slice(0, 2)) {
    for (const m of round.matches) {
      finishedIds.set(m.id, finishedIdx++);
    }
  }
  const liveRoundIndex = rounds.length > 2 ? 2 : 0;
  const liveIds = new Map<string, number>();
  (rounds[liveRoundIndex]?.matches ?? []).forEach((m, idx) => {
    liveIds.set(m.id, idx);
  });

  const matches: Match[] = generated.matches.map((m) => {
    const finPos = finishedIds.get(m.id);
    if (finPos !== undefined) {
      return {
        ...m,
        status: 'FINISHED',
        regularScore: {
          ...LARGE_FINISHED_SCORES[finPos % LARGE_FINISHED_SCORES.length],
        },
      };
    }
    const livePos = liveIds.get(m.id);
    if (livePos !== undefined) {
      return {
        ...m,
        status: 'LIVE',
        regularScore: {
          ...LARGE_LIVE_SCORES[livePos % LARGE_LIVE_SCORES.length],
        },
      };
    }
    return m;
  });

  const tournament: OrganizerTournamentDto = {
    id: tournamentId,
    eventId: eventMeta.id,
    customName: 'Junioren D9 · Grossturnier (4 Felder)',
    sfvCategory: 'JUNIOREN_D9',
    strengthLevels: ['PROMOTION', 'LEVEL_1'],
    date: '2026-12-27',
    startTime: '08:30',
    maxTeams: 16,
    confirmedTeamsCount: 16,
    groupCount: 4,
    fieldCount: 4,
    playersOnPitch: '9v9',
    maxSquadSize: 14,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 12,
    pauseMinutes: 3,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'LIVE',
    activeRoundIndex: liveRoundIndex,
    rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR),
    teams,
    groups: generated.groups,
    matches,
  };

  const rosters = createSyntheticRosters(teams, true);

  return {
    version: 1,
    updatedAt: Date.now(),
    source: { kind: 'sample', preset: 'large' },
    event: eventMeta,
    tournament,
    rosters,
    initialTournament: deepCloneTournament(tournament),
    initialRosters: deepCloneRosters(rosters),
  };
}

export function createSampleDemoState(
  preset: DemoSamplePreset = 'standard',
): DemoState {
  if (preset === 'large') {
    return createLargeSampleDemoState();
  }

  const tournamentId = 'demo-sample-e';
  const eventMeta: DemoEventMeta = {
    id: 'demo-sample-event',
    name: 'Muster-Hallenturnier (Demo)',
    clubName: 'FC Musterstadt',
    regionalAssociation: 'FVBJ',
    venue: 'Sporthalle Mittelholz',
  };

  const scheduleTeams: Team[] = STANDARD_TEAMS.map((tm) => ({
    ...tm,
    groupId: '',
    players: [],
  }));

  const generated = generateTournamentSchedule({
    tournamentId,
    startTime: '09:00',
    playTimeMinutes: 10,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: true,
    teams: scheduleTeams,
  });

  const teams: PublicTeamDto[] = STANDARD_TEAMS.map((tm) => {
    const grp = generated.groups.find((g) => g.teamIds.includes(tm.id));
    return { ...tm, groupId: grp?.id ?? '' };
  });

  const rounds = buildTournamentRounds(generated.matches);
  const round1Ids = new Set((rounds[0]?.matches ?? []).map((m) => m.id));
  const round2Ids = new Set((rounds[1]?.matches ?? []).map((m) => m.id));

  const matches: Match[] = generated.matches.map((m) => {
    if (round1Ids.has(m.id)) {
      return {
        ...m,
        status: 'FINISHED',
        regularScore: m.fieldNumber === 1 ? { home: 2, away: 1 } : { home: 1, away: 1 },
      };
    }
    if (round2Ids.has(m.id)) {
      return {
        ...m,
        status: 'LIVE',
        regularScore: m.fieldNumber === 1 ? { home: 1, away: 0 } : { home: 2, away: 2 },
      };
    }
    return m;
  });

  const tournament: OrganizerTournamentDto = {
    id: tournamentId,
    eventId: eventMeta.id,
    customName: 'Junioren E · 1./2. Stärkeklasse',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_1', 'LEVEL_2'],
    date: '2026-12-27',
    startTime: '09:00',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 10,
    withReferee: true,
    entryFeeChf: 90,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'LIVE',
    activeRoundIndex: rounds.length > 1 ? 1 : 0,
    rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
    teams,
    groups: generated.groups,
    matches,
  };

  const rosters = createSyntheticRosters(teams, true);

  return {
    version: 1,
    updatedAt: Date.now(),
    source: { kind: 'sample', preset: 'standard' },
    event: eventMeta,
    tournament,
    rosters,
    initialTournament: deepCloneTournament(tournament),
    initialRosters: deepCloneRosters(rosters),
  };
}

export function createClonedDemoState(
  event: OrganizerEventDetailDto,
  sourceTournament: OrganizerTournamentDto,
): DemoState {
  const cloned = deepCloneTournament(sourceTournament);
  const effectiveStartTime =
    cloned.startTime && cloned.startTime.includes(':')
      ? cloned.startTime
      : '09:00';

  let teams = cloned.teams;
  let groups = cloned.groups;
  let matches = cloned.matches;

  if (matches.length === 0) {
    const confirmedAsTeams: Team[] = teams.map((tm) => ({
      ...tm,
      players: [],
    }));
    const preview = generatePreviewSchedule(
      {
        id: `demo-${cloned.id}`,
        startTime: effectiveStartTime,
        maxTeams: Math.max(2, cloned.maxTeams),
        groupCount: Math.max(1, cloned.groupCount),
        fieldCount: Math.max(1, cloned.fieldCount),
        playingMode: cloned.playingMode,
        includeLowerPlacementGames: cloned.includeLowerPlacementGames,
        playTimeMinutes: cloned.playTimeMinutes,
        pauseMinutes: cloned.pauseMinutes,
      },
      confirmedAsTeams,
    );
    teams = preview.teams.map((tm) => ({
      id: tm.id,
      name: tm.name,
      clubName: tm.clubName,
      groupId: tm.groupId,
    }));
    groups = preview.groups;
    matches = preview.matches;
  }

  const rounds = buildTournamentRounds(matches);
  let activeRoundIndex = getActiveRoundIndex({
    activeRoundIndex: cloned.activeRoundIndex,
    matches,
  });

  // If the cloned tournament hasn't started yet, kick off Round 1 in memory
  // so TV, Speaker, and Scorekeeper immediately display live action.
  if (!hasTournamentMatchesStarted(matches) && rounds.length > 0) {
    const firstRoundIds = new Set(rounds[0].matches.map((m) => m.id));
    matches = matches.map((m) =>
      firstRoundIds.has(m.id) && m.status === 'SCHEDULED'
        ? { ...m, status: 'LIVE', regularScore: { home: 0, away: 0 } }
        : m,
    );
    activeRoundIndex = 0;
  }

  const allDone =
    matches.length > 0 &&
    matches.every((m) => m.status === 'FINISHED' || m.status === 'FORFEITED');

  const demoTournament: OrganizerTournamentDto = {
    ...cloned,
    startTime: effectiveStartTime,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: allDone ? 'FINISHED' : 'LIVE',
    activeRoundIndex,
    teams,
    groups,
    matches,
  };

  const rosters = createSyntheticRosters(teams, demoTournament.playerListRequired);

  return {
    version: 1,
    updatedAt: Date.now(),
    source: {
      kind: 'cloned',
      sourceEventId: event.id,
      sourceTournamentId: sourceTournament.id,
      sourceEventName: event.name,
      sourceTournamentName: sourceTournament.customName,
    },
    event: {
      id: event.id,
      name: event.name,
      clubName: event.clubName,
      regionalAssociation: event.regionalAssociation,
      venue: event.venue,
    },
    tournament: demoTournament,
    rosters,
    initialTournament: deepCloneTournament(demoTournament),
    initialRosters: deepCloneRosters(rosters),
  };
}

export function cloneTournamentForReset(
  state: DemoState,
): { tournament: OrganizerTournamentDto; rosters: DeskRostersDto } {
  return {
    tournament: deepCloneTournament(state.initialTournament),
    rosters: deepCloneRosters(state.initialRosters),
  };
}
