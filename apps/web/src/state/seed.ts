import { RULE_PRESETS } from '@pitcheetah/shared/domain/regulations';
import { generateTournamentSchedule } from '@pitcheetah/shared/domain/schedule';
import type {
  ActivityLogEntry,
  OrganizerAccount,
  PrivatePlayer,
  Team,
  TeamRegistration,
  Tournament,
  TournamentEvent,
  TrainerAccount,
  TrainerSquadPlayer,
} from '@pitcheetah/shared/domain/types';

export const DEMO_ORGANIZER_ACCOUNTS: OrganizerAccount[] = [
  {
    email: 'ok@scmuenchenbuchsee.ch',
    name: 'Marco Duss (SC Münchenbuchsee OK)',
    password: 'pitcheetah2027',
  },
  {
    email: 'turnier@fckoeniz.ch',
    name: 'Marc Haldimann (FC Köniz OK)',
    password: 'koeniz2027',
  },
  {
    email: 'ok@fcwinterthur-junioren.ch',
    name: 'Elena Rossi (FC Winterthur OK)',
    password: 'winti2027',
  },
  {
    email: 'tournoi@lausanne-nord.ch',
    name: 'Julien Favre (FC Lausanne-Nord OK)',
    password: 'lausanne2027',
  },
  {
    email: 'ok@sckriens-junioren.ch',
    name: 'Reto Bucher (SC Kriens OK)',
    password: 'kriens2027',
  },
];

export const DEMO_ORGANIZER_ACCOUNT: OrganizerAccount =
  DEMO_ORGANIZER_ACCOUNTS[0];

function makeGirlsMasterSquad(
  prefix: string,
  count: number,
  baseYear: number = 2013,
): TrainerSquadPlayer[] {
  const firstNames = [
    'Lina', 'Mia', 'Noemi', 'Lea', 'Elena',
    'Sofia', 'Alina', 'Lara', 'Nora', 'Emma',
    'Chiara', 'Sina', 'Celine', 'Jana', 'Anja',
    'Sara', 'Leonie', 'Laura', 'Flavia', 'Milena',
  ];
  const lastNames = [
    'Moser', 'Keller', 'Brunner', 'Steiner', 'Gerber',
    'Schmid', 'Weber', 'Hofer', 'Wyss', 'Zbinden',
    'Roth', 'Baumann', 'Aebi', 'Lüthi', 'Kaufmann',
    'Berger', 'Flückiger', 'Stucki', 'Wenger', 'Suter',
  ];
  return Array.from({ length: count }, (_, idx) => ({
    id: `${prefix}-sp-${idx + 1}`,
    firstName: firstNames[idx % firstNames.length],
    lastName: lastNames[idx % lastNames.length],
    dateOfBirth: `${baseYear + (idx % 3)}-${String((idx % 12) + 1).padStart(2, '0')}-${String(5 + (idx % 20)).padStart(2, '0')}`,
    jerseyNumber: idx + 1,
  }));
}

function makeYouthMasterSquad(
  prefix: string,
  count: number,
  baseYear: number,
): TrainerSquadPlayer[] {
  const firstNames = [
    'Lukas', 'Matteo', 'Noah', 'Elias', 'Liam',
    'Nico', 'Levin', 'Jannik', 'Tim', 'Yanis',
    'Fabio', 'Moritz', 'Lino', 'Dario', 'Sandro',
    'Joel', 'Nevio', 'Rafael', 'Kilian', 'Julian',
  ];
  const lastNames = [
    'Meier', 'Huber', 'Frei', 'Schneider', 'Fischer',
    'Müller', 'Bühler', 'Widmer', 'Graf', 'Marti',
    'Krähenbühl', 'Haldimann', 'Messerli', 'Bigler', 'Käser',
    'Bieri', 'Lehmann', 'Siegenthaler', 'Gasser', 'Studer',
  ];
  return Array.from({ length: count }, (_, idx) => ({
    id: `${prefix}-sp-${idx + 1}`,
    firstName: firstNames[idx % firstNames.length],
    lastName: lastNames[idx % lastNames.length],
    dateOfBirth: `${baseYear + (idx % 2)}-${String((idx % 12) + 1).padStart(2, '0')}-${String(4 + (idx % 21)).padStart(2, '0')}`,
    jerseyNumber: idx + 1,
  }));
}

export const DEMO_TRAINER_ACCOUNTS: TrainerAccount[] = [
  {
    email: 'sandra.moser@fcbelp.ch',
    name: 'Sandra Moser',
    phone: '+41 79 512 44 18',
    clubName: 'FC Belp',
    password: 'trainer2027',
    teams: [
      {
        id: 'tr-team-belp-ff14',
        clubName: 'FC Belp',
        teamSuffix: 'Juniorinnen',
        sfvCategory: 'JUNIORINNEN_FF14',
        players: makeGirlsMasterSquad('belp-ff14', 20, 2013),
      },
      {
        id: 'tr-team-belp-d7',
        clubName: 'FC Belp',
        teamSuffix: 'a',
        sfvCategory: 'JUNIOREN_D7',
        players: makeYouthMasterSquad('belp-d7', 14, 2014),
      },
    ],
  },
  {
    email: 'marco@fcmg.ch',
    name: 'Marco Gerber',
    phone: '+41 79 601 88 42',
    clubName: 'FC Muri-Gümligen',
    password: 'trainer2027',
    teams: [
      {
        id: 'tr-team-mg-d9',
        clubName: 'FC Muri-Gümligen',
        teamSuffix: 'D9',
        sfvCategory: 'JUNIOREN_D9',
        players: makeYouthMasterSquad('mg-d9', 15, 2013),
      },
      {
        id: 'tr-team-mg-e',
        clubName: 'FC Muri-Gümligen',
        teamSuffix: 'Ea',
        sfvCategory: 'JUNIOREN_E',
        players: makeYouthMasterSquad('mg-e', 12, 2016),
      },
      {
        id: 'tr-team-mg-c',
        clubName: 'FC Muri-Gümligen',
        teamSuffix: 'Ca',
        sfvCategory: 'JUNIOREN_C',
        players: makeYouthMasterSquad('mg-c', 16, 2011),
      },
    ],
  },
  {
    email: 'lukas.baumann@fctoss.ch',
    name: 'Lukas Baumann',
    phone: '+41 78 412 30 95',
    clubName: 'FC Töss',
    password: 'trainer2027',
    teams: [
      {
        id: 'tr-team-toss-d7',
        clubName: 'FC Töss',
        teamSuffix: 'D7',
        sfvCategory: 'JUNIOREN_D7',
        players: makeYouthMasterSquad('toss-d7', 14, 2014),
      },
      {
        id: 'tr-team-toss-e1',
        clubName: 'FC Töss',
        teamSuffix: 'E1',
        sfvCategory: 'JUNIOREN_E',
        players: makeYouthMasterSquad('toss-e1', 12, 2016),
      },
      {
        id: 'tr-team-toss-c',
        clubName: 'FC Töss',
        teamSuffix: 'C',
        sfvCategory: 'JUNIOREN_C',
        players: makeYouthMasterSquad('toss-c', 15, 2011),
      },
    ],
  },
  {
    email: 'celine.rochat@slo.ch',
    name: 'Céline Rochat',
    phone: '+41 79 845 19 04',
    clubName: 'FC Stade-Lausanne-Ouchy',
    password: 'trainer2027',
    teams: [
      {
        id: 'tr-team-slo-ff14',
        clubName: 'FC Stade-Lausanne-Ouchy',
        teamSuffix: 'FF-14',
        sfvCategory: 'JUNIORINNEN_FF14',
        players: makeGirlsMasterSquad('slo-ff14', 18, 2013),
      },
      {
        id: 'tr-team-slo-e',
        clubName: 'FC Stade-Lausanne-Ouchy',
        teamSuffix: 'E1',
        sfvCategory: 'JUNIOREN_E',
        players: makeYouthMasterSquad('slo-e', 12, 2016),
      },
    ],
  },
];

export const DEMO_TRAINER_ACCOUNT: TrainerAccount = DEMO_TRAINER_ACCOUNTS[0];

function makeSampleRoster(prefix: string, birthYear: number): PrivatePlayer[] {
  const firstNames = ['Lukas', 'Noemi', 'Matteo', 'Lina', 'Noah', 'Mia', 'Elias', 'Lea'];
  const lastNames = ['Meier', 'Keller', 'Brunner', 'Steiner', 'Gerber', 'Moser', 'Schmid', 'Weber'];
  return firstNames.slice(0, 7).map((firstName, idx) => ({
    id: `${prefix}-p-${idx + 1}`,
    firstName,
    lastName: lastNames[(idx + prefix.length) % lastNames.length],
    dateOfBirth: `${birthYear}-${String((idx % 11) + 1).padStart(2, '0')}-${String(10 + idx).padStart(2, '0')}`,
    jerseyNumber: idx === 0 ? 1 : idx * 2 + 2,
  }));
}

function registrationsFromTeams(
  eventId: string,
  tournamentId: string,
  teams: Team[],
  paidCount: number,
  createdAt: string = '2026-10-15T10:00:00Z',
): TeamRegistration[] {
  return teams.map((team, idx) => ({
    id: `reg-${team.id}`,
    tournamentId,
    eventId,
    teamName: team.name,
    clubName: team.clubName,
    trainerName: `Trainer ${team.clubName}`,
    trainerEmail: `trainer-${idx + 1}@${team.clubName.toLowerCase().replace(/[^a-z0-9]/g, '')}.ch`,
    trainerPhone: `+41 79 ${String(310 + idx * 17).padStart(3, '0')} ${String(10 + idx * 7).padStart(2, '0')} ${String(20 + idx * 3).padStart(2, '0')}`,
    managementToken: `tok-${team.id}`,
    status: idx < paidCount ? 'PAID' : 'CONFIRMED',
    createdAt,
    players: team.players,
  }));
}

function assignTeamsFromSpecs(
  specs: Array<[string, string, string]>,
  birthYear: number | null,
): Team[] {
  return specs.map(([id, name, clubName]) => ({
    id,
    name,
    clubName,
    groupId: '',
    players: birthYear === null ? [] : makeSampleRoster(id, birthYear),
  }));
}

function applyGroupsToTeams(teams: Team[], groups: { id: string; teamIds: string[] }[]) {
  for (const g of groups) {
    for (const tid of g.teamIds) {
      const team = teams.find((t) => t.id === tid);
      if (team) team.groupId = g.id;
    }
  }
}

// =============================================================================
// EVENT 1: 29. Buchsicup 2027 (FVBJ — Multi-weekend: 16./17.01. & 30./31.01.)
// =============================================================================

function buildD7Tournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['d7-1', 'SC Münchenbuchsee a', 'SC Münchenbuchsee'],
    ['d7-2', 'FC Zollikofen', 'FC Zollikofen'],
    ['d7-3', 'FC Ostermundigen', 'FC Ostermundigen'],
    ['d7-4', 'SC Ittigen', 'SC Ittigen'],
    ['d7-5', 'FC Schönbühl', 'FC Schönbühl'],
    ['d7-6', 'FC Breitenrain', 'FC Breitenrain'],
    ['d7-7', 'SV Lyss', 'SV Lyss'],
    ['d7-8', 'SC Münchenbuchsee b', 'SC Münchenbuchsee'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, 2014);

  // Add one valid lower-year player (2016 in 2026/27 D7) on team 1 and one over-age player (2013 in D7) on team 2
  teams[0].players[6] = {
    ...teams[0].players[6],
    dateOfBirth: '2016-03-14',
  };
  teams[1].players[6] = {
    ...teams[1].players[6],
    dateOfBirth: '2013-08-19',
  };

  const generated = generateTournamentSchedule({
    tournamentId: 'buchsicup-d7',
    startTime: '08:00',
    playTimeMinutes: 11,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
    includeLowerPlacementGames: true,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  return {
    id: 'buchsicup-d7',
    eventId: 'buchsicup-2027',
    customName: 'D7 2. Stärkeklasse',
    sfvCategory: 'JUNIOREN_D7',
    strengthLevels: ['LEVEL_2'],
    date: '2027-01-30',
    startTime: '08:00',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 11,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'CLOSED',
    rules: {
      ...RULE_PRESETS.SFV_INDOOR_FUTSAL,
      forfeitScore: { winner: 1, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'buchsicup-2027',
      'buchsicup-d7',
      teams,
      6,
    ),
    teams,
    groups: generated.groups,
    matches: generated.matches,
  };
}

/**
 * Buchsicup 2027 — Day 1 Slot 1 (2027-01-16 08:00): Junioren E (2./3. Stärkeklasse)
 * Actively LIVE at prototype "now" (2027-01-16 09:00): Rounds 1–4 FINISHED, Round 5 (08:56) LIVE!
 */
function buildJuniorenETournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['e-1', 'FC Diessbach/Dotzigen', 'FC Diessbach/Dotzigen'],
    ['e-2', 'SC Münchenbuchsee', 'SC Münchenbuchsee'],
    ['e-3', 'FC Belp E 17 rot', 'FC Belp'],
    ['e-4', 'SC Münchenbuchsee Schwarz 2', 'SC Münchenbuchsee'],
    ['e-5', 'FC Breitenrain Ec/Ed', 'FC Breitenrain'],
    ['e-6', 'FC Laupen', 'FC Laupen'],
    ['e-7', 'SC Münchenbuchsee E-Weiss', 'SC Münchenbuchsee'],
    ['e-8', 'FC Muri-Gümligen', 'FC Muri-Gümligen'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, 2016);

  // Add one valid lower-year player (2018 in E) on team 2 and one over-age player (2015 in E) on team 1 for age-check demo
  teams[1].players[6] = {
    ...teams[1].players[6],
    dateOfBirth: '2018-04-12',
  };
  teams[0].players[6] = {
    ...teams[0].players[6],
    dateOfBirth: '2015-09-03',
  };

  const generated = generateTournamentSchedule({
    tournamentId: 'buchsicup-e',
    startTime: '08:00',
    playTimeMinutes: 12,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: true,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  // Rounds 1–4 (08:00, 08:14, 08:28, 08:42) FINISHED; Round 5 (08:56–09:08) LIVE at 09:00!
  const scriptedScores: Array<[number, number]> = [
    [2, 1],
    [1, 1],
    [3, 0],
    [0, 2],
    [2, 2],
    [1, 0],
    [0, 1],
    [3, 1],
    [1, 0], // Live on Field 1 (08:56)
    [2, 1], // Live on Field 2 (08:56)
  ];

  const matches = generated.matches.map((match, idx) => {
    if (idx < 8) {
      const [home, away] = scriptedScores[idx];
      return {
        ...match,
        status: 'FINISHED' as const,
        regularScore: { home, away },
      };
    }
    if (idx === 8 || idx === 9) {
      const [home, away] = scriptedScores[idx];
      return {
        ...match,
        status: 'LIVE' as const,
        regularScore: { home, away },
      };
    }
    return match;
  });

  return {
    id: 'buchsicup-e',
    eventId: 'buchsicup-2027',
    customName: 'Junioren E Vormittag',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_2', 'LEVEL_3'],
    date: '2027-01-16',
    startTime: '08:00',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 8,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 12,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'LIVE',
    rules: {
      ...RULE_PRESETS.SFV_INDOOR_FUTSAL,
      forfeitScore: { winner: 1, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'buchsicup-2027',
      'buchsicup-e',
      teams,
      8,
    ).map((r) =>
      r.clubName === 'FC Muri-Gümligen'
        ? {
            ...r,
            trainerName: 'Marco Gerber',
            trainerEmail: 'marco@fcmg.ch',
            trainerPhone: '+41 79 601 88 42',
          }
        : r,
    ),
    teams,
    groups: generated.groups,
    matches,
  };
}

function buildJuniorenFTournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['f-1', 'SC Münchenbuchsee F1', 'SC Münchenbuchsee'],
    ['f-2', 'FC Oftringen', 'FC Oftringen'],
    ['f-3', 'FC Bern F1', 'FC Bern'],
    ['f-4', 'FC Zollikofen F1', 'FC Zollikofen'],
    ['f-5', 'FC Fraubrunnen', 'FC Fraubrunnen'],
    ['f-6', 'FC Urtenen', 'FC Urtenen'],
    ['f-7', 'SC Jegenstorf', 'SC Jegenstorf'],
    ['f-8', 'FC Grauholz', 'FC Grauholz'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, null);

  const generated = generateTournamentSchedule({
    tournamentId: 'buchsicup-f',
    startTime: '08:00',
    playTimeMinutes: 10,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  return {
    id: 'buchsicup-f',
    eventId: 'buchsicup-2027',
    customName: 'Junioren F Hallenfestival',
    sfvCategory: 'JUNIOREN_F',
    strengthLevels: ['OPEN'],
    date: '2027-01-17',
    startTime: '08:00',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '4v4',
    maxSquadSize: 7,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
    showScoresPublicly: false,
    playerListRequired: false,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'CLOSED',
    rules: {
      ...RULE_PRESETS.KINDERFUSSBALL,
      ballType: 'FUTSAL',
      forfeitScore: { winner: 1, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'buchsicup-2027',
      'buchsicup-f',
      teams,
      8,
    ),
    teams,
    groups: generated.groups,
    matches: generated.matches,
  };
}

/**
 * Buchsicup 2027 — Day 1 Slot 2 (2027-01-16 11:30): Junioren E1 (1. Stärkeklasse, SCHEDULE_PUBLISHED — starts later today!)
 */
function buildBuchsicupE1Tournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['be1-1', 'FC Bern Eb1', 'FC Bern'],
    ['be1-2', 'FC Bethlehem BE', 'FC Bethlehem BE'],
    ['be1-3', 'FC Bolligen', 'FC Bolligen'],
    ['be1-4', 'FC Interlaken E-Blau', 'FC Interlaken'],
    ['be1-5', 'FC Goldstern Ea', 'FC Goldstern'],
    ['be1-6', 'FC Bern Eb2', 'FC Bern'],
    ['be1-7', 'SC Wohlensee Ea', 'SC Wohlensee'],
    ['be1-8', 'SC Münchenbuchsee Orange', 'SC Münchenbuchsee'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, 2016);
  const generated = generateTournamentSchedule({
    tournamentId: 'buchsicup-e1',
    startTime: '11:30',
    playTimeMinutes: 12,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: true,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  return {
    id: 'buchsicup-e1',
    eventId: 'buchsicup-2027',
    customName: 'Junioren E1 (1. Stärkeklasse)',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_1'],
    date: '2027-01-16',
    startTime: '11:30',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 8,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 12,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'CLOSED',
    rules: {
      ...RULE_PRESETS.SFV_INDOOR_FUTSAL,
      forfeitScore: { winner: 1, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'buchsicup-2027',
      'buchsicup-e1',
      teams,
      8,
    ),
    teams,
    groups: generated.groups,
    matches: generated.matches,
  };
}

/**
 * Buchsicup 2027 — Day 1 Slot 3 (2027-01-16 14:15): Junioren E2 (2. Stärkeklasse, SCHEDULE_PUBLISHED — starts later today!)
 */
function buildBuchsicupE2Tournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['be2-1', 'FC Wyler rot 1', 'FC Wyler'],
    ['be2-2', 'SC Thörishaus', 'SC Thörishaus'],
    ['be2-3', 'SC Grafenried', 'SC Grafenried'],
    ['be2-4', 'SC Münchenbuchsee E2', 'SC Münchenbuchsee'],
    ['be2-5', 'FC Wyler rot 2', 'FC Wyler'],
    ['be2-6', 'SC Jegenstorf E Weiss 2', 'SC Jegenstorf'],
    ['be2-7', 'FC Aemme blau', 'FC Aemme'],
    ['be2-8', 'FC Laupen E2', 'FC Laupen'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, 2016);
  const generated = generateTournamentSchedule({
    tournamentId: 'buchsicup-e2',
    startTime: '14:15',
    playTimeMinutes: 12,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: true,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  return {
    id: 'buchsicup-e2',
    eventId: 'buchsicup-2027',
    customName: 'Junioren E2 (2. Stärkeklasse)',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_2'],
    date: '2027-01-16',
    startTime: '14:15',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 8,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 12,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'CLOSED',
    rules: {
      ...RULE_PRESETS.SFV_INDOOR_FUTSAL,
      forfeitScore: { winner: 1, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'buchsicup-2027',
      'buchsicup-e2',
      teams,
      8,
    ),
    teams,
    groups: generated.groups,
    matches: generated.matches,
  };
}

/**
 * Buchsicup 2027 — Day 1 Slot 4 (2027-01-16 17:00): Junioren E3 (3. Stärkeklasse, SCHEDULE_PUBLISHED — starts later today!)
 */
function buildBuchsicupE3Tournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['be3-1', 'FC Bethlehem BE Weiss 1', 'FC Bethlehem BE'],
    ['be3-2', 'FC Wyler Rot 3', 'FC Wyler'],
    ['be3-3', 'FC Aarwangen', 'FC Aarwangen'],
    ['be3-4', 'SC Münchenbuchsee E weiss', 'SC Münchenbuchsee'],
    ['be3-5', 'FC Wyler Weiss', 'FC Wyler'],
    ['be3-6', 'FC Bethlehem BE Weiss 2', 'FC Bethlehem BE'],
    ['be3-7', 'SC Grafenried Eb', 'SC Grafenried'],
    ['be3-8', 'SC Ittigen Ec 1', 'SC Ittigen'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, 2017);
  const generated = generateTournamentSchedule({
    tournamentId: 'buchsicup-e3',
    startTime: '17:00',
    playTimeMinutes: 12,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: true,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  return {
    id: 'buchsicup-e3',
    eventId: 'buchsicup-2027',
    customName: 'Junioren E3 (3. Stärkeklasse)',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_3'],
    date: '2027-01-16',
    startTime: '17:00',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 8,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 12,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'CLOSED',
    rules: {
      ...RULE_PRESETS.SFV_INDOOR_FUTSAL,
      forfeitScore: { winner: 1, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'buchsicup-2027',
      'buchsicup-e3',
      teams,
      8,
    ),
    teams,
    groups: generated.groups,
    matches: generated.matches,
  };
}

/**
 * Buchsicup 2027 — Day 2 Slot 2 (2027-01-17 11:00): Junioren F2 Hallenfestival (SCHEDULE_PUBLISHED, tomorrow)
 */
function buildBuchsicupF2Tournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['bf2-1', 'SC Thörishaus F2', 'SC Thörishaus'],
    ['bf2-2', 'SC Münchenbuchsee F2', 'SC Münchenbuchsee'],
    ['bf2-3', 'SC Worb F2', 'SC Worb'],
    ['bf2-4', 'SC Bümpliz 78 F2', 'SC Bümpliz 78'],
    ['bf2-5', 'FC Wyler F2', 'FC Wyler'],
    ['bf2-6', 'SC Jegenstorf F2', 'SC Jegenstorf'],
    ['bf2-7', 'FC Schönbühl F2', 'FC Schönbühl'],
    ['bf2-8', 'FC Hindelbank F2', 'FC Hindelbank'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, null);
  const generated = generateTournamentSchedule({
    tournamentId: 'buchsicup-f2',
    startTime: '11:00',
    playTimeMinutes: 10,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  return {
    id: 'buchsicup-f2',
    eventId: 'buchsicup-2027',
    customName: 'Junioren F2 Hallenfestival',
    sfvCategory: 'JUNIOREN_F',
    strengthLevels: ['OPEN'],
    date: '2027-01-17',
    startTime: '11:00',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '4v4',
    maxSquadSize: 7,
    withReferee: false,
    entryFeeChf: 120,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
    showScoresPublicly: false,
    playerListRequired: false,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'CLOSED',
    rules: {
      ...RULE_PRESETS.KINDERFUSSBALL,
      ballType: 'FUTSAL',
      forfeitScore: { winner: 1, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'buchsicup-2027',
      'buchsicup-f2',
      teams,
      8,
    ),
    teams,
    groups: generated.groups,
    matches: generated.matches,
  };
}

/**
 * Buchsicup 2027 — Day 2 Slot 3 (2027-01-17 14:00): Junioren G Hallenfestival (SCHEDULE_PUBLISHED, tomorrow)
 */
function buildBuchsicupGTournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['bg-1', 'SC Münchenbuchsee G1', 'SC Münchenbuchsee'],
    ['bg-2', 'FC Bern G', 'FC Bern'],
    ['bg-3', 'SC Bümpliz 78 G', 'SC Bümpliz 78'],
    ['bg-4', 'FC Evilard', 'FC Evilard'],
    ['bg-5', 'FC Prishtina Bern', 'FC Prishtina Bern'],
    ['bg-6', 'FC Zollikofen G', 'FC Zollikofen'],
    ['bg-7', 'FC Schönbühl G', 'FC Schönbühl'],
    ['bg-8', 'SC Münchenbuchsee G2', 'SC Münchenbuchsee'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, null);
  const generated = generateTournamentSchedule({
    tournamentId: 'buchsicup-g',
    startTime: '14:00',
    playTimeMinutes: 10,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  return {
    id: 'buchsicup-g',
    eventId: 'buchsicup-2027',
    customName: 'Junioren G Hallenfestival',
    sfvCategory: 'JUNIOREN_G',
    strengthLevels: ['OPEN'],
    date: '2027-01-17',
    startTime: '14:00',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '4v4',
    maxSquadSize: 6,
    withReferee: false,
    entryFeeChf: 120,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
    showScoresPublicly: false,
    playerListRequired: false,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'CLOSED',
    rules: {
      ...RULE_PRESETS.KINDERFUSSBALL,
      ballType: 'FUTSAL',
      forfeitScore: { winner: 1, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'buchsicup-2027',
      'buchsicup-g',
      teams,
      8,
    ),
    teams,
    groups: generated.groups,
    matches: generated.matches,
  };
}

/**
 * Buchsicup 2027 — Day 3 Slot 2 (2027-01-30 12:20): Junioren D7 (3. Stärkeklasse, SCHEDULE_PUBLISHED)
 */
function buildBuchsicupD7Level3Tournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['bd73-1', 'FC Courtelary', 'FC Courtelary'],
    ['bd73-2', 'SC Rüti b. Büren', 'SC Rüti b. Büren'],
    ['bd73-3', 'SC Jegenstorf D7b', 'SC Jegenstorf'],
    ['bd73-4', 'SC Grafenried D7', 'SC Grafenried'],
    ['bd73-5', 'FC Büren a.A.', 'FC Büren a.A.'],
    ['bd73-6', 'SC Münchenbuchsee D7b', 'SC Münchenbuchsee'],
    ['bd73-7', 'FC Biberist', 'FC Biberist'],
    ['bd73-8', 'FC Subingen D7b', 'FC Subingen'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, 2014);
  const generated = generateTournamentSchedule({
    tournamentId: 'buchsicup-d7-3',
    startTime: '12:20',
    playTimeMinutes: 11,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
    includeLowerPlacementGames: true,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  return {
    id: 'buchsicup-d7-3',
    eventId: 'buchsicup-2027',
    customName: 'D7 3. Stärkeklasse',
    sfvCategory: 'JUNIOREN_D7',
    strengthLevels: ['LEVEL_3'],
    date: '2027-01-30',
    startTime: '12:20',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 11,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'CLOSED',
    rules: {
      ...RULE_PRESETS.SFV_INDOOR_FUTSAL,
      forfeitScore: { winner: 1, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'buchsicup-2027',
      'buchsicup-d7-3',
      teams,
      8,
    ),
    teams,
    groups: generated.groups,
    matches: generated.matches,
  };
}

/**
 * Buchsicup 2027 — Day 3 Slot 3 (2027-01-30 16:45): Junioren D9 (SCHEDULE_PUBLISHED)
 */
function buildBuchsicupD9Tournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['bd9-1', 'SC Grafenried D9a', 'SC Grafenried'],
    ['bd9-2', 'SC Jegenstorf D9b', 'SC Jegenstorf'],
    ['bd9-3', 'SC Münchenbuchsee Db', 'SC Münchenbuchsee'],
    ['bd9-4', 'FC Bellach D9', 'FC Bellach'],
    ['bd9-5', 'SC Münchenbuchsee Da', 'SC Münchenbuchsee'],
    ['bd9-6', 'SC Münchenbuchsee Dc', 'SC Münchenbuchsee'],
    ['bd9-7', 'FC Wabern D9a', 'FC Wabern'],
    ['bd9-8', 'FC Hägendorf D9', 'FC Hägendorf'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, 2013);
  const generated = generateTournamentSchedule({
    tournamentId: 'buchsicup-d9',
    startTime: '16:45',
    playTimeMinutes: 11,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
    includeLowerPlacementGames: true,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  return {
    id: 'buchsicup-d9',
    eventId: 'buchsicup-2027',
    customName: 'Junioren D9',
    sfvCategory: 'JUNIOREN_D9',
    strengthLevels: ['LEVEL_1', 'LEVEL_2'],
    date: '2027-01-30',
    startTime: '16:45',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 11,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'CLOSED',
    rules: {
      ...RULE_PRESETS.SFV_INDOOR_FUTSAL,
      forfeitScore: { winner: 1, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'buchsicup-2027',
      'buchsicup-d9',
      teams,
      8,
    ),
    teams,
    groups: generated.groups,
    matches: generated.matches,
  };
}

/**
 * Buchsicup 2027 — Day 4 Slot 1 (2027-01-31 08:00): Juniorinnen D / FF-14 Hallencup (WAITLIST — full 8/8 + 1 waitlisted)
 */
function buildBuchsicupFf14Tournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['bff14-1', 'SC Münchenbuchsee FF-14', 'SC Münchenbuchsee'],
    ['bff14-2', 'FC Niederlenz Team B', 'FC Niederlenz'],
    ['bff14-3', 'FC Breitenrain FF-14b', 'FC Breitenrain'],
    ['bff14-4', 'FC Bern FF-14', 'FC Bern'],
    ['bff14-5', 'FC Wyler FF-14', 'FC Wyler'],
    ['bff14-6', 'FC Nidau FF-14', 'FC Nidau'],
    ['bff14-7', 'FC Niederlenz Team A', 'FC Niederlenz'],
    ['bff14-8', 'FC Zollikofen FF-14', 'FC Zollikofen'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, 2013);
  const regs: TeamRegistration[] = [
    ...registrationsFromTeams('buchsicup-2027', 'buchsicup-ff14', teams, 7),
    {
      id: 'reg-bff14-wait-1',
      tournamentId: 'buchsicup-ff14',
      eventId: 'buchsicup-2027',
      teamName: 'FC Fraubrunnen FF-14',
      clubName: 'FC Fraubrunnen',
      trainerName: 'Jasmin Hofer',
      trainerEmail: 'jasmin.hofer@fcfraubrunnen.ch',
      trainerPhone: '+41 79 502 18 66',
      managementToken: 'tok-bff14-wait-1',
      status: 'WAITLISTED',
      createdAt: '2026-12-16T11:45:00Z',
      players: [],
    },
  ];

  return {
    id: 'buchsicup-ff14',
    eventId: 'buchsicup-2027',
    customName: 'Juniorinnen D / FF-14 Hallencup',
    sfvCategory: 'JUNIORINNEN_FF14',
    strengthLevels: ['OPEN'],
    date: '2027-01-31',
    startTime: '08:00',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_AND_PLACEMENT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 11,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: false,
    registrationOpen: true,
    registrationStatus: 'WAITLIST',
    rules: {
      ...RULE_PRESETS.SFV_INDOOR_FUTSAL,
      forfeitScore: { winner: 1, loser: 0 },
    },
    registrations: regs,
    teams,
    groups: [],
    matches: [],
  };
}

/**
 * Buchsicup 2027 — Day 4 Slot 2 (2027-01-31 12:30): Junioren C (1 group of 6 teams, SCHEDULE_PUBLISHED)
 */
function buildBuchsicupCTournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['bc-1', 'SC Münchenbuchsee', 'SC Münchenbuchsee'],
    ['bc-2', 'FC Subingen', 'FC Subingen'],
    ['bc-3', 'FC Heimberg', 'FC Heimberg'],
    ['bc-4', 'FC Gerlafingen', 'FC Gerlafingen'],
    ['bc-5', 'FC Rothorn', 'FC Rothorn'],
    ['bc-6', 'FC Köniz Ca', 'FC Köniz'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, 2011);
  const generated = generateTournamentSchedule({
    tournamentId: 'buchsicup-c',
    startTime: '12:30',
    playTimeMinutes: 11,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 1,
    playingMode: 'GROUP_AND_PLACEMENT',
    includeLowerPlacementGames: true,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  return {
    id: 'buchsicup-c',
    eventId: 'buchsicup-2027',
    customName: 'Junioren C',
    sfvCategory: 'JUNIOREN_C',
    strengthLevels: ['LEVEL_1'],
    date: '2027-01-31',
    startTime: '12:30',
    maxTeams: 6,
    confirmedTeamsCount: 6,
    groupCount: 1,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 10,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_AND_PLACEMENT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 11,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'CLOSED',
    rules: {
      ...RULE_PRESETS.SFV_INDOOR_FUTSAL,
      forfeitScore: { winner: 3, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'buchsicup-2027',
      'buchsicup-c',
      teams,
      6,
    ),
    teams,
    groups: generated.groups,
    matches: generated.matches,
  };
}

// =============================================================================
// EVENT 2: Frühlingsturnier Köniz 2027 (FVBJ — OPEN & WAITLIST)
// =============================================================================

function buildKoenizFf14Registrations(): TeamRegistration[] {
  const names = [
    ['FC Köniz FF14', 'FC Köniz'],
    ['BSC Young Boys FF14', 'BSC Young Boys'],
    ['FC Thun Berner Oberland', 'FC Thun'],
    ['FC Breitenrain Juniorinnen', 'FC Breitenrain'],
    ['SC Düdingen FF14', 'SC Düdingen'],
  ];
  const confirmed: TeamRegistration[] = names.map(([teamName, clubName], idx) => ({
    id: `reg-kff-${idx + 1}`,
    tournamentId: 'koeniz-ff14',
    eventId: 'koeniz-fruehling-2027',
    teamName,
    clubName,
    trainerName: `Coach ${clubName}`,
    trainerEmail: `ff14-${idx + 1}@example.ch`,
    trainerPhone: `+41 79 ${String(410 + idx * 11).padStart(3, '0')} 22 ${String(10 + idx).padStart(2, '0')}`,
    managementToken: `tok-kff-${idx + 1}`,
    status: idx < 3 ? 'PAID' : 'CONFIRMED',
    createdAt: '2026-11-10T14:00:00Z',
    players: makeSampleRoster(`kff-${idx + 1}`, 2013),
  }));

  confirmed.push({
    id: 'reg-kff-pending-1',
    tournamentId: 'koeniz-ff14',
    eventId: 'koeniz-fruehling-2027',
    teamName: 'FC Belp Juniorinnen',
    clubName: 'FC Belp',
    trainerName: 'Sandra Moser',
    trainerEmail: 'sandra.moser@fcbelp.ch',
    trainerPhone: '+41 79 512 44 18',
    managementToken: 'tok-kff-pending-1',
    status: 'PENDING',
    createdAt: '2026-12-10T09:15:00Z',
    players: [],
  });

  return confirmed;
}

function buildKoenizD9Registrations(): TeamRegistration[] {
  const confirmed: TeamRegistration[] = Array.from({ length: 8 }, (_, idx) => ({
    id: `reg-kd9-${idx + 1}`,
    tournamentId: 'koeniz-d9',
    eventId: 'koeniz-fruehling-2027',
    teamName: `Team D9 #${idx + 1}`,
    clubName: `FC Region ${idx + 1}`,
    trainerName: `Trainer ${idx + 1}`,
    trainerEmail: `d9-${idx + 1}@example.ch`,
    trainerPhone: `+41 78 ${String(220 + idx * 13).padStart(3, '0')} 15 ${String(30 + idx).padStart(2, '0')}`,
    managementToken: `tok-kd9-${idx + 1}`,
    status: idx < 6 ? 'PAID' : 'CONFIRMED',
    createdAt: '2026-11-05T11:00:00Z',
    players: [],
  }));

  confirmed.push({
    id: 'reg-kd9-wait-1',
    tournamentId: 'koeniz-d9',
    eventId: 'koeniz-fruehling-2027',
    teamName: 'FC Muri-Gümligen D9',
    clubName: 'FC Muri-Gümligen',
    trainerName: 'Marco Gerber',
    trainerEmail: 'marco@fcmg.ch',
    trainerPhone: '+41 79 601 88 42',
    managementToken: 'tok-kd9-wait-1',
    status: 'WAITLISTED',
    createdAt: '2026-12-11T16:30:00Z',
    players: [],
  });

  return confirmed;
}

// =============================================================================
// EVENT 3: Eulach Hallenmasters 2027 (FVRZ — 3 non-contiguous days, LIVE + SCHEDULED + OPEN + CANCELLED)
// =============================================================================

function buildEulachD7LiveTournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['ed7-1', 'FC Winterthur D7a', 'FC Winterthur'],
    ['ed7-2', 'FC Töss D7', 'FC Töss'],
    ['ed7-3', 'FC Phönix Seen', 'FC Phönix Seen'],
    ['ed7-4', 'SC Veltheim', 'SC Veltheim'],
    ['ed7-5', 'FC Wiesendangen', 'FC Wiesendangen'],
    ['ed7-6', 'FC Effretikon', 'FC Effretikon'],
    ['ed7-7', 'FC Seuzach', 'FC Seuzach'],
    ['ed7-8', 'FC Oberwinterthur', 'FC Oberwinterthur'],
    ['ed7-9', 'FC Bassersdorf', 'FC Bassersdorf'],
    ['ed7-10', 'FC Kloten', 'FC Kloten'],
    ['ed7-11', 'FC Bülach', 'FC Bülach'],
    ['ed7-12', 'FC Winterthur D7b', 'FC Winterthur'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, 2014);
  const generated = generateTournamentSchedule({
    tournamentId: 'eulach-d7',
    startTime: '08:30',
    playTimeMinutes: 10,
    pauseMinutes: 2,
    fieldCount: 3,
    groupCount: 3,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: false,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  // Rounds 1–2 (08:30, 08:42) FINISHED; Round 3 (08:54–09:04) LIVE at prototype now (09:00)!
  const matches = generated.matches.map((match, idx) => {
    if (idx < 6) {
      return {
        ...match,
        status: 'FINISHED' as const,
        regularScore: { home: (idx % 3) + 1, away: idx % 2 },
      };
    }
    if (idx >= 6 && idx < 9) {
      return {
        ...match,
        status: 'LIVE' as const,
        regularScore: { home: 1, away: idx % 2 },
      };
    }
    return match;
  });

  return {
    id: 'eulach-d7',
    eventId: 'eulach-masters-2027',
    customName: 'Eulach D7 Masters (3 Gruppen)',
    sfvCategory: 'JUNIOREN_D7',
    strengthLevels: ['LEVEL_1', 'LEVEL_2'],
    date: '2027-01-16',
    startTime: '08:30',
    maxTeams: 12,
    confirmedTeamsCount: 12,
    groupCount: 3,
    fieldCount: 3,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: 140,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: false,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'LIVE',
    rules: {
      ...RULE_PRESETS.SFV_INDOOR_HALL,
      forfeitScore: { winner: 3, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'eulach-masters-2027',
      'eulach-d7',
      teams,
      10,
    ).map((r) =>
      r.clubName === 'FC Töss'
        ? {
            ...r,
            trainerName: 'Lukas Baumann',
            trainerEmail: 'lukas.baumann@fctoss.ch',
            trainerPhone: '+41 78 412 30 95',
          }
        : r,
    ),
    teams,
    groups: generated.groups,
    matches,
  };
}

function buildEulachEScheduledTournament(): Tournament {
  const teamSpecs: Array<[string, string, string]> = [
    ['ee-1', 'FC Winterthur E1', 'FC Winterthur'],
    ['ee-2', 'FC Töss E1', 'FC Töss'],
    ['ee-3', 'FC Seen E', 'FC Phönix Seen'],
    ['ee-4', 'SC Veltheim E', 'SC Veltheim'],
    ['ee-5', 'FC Seuzach E', 'FC Seuzach'],
    ['ee-6', 'FC Neftenbach E', 'FC Neftenbach'],
    ['ee-7', 'FC Wiesendangen E', 'FC Wiesendangen'],
    ['ee-8', 'FC Pfungen E', 'FC Pfungen'],
  ];

  const teams = assignTeamsFromSpecs(teamSpecs, 2016);
  const generated = generateTournamentSchedule({
    tournamentId: 'eulach-e',
    startTime: '08:30',
    playTimeMinutes: 11,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_AND_PLACEMENT',
    includeLowerPlacementGames: true,
    teams,
  });
  applyGroupsToTeams(teams, generated.groups);

  return {
    id: 'eulach-e',
    eventId: 'eulach-masters-2027',
    customName: 'Eulach Junioren E Hallencup',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_1'],
    date: '2027-01-17',
    startTime: '08:30',
    maxTeams: 8,
    confirmedTeamsCount: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 8,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_AND_PLACEMENT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 11,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'CLOSED',
    rules: {
      ...RULE_PRESETS.SFV_INDOOR_HALL,
      forfeitScore: { winner: 3, loser: 0 },
    },
    registrations: registrationsFromTeams(
      'eulach-masters-2027',
      'eulach-e',
      teams,
      5,
    ).map((r) =>
      r.clubName === 'FC Töss'
        ? {
            ...r,
            status: 'CONFIRMED',
            trainerName: 'Lukas Baumann',
            trainerEmail: 'lukas.baumann@fctoss.ch',
            trainerPhone: '+41 78 412 30 95',
          }
        : r,
    ),
    teams,
    groups: generated.groups,
    matches: generated.matches,
  };
}

function buildEulachFf11OpenTournament(): Tournament {
  const confirmedSpecs: Array<[string, string, string]> = [
    ['eff11-1', 'FC Winterthur FF-11', 'FC Winterthur'],
    ['eff11-2', 'FC Zürich Frauen FF-11', 'FC Zürich'],
    ['eff11-3', 'FC Uster Juniorinnen', 'FC Uster'],
    ['eff11-4', 'FC Effretikon FF-11', 'FC Effretikon'],
  ];
  const teams = assignTeamsFromSpecs(confirmedSpecs, 2016);
  const regs: TeamRegistration[] = [
    ...registrationsFromTeams('eulach-masters-2027', 'eulach-ff11', teams, 2),
    {
      id: 'reg-eff11-pend-1',
      tournamentId: 'eulach-ff11',
      eventId: 'eulach-masters-2027',
      teamName: 'FC Kloten Juniorinnen',
      clubName: 'FC Kloten',
      trainerName: 'Nadine Frei',
      trainerEmail: 'nadine.frei@fckloten.ch',
      trainerPhone: '+41 79 345 12 88',
      managementToken: 'tok-eff11-pend-1',
      status: 'PENDING',
      createdAt: '2026-12-12T10:20:00Z',
      players: [],
    },
    {
      id: 'reg-eff11-pend-2',
      tournamentId: 'eulach-ff11',
      eventId: 'eulach-masters-2027',
      teamName: 'FC Bülach FF-11',
      clubName: 'FC Bülach',
      trainerName: 'Silvia Keller',
      trainerEmail: 'silvia@fcbuelach.ch',
      trainerPhone: '+41 79 441 77 02',
      managementToken: 'tok-eff11-pend-2',
      status: 'PENDING',
      createdAt: '2026-12-14T18:05:00Z',
      players: [],
    },
  ];

  return {
    id: 'eulach-ff11',
    eventId: 'eulach-masters-2027',
    customName: 'Juniorinnen FF-11 Hallencup',
    sfvCategory: 'JUNIORINNEN_FF11',
    strengthLevels: ['OPEN'],
    date: '2027-01-23',
    startTime: '09:00',
    maxTeams: 8,
    confirmedTeamsCount: 4,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: 110,
    playingMode: 'GROUP_AND_PLACEMENT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 12,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: false,
    registrationOpen: true,
    registrationStatus: 'OPEN',
    rules: { ...RULE_PRESETS.SFV_INDOOR_FUTSAL },
    registrations: regs,
    teams,
    groups: [],
    matches: [],
  };
}

function buildEulachBCancelledTournament(): Tournament {
  return {
    id: 'eulach-b',
    eventId: 'eulach-masters-2027',
    customName: 'Junioren B Abendturnier',
    sfvCategory: 'JUNIOREN_B',
    strengthLevels: ['LEVEL_1', 'LEVEL_2'],
    date: '2027-01-23',
    startTime: '14:30',
    maxTeams: 8,
    confirmedTeamsCount: 0,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 10,
    withReferee: true,
    entryFeeChf: 140,
    playingMode: 'GROUP_AND_KNOCKOUT',
    includeLowerPlacementGames: false,
    playTimeMinutes: 12,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: false,
    registrationOpen: false,
    registrationStatus: 'CANCELLED',
    cancelled: true,
    cancellationReason: 'Zu wenige Anmeldungen in dieser Kategorie',
    rules: { ...RULE_PRESETS.SFV_INDOOR_FUTSAL },
    registrations: [
      {
        id: 'reg-eb-cancelled-1',
        tournamentId: 'eulach-b',
        eventId: 'eulach-masters-2027',
        teamName: 'FC Töss B',
        clubName: 'FC Töss',
        trainerName: 'Lukas Baumann',
        trainerEmail: 'lukas.baumann@fctoss.ch',
        trainerPhone: '+41 78 412 30 95',
        managementToken: 'tok-eb-cancelled-1',
        status: 'CANCELLED',
        refundRequired: true,
        refundProcessed: false,
        cancelledBy: 'TOURNAMENT_CANCELLED',
        createdAt: '2026-11-18T12:00:00Z',
        players: [],
      },
      {
        id: 'reg-eb-cancelled-2',
        tournamentId: 'eulach-b',
        eventId: 'eulach-masters-2027',
        teamName: 'SC Veltheim B',
        clubName: 'SC Veltheim',
        trainerName: 'Daniel Meier',
        trainerEmail: 'daniel.meier@scveltheim.ch',
        trainerPhone: '+41 79 205 61 10',
        managementToken: 'tok-eb-cancelled-2',
        status: 'CANCELLED',
        refundRequired: false,
        cancelledBy: 'TOURNAMENT_CANCELLED',
        createdAt: '2026-11-20T08:45:00Z',
        players: [],
      },
    ],
    teams: [],
    groups: [],
    matches: [],
  };
}

// =============================================================================
// EVENT 4: Tournoi de Printemps Léman 2027 (ACVF — 3-day Pentecost weekend)
// =============================================================================

function buildLemanEvent(): TournamentEvent {
  const eSpecs: Array<[string, string, string]> = [
    ['le-1', 'FC Lausanne-Nord E1', 'FC Lausanne-Nord'],
    ['le-2', 'FC Stade-Lausanne-Ouchy E1', 'FC Stade-Lausanne-Ouchy'],
    ['le-3', 'FC Renens E', 'FC Renens'],
    ['le-4', 'FC Prilly-Sports E', 'FC Prilly-Sports'],
    ['le-5', 'FC Morges E1', 'FC Morges'],
    ['le-6', 'FC Lutry E', 'FC Lutry'],
  ];
  const eTeams = assignTeamsFromSpecs(eSpecs, 2016);
  const eRegs = registrationsFromTeams(
    'leman-printemps-2027',
    'leman-e',
    eTeams,
    4,
  ).map((r) =>
    r.clubName === 'FC Stade-Lausanne-Ouchy'
      ? {
          ...r,
          status: 'PAID' as const,
          trainerName: 'Céline Rochat',
          trainerEmail: 'celine.rochat@slo.ch',
          trainerPhone: '+41 79 845 19 04',
        }
      : r,
  );

  const d9Specs: Array<[string, string, string]> = [
    ['ld9-1', 'FC Lausanne-Nord D9', 'FC Lausanne-Nord'],
    ['ld9-2', 'FC Echallens Région', 'FC Echallens'],
    ['ld9-3', 'FC Renens D9', 'FC Renens'],
    ['ld9-4', 'Yverdon Sport D9', 'Yverdon Sport'],
    ['ld9-5', 'FC Vevey-Sports D9', 'FC Vevey-Sports'],
    ['ld9-6', 'FC Morges D9', 'FC Morges'],
    ['ld9-7', 'FC Crissier D9', 'FC Crissier'],
    ['ld9-8', 'FC Pully Football D9', 'FC Pully Football'],
  ];
  const d9Teams = assignTeamsFromSpecs(d9Specs, 2013);
  const d9Regs: TeamRegistration[] = [
    ...registrationsFromTeams('leman-printemps-2027', 'leman-d9', d9Teams, 7),
    {
      id: 'reg-ld9-wait-1',
      tournamentId: 'leman-d9',
      eventId: 'leman-printemps-2027',
      teamName: 'FC Stade-Lausanne-Ouchy D9',
      clubName: 'FC Stade-Lausanne-Ouchy',
      trainerName: 'Céline Rochat',
      trainerEmail: 'celine.rochat@slo.ch',
      trainerPhone: '+41 79 845 19 04',
      managementToken: 'tok-ld9-wait-1',
      status: 'WAITLISTED',
      createdAt: '2026-12-08T15:10:00Z',
      players: [],
    },
  ];

  const ff14Specs: Array<[string, string, string]> = [
    ['lff-1', 'FC Lausanne-Nord FF-14', 'FC Lausanne-Nord'],
    ['lff-2', 'FC Stade-Lausanne-Ouchy FF-14', 'FC Stade-Lausanne-Ouchy'],
    ['lff-3', 'FC Yverdon Féminin FF-14', 'FC Yverdon Féminin'],
    ['lff-4', 'FC Renens Juniores', 'FC Renens'],
    ['lff-5', 'FC Vevey FF-14', 'FC Vevey-Sports'],
  ];
  const ff14Teams = assignTeamsFromSpecs(ff14Specs, 2013);
  const ff14Regs = registrationsFromTeams(
    'leman-printemps-2027',
    'leman-ff14',
    ff14Teams,
    3,
  ).map((r) =>
    r.clubName === 'FC Stade-Lausanne-Ouchy'
      ? {
          ...r,
          status: 'CONFIRMED' as const,
          trainerName: 'Céline Rochat',
          trainerEmail: 'celine.rochat@slo.ch',
          trainerPhone: '+41 79 845 19 04',
        }
      : r,
  );

  return {
    id: 'leman-printemps-2027',
    name: 'Tournoi de Printemps Léman 2027',
    clubName: 'FC Lausanne-Nord',
    regionalAssociation: 'ACVF',
    venue: 'Centre Sportif de Chavannes, Lausanne',
    description:
      'Le traditionnel tournoi de Pentecôte du FC Lausanne-Nord accueille les catégories E, D9 et FF-14 sur les terrains synthétiques et en gazon du Centre Sportif de Chavannes.\n\nGrande buvette, grillades et animations pour les familles durant tout le week-end. Accès facile en métro M1 (arrêt UNIL-Sorge) ou parking gratuit sur place.',
    contactEmail: 'tournoi@lausanne-nord.ch',
    startDate: '2027-05-22',
    endDate: '2027-05-24',
    tournamentDays: ['2027-05-22', '2027-05-23', '2027-05-24'],
    dayStartTime: '08:30',
    dayEndTime: '18:30',
    defaultEntryFeeChf: 120,
    published: true,
    registrationOpensAt: '2026-11-15T12:00:00',
    registrationClosesAt: '2027-11-15T12:00:00',
    organizerEmails: ['tournoi@lausanne-nord.ch'],
    sharedDesk: {
      eventCode: 'LEMAN27',
      password: 'desk2027',
    },
    regulations: {
      shinGuardsMandatory: true,
      oneTeamPerPlayerInCategory: true,
      maxCoachesOnBench: 2,
      noSmokingInVenue: true,
      noFoodInPlayingArea: true,
      cancellationPolicyText:
        'Annulation gratuite jusqu’à 14 jours avant le tournoi. Passé ce délai, la finance d’inscription reste due.',
      liabilityDisclaimerText:
        'Chaque participant doit être assuré contre les accidents. Le club organisateur décline toute responsabilité.',
      awardsPolicyText: 'Coupes pour le podium et souvenirs pour tous les juniors.',
    },
    tournaments: [
      {
        id: 'leman-e',
        eventId: 'leman-printemps-2027',
        customName: 'Juniors E — Coupe du Léman',
        sfvCategory: 'JUNIOREN_E',
        strengthLevels: ['LEVEL_1', 'LEVEL_2'],
        date: '2027-05-22',
        startTime: '09:00',
        maxTeams: 12,
        confirmedTeamsCount: 6,
        groupCount: 3,
        fieldCount: 3,
        playersOnPitch: '7v7',
        maxSquadSize: 11,
        withReferee: true,
        entryFeeChf: 120,
        playingMode: 'GROUP_AND_KNOCKOUT',
        includeLowerPlacementGames: false,
        playTimeMinutes: 14,
        pauseMinutes: 3,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
        showScoresPublicly: true,
        playerListRequired: true,
        schedulePublished: false,
        registrationOpen: true,
        registrationStatus: 'OPEN',
        rules: RULE_PRESETS.SFV_OUTDOOR,
        registrations: eRegs,
        teams: eTeams,
        groups: [],
        matches: [],
      },
      {
        id: 'leman-d9',
        eventId: 'leman-printemps-2027',
        customName: 'Juniors D9 Promotion',
        sfvCategory: 'JUNIOREN_D9',
        strengthLevels: ['PROMOTION'],
        date: '2027-05-23',
        startTime: '09:00',
        maxTeams: 8,
        confirmedTeamsCount: 8,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '9v9',
        maxSquadSize: 14,
        withReferee: true,
        entryFeeChf: 140,
        playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
        includeLowerPlacementGames: true,
        playTimeMinutes: 15,
        pauseMinutes: 3,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
        showScoresPublicly: true,
        playerListRequired: true,
        schedulePublished: false,
        registrationOpen: true,
        registrationStatus: 'WAITLIST',
        rules: RULE_PRESETS.SFV_OUTDOOR,
        registrations: d9Regs,
        teams: d9Teams,
        groups: [],
        matches: [],
      },
      {
        id: 'leman-ff14',
        eventId: 'leman-printemps-2027',
        customName: 'Juniores FF-14 Pentecôte',
        sfvCategory: 'JUNIORINNEN_FF14',
        strengthLevels: ['OPEN'],
        date: '2027-05-24',
        startTime: '10:00',
        maxTeams: 8,
        confirmedTeamsCount: 5,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '7v7',
        maxSquadSize: 12,
        withReferee: true,
        entryFeeChf: 120,
        playingMode: 'GROUP_AND_PLACEMENT',
        includeLowerPlacementGames: true,
        playTimeMinutes: 15,
        pauseMinutes: 3,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
        showScoresPublicly: true,
        playerListRequired: true,
        schedulePublished: false,
        registrationOpen: true,
        registrationStatus: 'OPEN',
        rules: RULE_PRESETS.SFV_OUTDOOR,
        registrations: ff14Regs,
        teams: ff14Teams,
        groups: [],
        matches: [],
      },
    ],
  };
}

// =============================================================================
// EVENT 5: Pilatus Junioren-Cup 2027 (IFV — PUBLISHED_PRE_REG, opens future!)
// =============================================================================

function buildPilatusPreRegEvent(): TournamentEvent {
  return {
    id: 'pilatus-cup-2027',
    name: 'Pilatus Junioren-Cup 2027',
    clubName: 'SC Kriens',
    regionalAssociation: 'IFV',
    venue: 'Sportanlage Kleinfeld, Kriens',
    description:
      'Sommer-Juniorenturnier auf dem modernen Kunstrasen und Naturrasen der Sportanlage Kleinfeld am Fusse des Pilatus.\n\nGrosse Festwirtschaft mit warmen Speisen, Kuchenbuffet und schattigen Sitzplätzen. Kostenpflichtige Parkplätze direkt beim Stadion sowie ÖV-Anschluss ab Bahnhof Luzern (Bus 1).',
    contactEmail: 'ok@sckriens-junioren.ch',
    startDate: '2027-06-19',
    endDate: '2027-06-20',
    tournamentDays: ['2027-06-19', '2027-06-20'],
    dayStartTime: '08:00',
    dayEndTime: '18:00',
    defaultEntryFeeChf: 130,
    published: true,
    registrationOpensAt: '2027-04-01T18:00:00',
    registrationClosesAt: '2028-04-01T18:00:00',
    organizerEmails: ['ok@sckriens-junioren.ch', 'tournoi@lausanne-nord.ch'],
    sharedDesk: {
      eventCode: 'PILAT27',
      password: 'desk2027',
    },
    regulations: {
      shinGuardsMandatory: true,
      oneTeamPerPlayerInCategory: true,
      maxCoachesOnBench: 2,
      noSmokingInVenue: true,
      noFoodInPlayingArea: true,
      cancellationPolicyText: 'Abmeldung bis 14 Tage vor Turnierbeginn kostenlos.',
      liabilityDisclaimerText: 'Versicherung ist Sache der Teilnehmenden.',
      awardsPolicyText: 'Pokale für die Top 3, Medaillen für alle Teilnehmenden.',
    },
    tournaments: [
      {
        id: 'pilatus-e',
        eventId: 'pilatus-cup-2027',
        customName: 'Pilatus Junioren E Cup',
        sfvCategory: 'JUNIOREN_E',
        strengthLevels: ['LEVEL_1', 'LEVEL_2'],
        date: '2027-06-19',
        startTime: '09:00',
        maxTeams: 8,
        confirmedTeamsCount: 0,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '7v7',
        maxSquadSize: 10,
        withReferee: true,
        entryFeeChf: 130,
        playingMode: 'GROUP_AND_PLACEMENT',
        includeLowerPlacementGames: true,
        playTimeMinutes: 14,
        pauseMinutes: 3,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
        showScoresPublicly: true,
        playerListRequired: true,
        schedulePublished: false,
        registrationOpen: true,
        registrationStatus: 'CLOSED',
        rules: RULE_PRESETS.SFV_OUTDOOR,
        registrations: [],
        teams: [],
        groups: [],
        matches: [],
      },
      {
        id: 'pilatus-d7',
        eventId: 'pilatus-cup-2027',
        customName: 'Pilatus D7 Sommer-Cup',
        sfvCategory: 'JUNIOREN_D7',
        strengthLevels: ['LEVEL_2', 'LEVEL_3'],
        date: '2027-06-20',
        startTime: '09:30',
        maxTeams: 8,
        confirmedTeamsCount: 0,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '7v7',
        maxSquadSize: 11,
        withReferee: true,
        entryFeeChf: 130,
        playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
        includeLowerPlacementGames: true,
        playTimeMinutes: 14,
        pauseMinutes: 3,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
        showScoresPublicly: true,
        playerListRequired: true,
        schedulePublished: false,
        registrationOpen: true,
        registrationStatus: 'CLOSED',
        rules: RULE_PRESETS.SFV_OUTDOOR,
        registrations: [],
        teams: [],
        groups: [],
        matches: [],
      },
    ],
  };
}

// =============================================================================
// EVENT 6: Aargauer Sommer-Cup 2027 (AFV — OPEN + manually CLOSED before schedule)
// =============================================================================

function buildAargauEvent(): TournamentEvent {
  const fSpecs: Array<[string, string, string]> = [
    ['af-1', 'FC Aarau F1', 'FC Aarau'],
    ['af-2', 'FC Baden F', 'FC Baden'],
    ['af-3', 'FC Wohlen F', 'FC Wohlen'],
    ['af-4', 'FC Lenzburg F', 'FC Lenzburg'],
    ['af-5', 'FC Brugg F', 'FC Brugg'],
  ];
  const fTeams = assignTeamsFromSpecs(fSpecs, null);
  const fRegs = registrationsFromTeams(
    'aargau-sommer-2027',
    'aargau-f',
    fTeams,
    3,
  );

  const cSpecs: Array<[string, string, string]> = [
    ['ac-1', 'FC Aarau C1', 'FC Aarau'],
    ['ac-2', 'FC Töss C', 'FC Töss'],
    ['ac-3', 'FC Baden C', 'FC Baden'],
    ['ac-4', 'FC Wohlen C', 'FC Wohlen'],
    ['ac-5', 'FC Suhr C', 'FC Suhr'],
    ['ac-6', 'FC Olten C', 'FC Olten'],
  ];
  const cTeams = assignTeamsFromSpecs(cSpecs, 2011);
  const cRegs = registrationsFromTeams(
    'aargau-sommer-2027',
    'aargau-c',
    cTeams,
    4,
  ).map((r) =>
    r.clubName === 'FC Töss'
      ? {
          ...r,
          status: 'CONFIRMED' as const,
          trainerName: 'Lukas Baumann',
          trainerEmail: 'lukas.baumann@fctoss.ch',
          trainerPhone: '+41 78 412 30 95',
        }
      : r,
  );

  return {
    id: 'aargau-sommer-2027',
    name: 'Aargauer Sommer-Cup 2027',
    clubName: 'FC Aarau Junioren',
    regionalAssociation: 'AFV',
    venue: 'Sportanlage Schachen, Aarau',
    description:
      'Sommerlicher Turnierabschluss im Aarauer Schachen mit gepflegten Naturrasenplätzen direkt an der Aare.\n\nFür das leibliche Wohl sorgt unsere Festwirtschaft mit Grillstand und Glacé. Genügend Parkplätze beim Schachen-Parkplatz vorhanden.',
    contactEmail: 'ok@fcaarau-junioren.ch',
    startDate: '2027-06-26',
    endDate: '2027-06-27',
    tournamentDays: ['2027-06-26', '2027-06-27'],
    dayStartTime: '08:30',
    dayEndTime: '18:30',
    defaultEntryFeeChf: 110,
    published: true,
    registrationOpensAt: '2026-11-20T08:00:00',
    registrationClosesAt: '2027-11-20T08:00:00',
    organizerEmails: ['ok@sckriens-junioren.ch', 'ok@fcwinterthur-junioren.ch'],
    sharedDesk: {
      eventCode: 'AARAU27',
      password: 'desk2027',
    },
    regulations: {
      shinGuardsMandatory: true,
      oneTeamPerPlayerInCategory: true,
      maxCoachesOnBench: 2,
      noSmokingInVenue: false,
      noFoodInPlayingArea: true,
      cancellationPolicyText: 'Kostenlose Abmeldung bis 10 Tage vor Turnierbeginn.',
      liabilityDisclaimerText: 'Versicherung ist Sache der Teilnehmenden.',
      awardsPolicyText: 'Medaillen für alle Kinder, Pokale ab Junioren C.',
    },
    tournaments: [
      {
        id: 'aargau-f',
        eventId: 'aargau-sommer-2027',
        customName: 'Junioren F Play More Football',
        sfvCategory: 'JUNIOREN_F',
        strengthLevels: ['OPEN'],
        date: '2027-06-26',
        startTime: '09:00',
        maxTeams: 8,
        confirmedTeamsCount: 5,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '4v4',
        maxSquadSize: 7,
        withReferee: false,
        entryFeeChf: 90,
        playingMode: 'GROUP_ONLY',
        includeLowerPlacementGames: false,
        playTimeMinutes: 12,
        pauseMinutes: 3,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
        showScoresPublicly: false,
        playerListRequired: false,
        schedulePublished: false,
        registrationOpen: true,
        registrationStatus: 'OPEN',
        rules: RULE_PRESETS.KINDERFUSSBALL,
        registrations: fRegs,
        teams: fTeams,
        groups: [],
        matches: [],
      },
      {
        id: 'aargau-c',
        eventId: 'aargau-sommer-2027',
        customName: 'Junioren C 2. Stärkeklasse',
        sfvCategory: 'JUNIOREN_C',
        strengthLevels: ['LEVEL_2'],
        date: '2027-06-27',
        startTime: '10:00',
        maxTeams: 8,
        confirmedTeamsCount: 6,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: 'SFV',
        maxSquadSize: 16,
        withReferee: true,
        entryFeeChf: 140,
        playingMode: 'GROUP_AND_PLACEMENT',
        includeLowerPlacementGames: true,
        playTimeMinutes: 15,
        pauseMinutes: 3,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
        showScoresPublicly: true,
        playerListRequired: true,
        schedulePublished: false,
        registrationOpen: false, // Manually closed while organizer prepares groups!
        registrationStatus: 'CLOSED',
        rules: RULE_PRESETS.SFV_OUTDOOR,
        registrations: cRegs,
        teams: cTeams,
        groups: [],
        matches: [],
      },
    ],
  };
}

// =============================================================================
// EVENT 7: Ostschweizer Hallencup 2027 (OFV — CANCELLED Event with Refunds!)
// =============================================================================

function buildOstschweizCancelledEvent(): TournamentEvent {
  return {
    id: 'ostschweiz-hallencup-2027',
    name: 'Ostschweizer Hallencup 2027',
    clubName: 'FC St. Gallen Breitensport',
    regionalAssociation: 'OFV',
    venue: 'Athletik Zentrum St. Gallen',
    contactEmail: 'hallencup@fcsg-breitensport.ch',
    startDate: '2027-02-20',
    endDate: '2027-02-21',
    tournamentDays: ['2027-02-20', '2027-02-21'],
    dayStartTime: '08:00',
    dayEndTime: '19:00',
    defaultEntryFeeChf: 120,
    published: true,
    cancelled: true,
    cancellationReason:
      'Hallenumbau kurzfristig verlängert – Rückerstattung aller bezahlten Turniereinsätze erfolgt innert 10 Tagen.',
    registrationOpensAt: '2026-10-15T10:00:00',
    registrationClosesAt: '2027-10-15T10:00:00',
    organizerEmails: ['ok@sckriens-junioren.ch'],
    sharedDesk: {
      eventCode: 'OSTCH27',
      password: 'desk2027',
    },
    regulations: {
      shinGuardsMandatory: true,
      oneTeamPerPlayerInCategory: true,
      maxCoachesOnBench: 2,
      noSmokingInVenue: true,
      noFoodInPlayingArea: true,
      cancellationPolicyText: 'Bei Absage durch den Veranstalter erfolgt 100% Rückerstattung.',
      liabilityDisclaimerText: 'Versicherung ist Sache der Teilnehmenden.',
      awardsPolicyText: 'Erinnerungspreise für alle Teams.',
    },
    tournaments: [
      {
        id: 'ostschweiz-e',
        eventId: 'ostschweiz-hallencup-2027',
        customName: 'Ostschweiz Junioren E',
        sfvCategory: 'JUNIOREN_E',
        strengthLevels: ['LEVEL_1'],
        date: '2027-02-20',
        startTime: '09:00',
        maxTeams: 8,
        confirmedTeamsCount: 0,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '5v5',
        maxSquadSize: 9,
        withReferee: true,
        entryFeeChf: 120,
        playingMode: 'GROUP_AND_PLACEMENT',
        includeLowerPlacementGames: true,
        playTimeMinutes: 12,
        pauseMinutes: 2,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
        showScoresPublicly: true,
        playerListRequired: true,
        schedulePublished: false,
        registrationOpen: false,
        registrationStatus: 'CANCELLED',
        cancelled: true,
        cancellationReason: 'Anlass abgesagt (Hallenumbau)',
        rules: RULE_PRESETS.SFV_INDOOR_FUTSAL,
        registrations: [
          {
            id: 'reg-oe-1',
            tournamentId: 'ostschweiz-e',
            eventId: 'ostschweiz-hallencup-2027',
            teamName: 'FC Gossau E',
            clubName: 'FC Gossau',
            trainerName: 'Thomas Alder',
            trainerEmail: 'thomas.alder@fcgossau.ch',
            trainerPhone: '+41 79 312 45 90',
            managementToken: 'tok-oe-1',
            status: 'CANCELLED',
            refundRequired: true,
            refundProcessed: true,
            cancelledBy: 'TOURNAMENT_CANCELLED',
            createdAt: '2026-11-01T09:00:00Z',
            players: [],
          },
        ],
        teams: [],
        groups: [],
        matches: [],
      },
      {
        id: 'ostschweiz-d7',
        eventId: 'ostschweiz-hallencup-2027',
        customName: 'Ostschweiz D7 Hallencup',
        sfvCategory: 'JUNIOREN_D7',
        strengthLevels: ['LEVEL_2'],
        date: '2027-02-21',
        startTime: '10:00',
        maxTeams: 8,
        confirmedTeamsCount: 0,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '5v5',
        maxSquadSize: 9,
        withReferee: true,
        entryFeeChf: 120,
        playingMode: 'GROUP_AND_KNOCKOUT',
        includeLowerPlacementGames: false,
        playTimeMinutes: 12,
        pauseMinutes: 2,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
        showScoresPublicly: true,
        playerListRequired: true,
        schedulePublished: false,
        registrationOpen: false,
        registrationStatus: 'CANCELLED',
        cancelled: true,
        cancellationReason: 'Anlass abgesagt (Hallenumbau)',
        rules: RULE_PRESETS.SFV_INDOOR_FUTSAL,
        registrations: [
          {
            id: 'reg-od7-1',
            tournamentId: 'ostschweiz-d7',
            eventId: 'ostschweiz-hallencup-2027',
            teamName: 'FC Muri-Gümligen D7',
            clubName: 'FC Muri-Gümligen',
            trainerName: 'Marco Gerber',
            trainerEmail: 'marco@fcmg.ch',
            trainerPhone: '+41 79 601 88 42',
            managementToken: 'tok-od7-1',
            status: 'CANCELLED',
            refundRequired: true,
            refundProcessed: false,
            cancelledBy: 'TOURNAMENT_CANCELLED',
            createdAt: '2026-11-03T13:30:00Z',
            players: [],
          },
        ],
        teams: [],
        groups: [],
        matches: [],
      },
    ],
  };
}

// =============================================================================
// EVENT 8: Nikolaus-Hallencup Solothurn 2026 (SOFV — COMPLETED & ARCHIVED_PURGED)
// =============================================================================

function buildSolothurnCompletedEvent(): TournamentEvent {
  const d7Specs: Array<[string, string, string]> = [
    ['sd7-1', 'FC Solothurn D7a', 'FC Solothurn'],
    ['sd7-2', 'FC Olten D7', 'FC Olten'],
    ['sd7-3', 'FC Grenchen 15', 'FC Grenchen 15'],
    ['sd7-4', 'FC Subingen', 'FC Subingen'],
    ['sd7-5', 'FC Biberist', 'FC Biberist'],
    ['sd7-6', 'FC Bellach', 'FC Bellach'],
  ];
  const d7Teams = assignTeamsFromSpecs(d7Specs, null); // Player lists purged (+7d)!
  const d7Gen = generateTournamentSchedule({
    tournamentId: 'solothurn-d7',
    startTime: '09:00',
    playTimeMinutes: 12,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_AND_PLACEMENT',
    includeLowerPlacementGames: true,
    teams: d7Teams,
  });
  applyGroupsToTeams(d7Teams, d7Gen.groups);
  const d7Matches = d7Gen.matches.map((m, idx) => ({
    ...m,
    status: 'FINISHED' as const,
    regularScore: { home: (idx % 3) + 1, away: idx % 2 },
  }));

  const ff14Specs: Array<[string, string, string]> = [
    ['sff-1', 'FC Solothurn FF-14', 'FC Solothurn'],
    ['sff-2', 'FC Stade-Lausanne-Ouchy FF-14', 'FC Stade-Lausanne-Ouchy'],
    ['sff-3', 'FC Basel Nordwest FF-14', 'FC Basel Nordwest'],
    ['sff-4', 'FC Olten Juniorinnen', 'FC Olten'],
    ['sff-5', 'FC Langenthal FF-14', 'FC Langenthal'],
    ['sff-6', 'SC Zofingen FF-14', 'SC Zofingen'],
  ];
  const ff14Teams = assignTeamsFromSpecs(ff14Specs, null); // Player lists purged (+7d)!
  const ff14Gen = generateTournamentSchedule({
    tournamentId: 'solothurn-ff14',
    startTime: '10:00',
    playTimeMinutes: 12,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_AND_PLACEMENT',
    includeLowerPlacementGames: true,
    teams: ff14Teams,
  });
  applyGroupsToTeams(ff14Teams, ff14Gen.groups);
  const ff14Matches = ff14Gen.matches.map((m, idx) => ({
    ...m,
    status: 'FINISHED' as const,
    regularScore: { home: (idx % 2) + 1, away: idx % 2 },
    penaltyScore:
      m.stage !== 'GROUP' && (idx % 2) + 1 === idx % 2
        ? { home: 3, away: 2 }
        : undefined,
  }));

  return {
    id: 'solothurn-nikolaus-2026',
    name: 'Nikolaus-Hallencup Solothurn 2026',
    clubName: 'FC Solothurn',
    regionalAssociation: 'SOFV',
    venue: 'CIS Sportcenter, Solothurn',
    contactEmail: 'ok@fcsolothurn-junioren.ch',
    startDate: '2026-12-05',
    endDate: '2026-12-06',
    tournamentDays: ['2026-12-05', '2026-12-06'],
    dayStartTime: '08:30',
    dayEndTime: '18:00',
    defaultEntryFeeChf: 115,
    published: true,
    registrationOpensAt: '2026-09-01T08:00:00',
    registrationClosesAt: '2027-09-01T08:00:00',
    organizerEmails: ['ok@sckriens-junioren.ch'],
    playerListsPurgedAt: '2026-12-13T00:00:00Z',
    sharedDesk: {
      eventCode: 'SOLO26',
      password: 'desk2026',
    },
    regulations: {
      shinGuardsMandatory: true,
      oneTeamPerPlayerInCategory: true,
      maxCoachesOnBench: 2,
      noSmokingInVenue: true,
      noFoodInPlayingArea: true,
      cancellationPolicyText: 'Abmeldung bis 14 Tage vor Turnierbeginn kostenlos.',
      liabilityDisclaimerText: 'Versicherung ist Sache der Teilnehmenden.',
      awardsPolicyText: 'Samichlaus-Säckli und Medaillen für alle Teams.',
    },
    tournaments: [
      {
        id: 'solothurn-d7',
        eventId: 'solothurn-nikolaus-2026',
        customName: 'Nikolaus D7 Hallencup',
        sfvCategory: 'JUNIOREN_D7',
        strengthLevels: ['LEVEL_1', 'LEVEL_2'],
        date: '2026-12-05',
        startTime: '09:00',
        maxTeams: 6,
        confirmedTeamsCount: 6,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '5v5',
        maxSquadSize: 9,
        withReferee: true,
        entryFeeChf: 115,
        playingMode: 'GROUP_AND_PLACEMENT',
        includeLowerPlacementGames: true,
        playTimeMinutes: 12,
        pauseMinutes: 2,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
        showScoresPublicly: true,
        playerListRequired: true,
        schedulePublished: true,
        registrationOpen: false,
        registrationStatus: 'FINISHED',
        rules: RULE_PRESETS.SFV_INDOOR_FUTSAL,
        registrations: registrationsFromTeams(
          'solothurn-nikolaus-2026',
          'solothurn-d7',
          d7Teams,
          6,
          '2026-09-20T10:00:00Z',
        ),
        teams: d7Teams,
        groups: d7Gen.groups,
        matches: d7Matches,
      },
      {
        id: 'solothurn-ff14',
        eventId: 'solothurn-nikolaus-2026',
        customName: 'Nikolaus FF-14 Cup',
        sfvCategory: 'JUNIORINNEN_FF14',
        strengthLevels: ['OPEN'],
        date: '2026-12-06',
        startTime: '10:00',
        maxTeams: 6,
        confirmedTeamsCount: 6,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '5v5',
        maxSquadSize: 9,
        withReferee: true,
        entryFeeChf: 115,
        playingMode: 'GROUP_AND_PLACEMENT',
        includeLowerPlacementGames: true,
        playTimeMinutes: 12,
        pauseMinutes: 2,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
        showScoresPublicly: true,
        playerListRequired: true,
        schedulePublished: true,
        registrationOpen: false,
        registrationStatus: 'FINISHED',
        rules: RULE_PRESETS.SFV_INDOOR_FUTSAL,
        registrations: registrationsFromTeams(
          'solothurn-nikolaus-2026',
          'solothurn-ff14',
          ff14Teams,
          6,
          '2026-09-22T14:00:00Z',
        ).map((r) =>
          r.clubName === 'FC Stade-Lausanne-Ouchy'
            ? {
                ...r,
                trainerName: 'Céline Rochat',
                trainerEmail: 'celine.rochat@slo.ch',
                trainerPhone: '+41 79 845 19 04',
              }
            : r,
        ),
        teams: ff14Teams,
        groups: ff14Gen.groups,
        matches: ff14Matches,
      },
    ],
  };
}

// =============================================================================
// EVENT 8b: Neujahrs-Hallencup Burgdorf 2027 (FVBJ — COMPLETED last weekend 09./10.01., player lists retained until +7d = 17.01.)
// =============================================================================

function buildNeujahrBurgdorfCompletedEvent(): TournamentEvent {
  const eSpecs: Array<[string, string, string]> = [
    ['ne-1', 'SC Burgdorf Ea', 'SC Burgdorf'],
    ['ne-2', 'FC Belp', 'FC Belp'],
    ['ne-3', 'FC Kirchberg Ea', 'FC Kirchberg'],
    ['ne-4', 'FC Utzenstorf', 'FC Utzenstorf'],
    ['ne-5', 'SC Münchenbuchsee Ea', 'SC Münchenbuchsee'],
    ['ne-6', 'FC Konolfingen', 'FC Konolfingen'],
  ];
  const eTeams = assignTeamsFromSpecs(eSpecs, 2016);
  const eGen = generateTournamentSchedule({
    tournamentId: 'neujahr-e',
    startTime: '08:30',
    playTimeMinutes: 12,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_AND_PLACEMENT',
    includeLowerPlacementGames: true,
    teams: eTeams,
  });
  applyGroupsToTeams(eTeams, eGen.groups);
  const completedScores: Array<[number, number, [number, number]?]> = [
    [3, 1],
    [2, 0],
    [1, 2],
    [1, 1],
    [2, 1],
    [0, 1],
    [3, 2],
    [1, 1, [4, 3]],
    [2, 1],
  ];
  const eMatches = eGen.matches.map((match, idx) => {
    const [home, away, pens] = completedScores[idx] ?? [1, 0];
    return {
      ...match,
      status: 'FINISHED' as const,
      regularScore: { home, away },
      penaltyScore: pens ? { home: pens[0], away: pens[1] } : undefined,
    };
  });

  const fSpecs: Array<[string, string, string]> = [
    ['nf-1', 'SC Burgdorf F1', 'SC Burgdorf'],
    ['nf-2', 'FC Oberburg F', 'FC Oberburg'],
    ['nf-3', 'FC Kirchberg F', 'FC Kirchberg'],
    ['nf-4', 'FC Hasle-Rüegsau F', 'FC Hasle-Rüegsau'],
    ['nf-5', 'FC Langnau F', 'FC Langnau'],
    ['nf-6', 'FC Sumiswald F', 'FC Sumiswald'],
    ['nf-7', 'FC Krauchthal F', 'FC Krauchthal'],
    ['nf-8', 'SC Burgdorf F2', 'SC Burgdorf'],
  ];
  const fTeams = assignTeamsFromSpecs(fSpecs, null);
  const fGen = generateTournamentSchedule({
    tournamentId: 'neujahr-f',
    startTime: '08:30',
    playTimeMinutes: 10,
    pauseMinutes: 2,
    fieldCount: 2,
    groupCount: 2,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    teams: fTeams,
  });
  applyGroupsToTeams(fTeams, fGen.groups);
  const fMatches = fGen.matches.map((m, idx) => ({
    ...m,
    status: 'FINISHED' as const,
    regularScore: { home: (idx % 3) + 1, away: idx % 2 },
  }));

  return {
    id: 'neujahr-cup-2027',
    name: 'Neujahrs-Hallencup Burgdorf 2027',
    clubName: 'SC Burgdorf',
    regionalAssociation: 'FVBJ',
    venue: 'Sporthalle Lindenfeld, Burgdorf',
    description:
      'Der SC Burgdorf lädt zum traditionellen Neujahrs-Hallencup in der Dreifach-Sporthalle Lindenfeld ein.\n\nGespielt wird auf zwei Spielfeldern mit Futsal-Bällen. Durchgehende Festwirtschaft im Foyer und gratis Parkplätze direkt vor der Halle.',
    contactEmail: 'ok@scburgdorf-junioren.ch',
    startDate: '2027-01-09',
    endDate: '2027-01-10',
    tournamentDays: ['2027-01-09', '2027-01-10'],
    dayStartTime: '08:00',
    dayEndTime: '18:00',
    defaultEntryFeeChf: 120,
    published: true,
    registrationOpensAt: '2026-10-01T08:00:00',
    registrationClosesAt: '2027-10-01T08:00:00',
    organizerEmails: [DEMO_ORGANIZER_ACCOUNT.email, 'turnier@fckoeniz.ch'],
    sharedDesk: {
      eventCode: 'BURGD27',
      password: 'desk2027',
    },
    regulations: {
      shinGuardsMandatory: true,
      oneTeamPerPlayerInCategory: true,
      maxCoachesOnBench: 2,
      noSmokingInVenue: true,
      noFoodInPlayingArea: true,
      cancellationPolicyText: 'Abmeldung bis 14 Tage vor Turnierbeginn kostenlos.',
      liabilityDisclaimerText: 'Versicherung ist Sache der Teilnehmenden.',
      awardsPolicyText: 'Pokale für Plätze 1–3, Medaillen für alle Kinder.',
    },
    tournaments: [
      {
        id: 'neujahr-e',
        eventId: 'neujahr-cup-2027',
        customName: 'Neujahrs-Cup Junioren E',
        sfvCategory: 'JUNIOREN_E',
        strengthLevels: ['OPEN'],
        date: '2027-01-09',
        startTime: '08:30',
        maxTeams: 6,
        confirmedTeamsCount: 6,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '5v5',
        maxSquadSize: 8,
        withReferee: true,
        entryFeeChf: 120,
        playingMode: 'GROUP_AND_PLACEMENT',
        includeLowerPlacementGames: true,
        playTimeMinutes: 12,
        pauseMinutes: 2,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
        showScoresPublicly: true,
        playerListRequired: true,
        schedulePublished: true,
        registrationOpen: false,
        registrationStatus: 'FINISHED',
        rules: RULE_PRESETS.SFV_INDOOR_FUTSAL,
        registrations: registrationsFromTeams(
          'neujahr-cup-2027',
          'neujahr-e',
          eTeams,
          6,
        ).map((r) =>
          r.clubName === 'FC Belp'
            ? {
                ...r,
                trainerName: 'Sandra Moser',
                trainerEmail: 'sandra.moser@fcbelp.ch',
                trainerPhone: '+41 79 512 44 18',
              }
            : r,
        ),
        teams: eTeams,
        groups: eGen.groups,
        matches: eMatches,
      },
      {
        id: 'neujahr-f',
        eventId: 'neujahr-cup-2027',
        customName: 'Neujahrs-Festival Junioren F',
        sfvCategory: 'JUNIOREN_F',
        strengthLevels: ['OPEN'],
        date: '2027-01-10',
        startTime: '08:30',
        maxTeams: 8,
        confirmedTeamsCount: 8,
        groupCount: 2,
        fieldCount: 2,
        playersOnPitch: '4v4',
        maxSquadSize: 7,
        withReferee: false,
        entryFeeChf: 100,
        playingMode: 'GROUP_ONLY',
        includeLowerPlacementGames: false,
        playTimeMinutes: 10,
        pauseMinutes: 2,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
        showScoresPublicly: false,
        playerListRequired: false,
        schedulePublished: true,
        registrationOpen: false,
        registrationStatus: 'FINISHED',
        rules: RULE_PRESETS.KINDERFUSSBALL,
        registrations: registrationsFromTeams(
          'neujahr-cup-2027',
          'neujahr-f',
          fTeams,
          8,
        ),
        teams: fTeams,
        groups: fGen.groups,
        matches: fMatches,
      },
    ],
  };
}

// =============================================================================
// MASTER SEED GENERATOR
// =============================================================================

export function createSeedEvents(): TournamentEvent[] {
  const ff14Regs = buildKoenizFf14Registrations();
  const d9Regs = buildKoenizD9Registrations();
  const koenizGSpecs: Array<[string, string, string]> = [
    ['kg-1', 'FC Köniz G1', 'FC Köniz'],
    ['kg-2', 'FC Belp G', 'FC Belp'],
    ['kg-3', 'FC Wabern G', 'FC Wabern'],
    ['kg-4', 'SC Bümpliz 78 G', 'SC Bümpliz 78'],
  ];
  const koenizGTeams = assignTeamsFromSpecs(koenizGSpecs, null);
  const koenizGRegs = registrationsFromTeams(
    'koeniz-fruehling-2027',
    'koeniz-g',
    koenizGTeams,
    2,
  );

  return [
    // 1. 29. Buchsicup 2027 (FVBJ — 4 non-contiguous days, LIVE + SCHEDULED + FINISHED)
    {
      id: 'buchsicup-2027',
      name: '29. Buchsicup 2027',
      clubName: 'SC Münchenbuchsee',
      regionalAssociation: 'FVBJ',
      venue: 'Bodenackerhalle, Höheweg 30, 3053 Münchenbuchsee',
      description:
        'Herzlich willkommen zum 29. Buchsicup des SC Münchenbuchsee! An zwei Turnierwochenenden (16./17. sowie 30./31. Januar 2027) messen sich Juniorinnen und Junioren von den Kategorien G bis C in der Dreifach-Sporthalle Bodenacker.\n\n• Spielmodus: Gespielt wird auf 2 Spielfeldern mit offiziellen Futsal-Bällen und Schiedsrichtern.\n• Festwirtschaft: Durchgehend geöffnet mit warmen Speisen, Pasta, Sandwiches, Kuchenbuffet und Getränken.\n• Anreise & Parkplätze: Gratis Parkplätze direkt bei der Bodenackerhalle (Höheweg 30) sowie 8 Gehminuten ab Bahnhof Münchenbuchsee.\n• Auszeichnungen: Erinnerungspreis für alle teilnehmenden Kinder und Jugendlichen.',
      contactEmail: 'buchsicup@scmuenchenbuchsee.ch',
      startDate: '2027-01-16',
      endDate: '2027-01-31',
      tournamentDays: ['2027-01-16', '2027-01-17', '2027-01-30', '2027-01-31'],
      dayStartTime: '08:00',
      dayEndTime: '20:00',
      defaultEntryFeeChf: 120,
      published: true,
      registrationOpensAt: '2026-10-01T08:00:00',
      registrationClosesAt: '2027-10-01T08:00:00',
      organizerEmails: [
        DEMO_ORGANIZER_ACCOUNT.email,
        'turnier@fckoeniz.ch',
        'turnierleitung@scmuenchenbuchsee.ch',
      ],
      sharedDesk: {
        eventCode: 'BUCHSI27',
        password: 'desk2027',
      },
      regulations: {
        shinGuardsMandatory: true,
        oneTeamPerPlayerInCategory: true,
        maxCoachesOnBench: 2,
        noSmokingInVenue: true,
        noFoodInPlayingArea: true,
        cancellationPolicyText:
          'Abmeldung bis 2 Wochen vorher: CHF 100.– · Weniger als 2 Wochen: CHF 200.– · Unentschuldigtes Fernbleiben: CHF 300.–',
        liabilityDisclaimerText:
          'Die Spieler müssen gegen Unfall versichert sein. Der SC Münchenbuchsee und die Gemeinde lehnen bei Diebstahl oder Unfall jegliche Haftung ab.',
        awardsPolicyText:
          'Alle Teilnehmenden erhalten einen Erinnerungspreis (im Rahmen der maximalen Kadergrösse pro Team).',
      },
      tournaments: [
        buildJuniorenETournament(),
        buildBuchsicupE1Tournament(),
        buildBuchsicupE2Tournament(),
        buildBuchsicupE3Tournament(),
        buildJuniorenFTournament(),
        buildBuchsicupF2Tournament(),
        buildBuchsicupGTournament(),
        buildD7Tournament(),
        buildBuchsicupD7Level3Tournament(),
        buildBuchsicupD9Tournament(),
        buildBuchsicupFf14Tournament(),
        buildBuchsicupCTournament(),
      ],
    },

    // 2. Frühlingsturnier Köniz 2027 (FVBJ — OPEN + WAITLIST)
    {
      id: 'koeniz-fruehling-2027',
      name: 'Frühlingsturnier Köniz 2027',
      clubName: 'FC Köniz',
      regionalAssociation: 'FVBJ',
      venue: 'Sportplatz Liebefeld-Hessgut, Köniz',
      description:
        'Das beliebte Frühlingsturnier des FC Köniz auf dem Sportplatz Liebefeld-Hessgut bietet hochklassigen Junioren- und Juniorinnenfussball auf Kunstrasen und Naturrasen.\n\nGrosse Festwirtschaft mit Grill, Salatbuffet und Kaffee & Kuchen. Anreise mit S-Bahn/Bus bis Liebefeld Park empfohlen; beschränkte Parkplätze vor Ort.',
      contactEmail: 'turnier@fckoeniz.ch',
      startDate: '2027-05-08',
      endDate: '2027-05-09',
      tournamentDays: ['2027-05-08', '2027-05-09'],
      dayStartTime: '08:00',
      dayEndTime: '19:00',
      defaultEntryFeeChf: 130,
      published: true,
      registrationOpensAt: '2026-11-01T18:00:00',
      registrationClosesAt: '2027-11-01T18:00:00',
      organizerEmails: [DEMO_ORGANIZER_ACCOUNT.email, 'turnier@fckoeniz.ch'],
      sharedDesk: {
        eventCode: 'KOENIZ27',
        password: 'desk2027',
      },
      regulations: {
        shinGuardsMandatory: true,
        oneTeamPerPlayerInCategory: true,
        maxCoachesOnBench: 2,
        noSmokingInVenue: false,
        noFoodInPlayingArea: true,
        cancellationPolicyText: 'Abmeldung bis 14 Tage vor Turnierbeginn kostenlos möglich.',
        liabilityDisclaimerText: 'Versicherung ist Sache der Teilnehmenden.',
        awardsPolicyText: 'Pokale für Plätze 1–3, Medaillen für alle Kinder.',
      },
      tournaments: [
        {
          id: 'koeniz-ff14',
          eventId: 'koeniz-fruehling-2027',
          customName: 'FF-14 Frühlings-Cup',
          sfvCategory: 'JUNIORINNEN_FF14',
          strengthLevels: ['PROMOTION'],
          date: '2027-05-08',
          startTime: '09:00',
          maxTeams: 8,
          confirmedTeamsCount: 5,
          groupCount: 2,
          fieldCount: 2,
          playersOnPitch: '7v7',
          maxSquadSize: 11,
          withReferee: true,
          entryFeeChf: 130,
          playingMode: 'GROUP_AND_KNOCKOUT',
          includeLowerPlacementGames: true,
          playTimeMinutes: 15,
          pauseMinutes: 3,
          tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
          showScoresPublicly: true,
          playerListRequired: true,
          schedulePublished: false,
          registrationOpen: true,
          registrationStatus: 'OPEN',
          rules: RULE_PRESETS.SFV_OUTDOOR,
          registrations: ff14Regs,
          teams: ff14Regs
            .filter((r) => r.status === 'CONFIRMED' || r.status === 'PAID')
            .map((r) => ({
              id: r.id,
              name: r.teamName,
              clubName: r.clubName,
              groupId: '',
              players: r.players,
            })),
          groups: [],
          matches: [],
        },
        {
          id: 'koeniz-d9',
          eventId: 'koeniz-fruehling-2027',
          customName: 'D9 1. Stärkeklasse',
          sfvCategory: 'JUNIOREN_D9',
          strengthLevels: ['LEVEL_1'],
          date: '2027-05-09',
          startTime: '09:30',
          maxTeams: 8,
          confirmedTeamsCount: 8,
          groupCount: 2,
          fieldCount: 2,
          playersOnPitch: '9v9',
          maxSquadSize: 13,
          withReferee: true,
          entryFeeChf: 140,
          playingMode: 'GROUP_AND_KNOCKOUT',
          includeLowerPlacementGames: false,
          playTimeMinutes: 15,
          pauseMinutes: 3,
          tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
          showScoresPublicly: true,
          playerListRequired: true,
          schedulePublished: false,
          registrationOpen: true,
          registrationStatus: 'WAITLIST',
          rules: RULE_PRESETS.SFV_OUTDOOR,
          registrations: d9Regs,
          teams: d9Regs
            .filter((r) => r.status === 'CONFIRMED' || r.status === 'PAID')
            .map((r) => ({
              id: r.id,
              name: r.teamName,
              clubName: r.clubName,
              groupId: '',
              players: r.players,
            })),
          groups: [],
          matches: [],
        },
        {
          id: 'koeniz-g',
          eventId: 'koeniz-fruehling-2027',
          customName: 'Junioren G Play More Festival',
          sfvCategory: 'JUNIOREN_G',
          strengthLevels: ['OPEN'],
          date: '2027-05-08',
          startTime: '14:00',
          maxTeams: 8,
          confirmedTeamsCount: 4,
          groupCount: 2,
          fieldCount: 2,
          playersOnPitch: '4v4',
          maxSquadSize: 6,
          withReferee: false,
          entryFeeChf: 80,
          playingMode: 'GROUP_ONLY',
          includeLowerPlacementGames: false,
          playTimeMinutes: 10,
          pauseMinutes: 3,
          tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
          showScoresPublicly: false,
          playerListRequired: false,
          schedulePublished: false,
          registrationOpen: true,
          registrationStatus: 'OPEN',
          rules: RULE_PRESETS.KINDERFUSSBALL,
          registrations: koenizGRegs,
          teams: koenizGTeams,
          groups: [],
          matches: [],
        },
      ],
    },

    // 3. Eulach Hallenmasters 2027 (FVRZ — 3 non-contiguous days, LIVE + SCHEDULED + OPEN + CANCELLED)
    {
      id: 'eulach-masters-2027',
      name: 'Eulach Hallenmasters 2027',
      clubName: 'FC Winterthur Junioren',
      regionalAssociation: 'FVRZ',
      venue: 'AXA Arena / Eulachhalle, Winterthur',
      description:
        'Spannender Hallenfussball in der Eulachhalle / AXA Arena Winterthur — organisiert von der Juniorenabteilung des FC Winterthur.\n\nGespielt wird auf Hallenboden mit Futsal-Bällen. Reichhaltige Festwirtschaft auf der Galerie mit Blick auf beide Spielfelder. Parkhaus direkt neben der Halle.',
      contactEmail: 'ok@fcwinterthur-junioren.ch',
      startDate: '2027-01-16',
      endDate: '2027-01-23',
      tournamentDays: ['2027-01-16', '2027-01-17', '2027-01-23'],
      dayStartTime: '08:00',
      dayEndTime: '19:30',
      defaultEntryFeeChf: 120,
      published: true,
      registrationOpensAt: '2026-10-10T12:00:00',
      registrationClosesAt: '2027-10-10T12:00:00',
      organizerEmails: ['ok@fcwinterthur-junioren.ch'],
      sharedDesk: {
        eventCode: 'EULACH27',
        password: 'desk2027',
      },
      regulations: {
        shinGuardsMandatory: true,
        oneTeamPerPlayerInCategory: true,
        maxCoachesOnBench: 2,
        noSmokingInVenue: true,
        noFoodInPlayingArea: true,
        cancellationPolicyText:
          'Abmeldung bis 14 Tage vor Turnierbeginn kostenlos; danach wird der halbe Einsatz verrechnet.',
        liabilityDisclaimerText:
          'Versicherung ist Sache der Teilnehmenden. Der Veranstalter lehnt jede Haftung ab.',
        awardsPolicyText: 'Pokale für die ersten 3 Teams sowie Medaillen für alle Kinder.',
      },
      tournaments: [
        buildEulachD7LiveTournament(),
        buildEulachEScheduledTournament(),
        buildEulachFf11OpenTournament(),
        buildEulachBCancelledTournament(),
      ],
    },

    // 4. Tournoi de Printemps Léman 2027 (ACVF — 3-day Pentecost, OPEN + WAITLIST)
    buildLemanEvent(),

    // 5. Pilatus Junioren-Cup 2027 (IFV — PUBLISHED_PRE_REG, opens future!)
    buildPilatusPreRegEvent(),

    // 6. Aargauer Sommer-Cup 2027 (AFV — OPEN + manually CLOSED)
    buildAargauEvent(),

    // 7. Ostschweizer Hallencup 2027 (OFV — CANCELLED Event with refund tracking)
    buildOstschweizCancelledEvent(),

    // 8. Neujahrs-Hallencup Burgdorf 2027 (FVBJ — COMPLETED last weekend 09./10.01., purge tomorrow!)
    buildNeujahrBurgdorfCompletedEvent(),

    // 9. Nikolaus-Hallencup Solothurn 2026 (SOFV — COMPLETED & ARCHIVED_PURGED)
    buildSolothurnCompletedEvent(),

    // 9. Herbst-Cup 2027 (Entwurf) (FVBJ — PRIVATE Draft, 3 non-contiguous days + unscheduled tournaments for Day Planner)
    {
      id: 'herbstcup-2027-draft',
      name: 'Herbst-Cup 2027 (Entwurf)',
      clubName: 'SC Münchenbuchsee',
      regionalAssociation: 'FVBJ',
      venue: 'Sportplatz Hirzenfeld, Münchenbuchsee',
      contactEmail: 'ok@scmuenchenbuchsee.ch',
      startDate: '2027-09-18',
      endDate: '2027-09-25',
      tournamentDays: ['2027-09-18', '2027-09-19', '2027-09-25'],
      dayStartTime: '08:00',
      dayEndTime: '19:00',
      defaultEntryFeeChf: 100,
      published: false,
      organizerEmails: [DEMO_ORGANIZER_ACCOUNT.email],
      sharedDesk: {
        eventCode: 'HERBST27',
        password: 'desk2027',
      },
      regulations: {
        shinGuardsMandatory: true,
        oneTeamPerPlayerInCategory: true,
        maxCoachesOnBench: 2,
        noSmokingInVenue: false,
        noFoodInPlayingArea: true,
        cancellationPolicyText: 'Abmeldung bis 14 Tage vor Turnierbeginn kostenlos.',
        liabilityDisclaimerText: 'Versicherung ist Sache der Teilnehmenden.',
        awardsPolicyText: 'Preise für alle Kinder.',
      },
      tournaments: [
        {
          id: 'herbst-e1',
          eventId: 'herbstcup-2027-draft',
          customName: 'Junioren E Herbst-Cup',
          sfvCategory: 'JUNIOREN_E',
          strengthLevels: ['OPEN'],
          date: '2027-09-18',
          startTime: '09:00',
          maxTeams: 8,
          confirmedTeamsCount: 0,
          groupCount: 2,
          fieldCount: 2,
          playersOnPitch: 'SFV',
          maxSquadSize: 10,
          withReferee: true,
          entryFeeChf: 100,
          playingMode: 'GROUP_AND_PLACEMENT',
          includeLowerPlacementGames: true,
          playTimeMinutes: 14,
          pauseMinutes: 2,
          tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
          showScoresPublicly: true,
          playerListRequired: true,
          schedulePublished: false,
          registrationOpen: true,
          registrationStatus: 'CLOSED',
          rules: RULE_PRESETS.SFV_OUTDOOR,
          registrations: [],
          teams: [],
          groups: [],
          matches: [],
        },
        {
          id: 'herbst-d7',
          eventId: 'herbstcup-2027-draft',
          customName: 'D7 Herbst-Turnier (noch offen)',
          sfvCategory: 'JUNIOREN_D7',
          strengthLevels: ['LEVEL_1', 'LEVEL_2'],
          date: '',
          startTime: '',
          maxTeams: 8,
          confirmedTeamsCount: 0,
          groupCount: 2,
          fieldCount: 2,
          playersOnPitch: '7v7',
          maxSquadSize: 11,
          withReferee: true,
          entryFeeChf: 110,
          playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
          includeLowerPlacementGames: true,
          playTimeMinutes: 12,
          pauseMinutes: 2,
          tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
          showScoresPublicly: true,
          playerListRequired: true,
          schedulePublished: false,
          registrationOpen: true,
          registrationStatus: 'CLOSED',
          rules: RULE_PRESETS.SFV_OUTDOOR,
          registrations: [],
          teams: [],
          groups: [],
          matches: [],
        },
        {
          id: 'herbst-ff11',
          eventId: 'herbstcup-2027-draft',
          customName: 'Juniorinnen FF-11 (noch offen)',
          sfvCategory: 'JUNIORINNEN_FF11',
          strengthLevels: ['OPEN'],
          date: '',
          startTime: '',
          maxTeams: 6,
          confirmedTeamsCount: 0,
          groupCount: 2,
          fieldCount: 2,
          playersOnPitch: '7v7',
          maxSquadSize: 10,
          withReferee: true,
          entryFeeChf: 100,
          playingMode: 'GROUP_AND_PLACEMENT',
          includeLowerPlacementGames: true,
          playTimeMinutes: 14,
          pauseMinutes: 2,
          tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
          showScoresPublicly: true,
          playerListRequired: true,
          schedulePublished: false,
          registrationOpen: true,
          registrationStatus: 'CLOSED',
          rules: RULE_PRESETS.SFV_OUTDOOR,
          registrations: [],
          teams: [],
          groups: [],
          matches: [],
        },
      ],
    },

    // 10. Winterthurer Hallenfestival 2027 (Entwurf) (FVRZ — PRIVATE Draft owned by Elena Rossi, 4 non-contiguous days)
    {
      id: 'winti-draft-2027',
      name: 'Winterthurer Hallenfestival 2027 (Entwurf)',
      clubName: 'FC Winterthur Junioren',
      regionalAssociation: 'FVRZ',
      venue: 'Sporthalle Neuhegi, Winterthur',
      contactEmail: 'ok@fcwinterthur-junioren.ch',
      startDate: '2027-11-20',
      endDate: '2027-11-28',
      tournamentDays: ['2027-11-20', '2027-11-21', '2027-11-27', '2027-11-28'],
      dayStartTime: '08:00',
      dayEndTime: '18:30',
      defaultEntryFeeChf: 110,
      published: false,
      organizerEmails: ['ok@fcwinterthur-junioren.ch'],
      sharedDesk: {
        eventCode: 'WINTI27',
        password: 'desk2027',
      },
      regulations: {
        shinGuardsMandatory: true,
        oneTeamPerPlayerInCategory: true,
        maxCoachesOnBench: 2,
        noSmokingInVenue: true,
        noFoodInPlayingArea: true,
        cancellationPolicyText: 'Abmeldung bis 14 Tage vor Turnierbeginn kostenlos.',
        liabilityDisclaimerText: 'Versicherung ist Sache der Teilnehmenden.',
        awardsPolicyText: 'Medaillen für alle Kinder.',
      },
      tournaments: [
        {
          id: 'winti-draft-e',
          eventId: 'winti-draft-2027',
          customName: 'Junioren E Vormittag',
          sfvCategory: 'JUNIOREN_E',
          strengthLevels: ['LEVEL_1', 'LEVEL_2'],
          date: '2027-11-20',
          startTime: '08:30',
          maxTeams: 8,
          confirmedTeamsCount: 0,
          groupCount: 2,
          fieldCount: 2,
          playersOnPitch: '5v5',
          maxSquadSize: 9,
          withReferee: true,
          entryFeeChf: 110,
          playingMode: 'GROUP_AND_PLACEMENT',
          includeLowerPlacementGames: true,
          playTimeMinutes: 11,
          pauseMinutes: 2,
          tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
          showScoresPublicly: true,
          playerListRequired: true,
          schedulePublished: false,
          registrationOpen: true,
          registrationStatus: 'CLOSED',
          rules: RULE_PRESETS.SFV_INDOOR_FUTSAL,
          registrations: [],
          teams: [],
          groups: [],
          matches: [],
        },
        {
          id: 'winti-draft-f',
          eventId: 'winti-draft-2027',
          customName: 'Junioren F Hallenfestival',
          sfvCategory: 'JUNIOREN_F',
          strengthLevels: ['OPEN'],
          date: '',
          startTime: '',
          maxTeams: 8,
          confirmedTeamsCount: 0,
          groupCount: 2,
          fieldCount: 2,
          playersOnPitch: '4v4',
          maxSquadSize: 7,
          withReferee: false,
          entryFeeChf: 90,
          playingMode: 'GROUP_ONLY',
          includeLowerPlacementGames: false,
          playTimeMinutes: 10,
          pauseMinutes: 2,
          tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
          showScoresPublicly: false,
          playerListRequired: false,
          schedulePublished: false,
          registrationOpen: true,
          registrationStatus: 'CLOSED',
          rules: RULE_PRESETS.KINDERFUSSBALL,
          registrations: [],
          teams: [],
          groups: [],
          matches: [],
        },
        {
          id: 'winti-draft-g',
          eventId: 'winti-draft-2027',
          customName: 'Junioren G Play More Football',
          sfvCategory: 'JUNIOREN_G',
          strengthLevels: ['OPEN'],
          date: '',
          startTime: '',
          maxTeams: 6,
          confirmedTeamsCount: 0,
          groupCount: 2,
          fieldCount: 2,
          playersOnPitch: '4v4',
          maxSquadSize: 6,
          withReferee: false,
          entryFeeChf: 80,
          playingMode: 'GROUP_ONLY',
          includeLowerPlacementGames: false,
          playTimeMinutes: 10,
          pauseMinutes: 2,
          tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
          showScoresPublicly: false,
          playerListRequired: false,
          schedulePublished: false,
          registrationOpen: true,
          registrationStatus: 'CLOSED',
          rules: RULE_PRESETS.KINDERFUSSBALL,
          registrations: [],
          teams: [],
          groups: [],
          matches: [],
        },
      ],
    },
  ];
}

export function createSeedActivityLog(): ActivityLogEntry[] {
  return [
    // --- Frühlingsturnier Köniz 2027 ---
    {
      id: 'act-koeniz-1',
      eventId: 'koeniz-fruehling-2027',
      tournamentId: 'koeniz-d9',
      type: 'REGISTRATION_WAITLISTED',
      detail: 'FC Muri-Gümligen D9 (Marco Gerber) — D9 1. Stärkeklasse',
      emailSentTo: 'marco@fcmg.ch',
      actionLink: '/organizer/events/koeniz-fruehling-2027/tournaments/koeniz-d9',
      createdAt: '2026-12-11T16:30:00Z',
    },
    {
      id: 'act-koeniz-2',
      eventId: 'koeniz-fruehling-2027',
      tournamentId: 'koeniz-ff14',
      type: 'REGISTRATION_RECEIVED',
      detail: 'FC Belp Juniorinnen (Sandra Moser) — FF-14 Frühlings-Cup',
      emailSentTo: 'sandra.moser@fcbelp.ch',
      actionLink: '/organizer/events/koeniz-fruehling-2027/tournaments/koeniz-ff14',
      createdAt: '2026-12-10T09:15:00Z',
    },
    {
      id: 'act-koeniz-3',
      eventId: 'koeniz-fruehling-2027',
      tournamentId: 'koeniz-ff14',
      type: 'PAYMENT_RECORDED',
      detail: 'BSC Young Boys FF14 — FF-14 Frühlings-Cup (CHF 130.–)',
      emailSentTo: 'ff14-2@example.ch',
      actionLink: '/organizer/events/koeniz-fruehling-2027/tournaments/koeniz-ff14',
      createdAt: '2026-11-18T11:20:00Z',
    },
    {
      id: 'act-koeniz-4',
      eventId: 'koeniz-fruehling-2027',
      tournamentId: 'koeniz-ff14',
      type: 'CONFIRMATION_SENT',
      detail: 'FC Köniz FF14 — FF-14 Frühlings-Cup',
      emailSentTo: 'ff14-1@example.ch',
      actionLink: '/organizer/events/koeniz-fruehling-2027/tournaments/koeniz-ff14',
      createdAt: '2026-11-12T08:45:00Z',
    },
    {
      id: 'act-koeniz-5',
      eventId: 'koeniz-fruehling-2027',
      type: 'EVENT_PUBLISHED',
      detail: 'Frühlingsturnier Köniz 2027 veröffentlicht (Anmeldung ab 2026-11-01 18:00)',
      createdAt: '2026-11-01T18:00:00Z',
    },

    // --- 29. Buchsicup 2027 ---
    {
      id: 'act-buchsi-live',
      eventId: 'buchsicup-2027',
      tournamentId: 'buchsicup-e',
      type: 'SCHEDULE_PUBLISHED',
      detail: 'Junioren E Vormittag — Turnier gestartet (08:00 Uhr, Bodenackerhalle)',
      actionLink: '/organizer/events/buchsicup-2027/tournaments/buchsicup-e',
      createdAt: '2027-01-16T08:00:00Z',
    },
    {
      id: 'act-buchsi-0',
      eventId: 'buchsicup-2027',
      tournamentId: 'buchsicup-ff14',
      type: 'REGISTRATION_WAITLISTED',
      detail: 'FC Fraubrunnen FF-14 (Jasmin Hofer) — Juniorinnen FF-14 Hallencup',
      emailSentTo: 'jasmin.hofer@fcfraubrunnen.ch',
      actionLink: '/organizer/events/buchsicup-2027/tournaments/buchsicup-ff14',
      createdAt: '2026-12-16T11:45:00Z',
    },
    {
      id: 'act-buchsi-1',
      eventId: 'buchsicup-2027',
      tournamentId: 'buchsicup-c',
      type: 'SCHEDULE_PUBLISHED',
      detail: 'Junioren C 1. Stärkeklasse — Spielplan & Live-Link veröffentlicht',
      actionLink: '/organizer/events/buchsicup-2027/tournaments/buchsicup-c',
      createdAt: '2026-12-18T19:10:00Z',
    },
    {
      id: 'act-buchsi-2',
      eventId: 'buchsicup-2027',
      tournamentId: 'buchsicup-d7',
      type: 'PLAYER_LIST_UPDATED',
      detail: 'FC Zollikofen — D7 2. Stärkeklasse (7 Spieler:innen eingereicht)',
      actionLink: '/organizer/events/buchsicup-2027/tournaments/buchsicup-d7',
      createdAt: '2026-12-15T14:22:00Z',
    },
    {
      id: 'act-buchsi-3',
      eventId: 'buchsicup-2027',
      tournamentId: 'buchsicup-d7',
      type: 'SCHEDULE_PUBLISHED',
      detail: 'D7 2. Stärkeklasse — Spielplan & Live-Link veröffentlicht',
      actionLink: '/organizer/events/buchsicup-2027/tournaments/buchsicup-d7',
      createdAt: '2026-12-12T17:00:00Z',
    },
    {
      id: 'act-buchsi-4',
      eventId: 'buchsicup-2027',
      tournamentId: 'buchsicup-e',
      type: 'PAYMENT_RECORDED',
      detail: 'FC Belp (Sandra Moser) — Junioren E Vormittag (CHF 120.–)',
      emailSentTo: 'sandra.moser@fcbelp.ch',
      actionLink: '/organizer/events/buchsicup-2027/tournaments/buchsicup-e',
      createdAt: '2026-11-28T10:05:00Z',
    },
    {
      id: 'act-buchsi-5',
      eventId: 'buchsicup-2027',
      type: 'CO_ORGANIZER_INVITED',
      detail: 'turnier@fckoeniz.ch als Co-Organisator eingeladen',
      emailSentTo: 'turnier@fckoeniz.ch',
      createdAt: '2026-10-05T09:30:00Z',
    },

    // --- Eulach Hallenmasters 2027 ---
    {
      id: 'act-eulach-1',
      eventId: 'eulach-masters-2027',
      tournamentId: 'eulach-ff11',
      type: 'REGISTRATION_RECEIVED',
      detail: 'FC Bülach FF-11 (Silvia Keller) — Juniorinnen FF-11 Hallencup',
      emailSentTo: 'silvia@fcbuelach.ch',
      actionLink: '/organizer/events/eulach-masters-2027/tournaments/eulach-ff11',
      createdAt: '2026-12-14T18:05:00Z',
    },
    {
      id: 'act-eulach-2',
      eventId: 'eulach-masters-2027',
      tournamentId: 'eulach-b',
      type: 'TOURNAMENT_CANCELLED',
      detail: 'Junioren B Abendturnier abgesagt (Zu wenige Anmeldungen) — 1 Rückzahlung offen (FC Töss B)',
      emailSentTo: 'lukas.baumann@fctoss.ch',
      actionLink: '/organizer/events/eulach-masters-2027/tournaments/eulach-b',
      createdAt: '2026-12-09T16:40:00Z',
    },
    {
      id: 'act-eulach-3',
      eventId: 'eulach-masters-2027',
      tournamentId: 'eulach-e',
      type: 'SCHEDULE_PUBLISHED',
      detail: 'Eulach Junioren E Hallencup — Spielplan veröffentlicht',
      actionLink: '/organizer/events/eulach-masters-2027/tournaments/eulach-e',
      createdAt: '2026-12-06T11:00:00Z',
    },
    {
      id: 'act-eulach-4',
      eventId: 'eulach-masters-2027',
      tournamentId: 'eulach-d7',
      type: 'CONFIRMATION_SENT',
      detail: 'FC Töss D7 (Lukas Baumann) — Eulach D7 Masters (3 Gruppen)',
      emailSentTo: 'lukas.baumann@fctoss.ch',
      actionLink: '/organizer/events/eulach-masters-2027/tournaments/eulach-d7',
      createdAt: '2026-11-14T13:15:00Z',
    },

    // --- Tournoi de Printemps Léman 2027 ---
    {
      id: 'act-leman-1',
      eventId: 'leman-printemps-2027',
      tournamentId: 'leman-d9',
      type: 'REGISTRATION_WAITLISTED',
      detail: 'FC Stade-Lausanne-Ouchy D9 (Céline Rochat) — Juniors D9 Promotion',
      emailSentTo: 'celine.rochat@slo.ch',
      actionLink: '/organizer/events/leman-printemps-2027/tournaments/leman-d9',
      createdAt: '2026-12-08T15:10:00Z',
    },
    {
      id: 'act-leman-2',
      eventId: 'leman-printemps-2027',
      tournamentId: 'leman-ff14',
      type: 'CONFIRMATION_SENT',
      detail: 'FC Stade-Lausanne-Ouchy FF-14 (Céline Rochat) — Juniores FF-14 Pentecôte',
      emailSentTo: 'celine.rochat@slo.ch',
      actionLink: '/organizer/events/leman-printemps-2027/tournaments/leman-ff14',
      createdAt: '2026-11-29T10:30:00Z',
    },

    // --- Pilatus Junioren-Cup 2027 ---
    {
      id: 'act-pilatus-1',
      eventId: 'pilatus-cup-2027',
      type: 'EVENT_PUBLISHED',
      detail: 'Pilatus Junioren-Cup 2027 veröffentlicht (Anmeldung geplant ab 2027-04-01 18:00)',
      createdAt: '2026-12-02T17:30:00Z',
    },

    // --- Ostschweizer Hallencup 2027 (Cancelled) ---
    {
      id: 'act-ostch-1',
      eventId: 'ostschweiz-hallencup-2027',
      tournamentId: 'ostschweiz-e',
      type: 'REFUND_PROCESSED',
      detail: 'FC Gossau E — Rückerstattung CHF 120.– erledigt',
      actionLink: '/organizer/events/ostschweiz-hallencup-2027/tournaments/ostschweiz-e',
      createdAt: '2026-12-10T10:00:00Z',
    },
    {
      id: 'act-ostch-2',
      eventId: 'ostschweiz-hallencup-2027',
      type: 'EVENT_CANCELLED',
      detail: 'Ostschweizer Hallencup 2027 abgesagt (Hallenumbau) — 2 Teams benachrichtigt',
      emailSentTo: 'marco@fcmg.ch',
      createdAt: '2026-12-04T14:15:00Z',
    },

    // --- Nikolaus-Hallencup Solothurn 2026 (Archived/Purged) ---
    {
      id: 'act-solo-1',
      eventId: 'solothurn-nikolaus-2026',
      type: 'PLAYER_LISTS_PURGED',
      detail: 'Automatische Datenschutz-Löschung aller Spielerlisten (+7 Tage nach Anlassende)',
      createdAt: '2026-12-13T00:00:00Z',
    },
  ];
}
