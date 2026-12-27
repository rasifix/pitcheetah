import { toPublicTournamentRules } from '@pitcheetah/shared/domain/regulations';
import {
  buildTournamentRounds,
  canScorekeeperEditMatch,
  getActiveRoundIndex,
  isMatchDone,
} from '@pitcheetah/shared/domain/rounds';
import {
  calculateFinalRankings,
  calculateGroupStandings,
  canFinishMatch,
  resolveTournamentMatches,
} from '@pitcheetah/shared/domain/standings';
import type {
  GroupStandingResult,
  Team,
  Tournament,
} from '@pitcheetah/shared/domain/types';
import type {
  DeskTournamentViewDto,
  OrganizerTournamentDto,
  PublicTournamentSnapshotDto,
} from '../../api/types';
import type { ScorekeeperMatchUpdateInput } from '../scorekeeper';
import { cloneTournamentForReset } from './demoFixture';
import type { DemoState } from './demoFixture';

function toDomainTournament(tour: OrganizerTournamentDto): Tournament {
  const teams: Team[] = tour.teams.map((tm) => ({
    ...tm,
    players: [],
  }));
  return {
    ...tour,
    registrations: [],
    teams,
  };
}

export function computeDemoStandings(tour: OrganizerTournamentDto) {
  const domainTour = toDomainTournament(tour);
  const groupStandings: GroupStandingResult[] = tour.groups.map((group) =>
    calculateGroupStandings(
      group,
      domainTour.teams,
      tour.matches,
      tour.tiebreakers,
    ),
  );
  const resolved = resolveTournamentMatches(domainTour, groupStandings);
  const finalStandings = calculateFinalRankings(
    domainTour,
    groupStandings,
    resolved,
  );
  return { groupStandings, finalStandings };
}

export function computeDemoDeskView(state: DemoState): DeskTournamentViewDto {
  const { groupStandings, finalStandings } = computeDemoStandings(
    state.tournament,
  );
  return {
    eventId: state.event.id,
    eventName: state.event.name,
    tournament: state.tournament,
    groupStandings,
    finalStandings,
  };
}

export function computeDemoTvSnapshot(
  state: DemoState,
): PublicTournamentSnapshotDto {
  const { tournament, event } = state;
  const { groupStandings, finalStandings } = computeDemoStandings(tournament);
  const showScores = tournament.showScoresPublicly;

  const matches = showScores
    ? tournament.matches
    : tournament.matches.map((m) => ({
        ...m,
        regularScore: undefined,
        penaltyScore: undefined,
      }));

  return {
    generatedAt: new Date(state.updatedAt).toISOString(),
    event: {
      id: event.id,
      name: event.name,
      clubName: event.clubName,
      regionalAssociation: event.regionalAssociation,
      venue: event.venue,
    },
    tournament: {
      id: tournament.id,
      eventId: tournament.eventId,
      customName: tournament.customName,
      sfvCategory: tournament.sfvCategory,
      strengthLevels: tournament.strengthLevels,
      date: tournament.date,
      startTime: tournament.startTime,
      maxTeams: tournament.maxTeams,
      confirmedTeamsCount: tournament.confirmedTeamsCount,
      fieldCount: tournament.fieldCount,
      playersOnPitch: tournament.playersOnPitch,
      maxSquadSize: tournament.maxSquadSize,
      withReferee: tournament.withReferee,
      entryFeeChf: tournament.entryFeeChf,
      playTimeMinutes: tournament.playTimeMinutes,
      pauseMinutes: tournament.pauseMinutes,
      showScoresPublicly: tournament.showScoresPublicly,
      schedulePublished: true,
      registrationOpen: false,
      registrationStatus: tournament.registrationStatus,
    },
    rules: toPublicTournamentRules(tournament.rules),
    teams: tournament.teams,
    groups: tournament.groups,
    matches,
    groupStandings: showScores ? groupStandings : undefined,
    finalStandings: showScores ? finalStandings : undefined,
  };
}

function deriveDemoRegistrationStatus(
  tour: OrganizerTournamentDto,
): OrganizerTournamentDto['registrationStatus'] {
  if (
    tour.matches.length > 0 &&
    tour.matches.every((m) => isMatchDone(m))
  ) {
    return 'FINISHED';
  }
  return 'LIVE';
}

export interface DemoTransitionResult {
  state: DemoState;
  error?: string;
}

export function startDemoRound(
  state: DemoState,
  roundIndex: number,
): DemoTransitionResult {
  const tour = state.tournament;
  const rounds = buildTournamentRounds(tour.matches);
  const activeIdx = getActiveRoundIndex(tour);

  if (roundIndex !== activeIdx || roundIndex < 0 || roundIndex >= rounds.length) {
    return {
      state,
      error: 'Nur die aktuell aktive Runde kann gestartet werden.',
    };
  }

  const currentRound = rounds[activeIdx];
  const hasKnockoutOrPlacement = currentRound.matches.some(
    (m) => m.stage !== 'GROUP',
  );
  if (hasKnockoutOrPlacement) {
    const { groupStandings } = computeDemoStandings(tour);
    if (groupStandings.some((gs) => gs.hasUnresolvedTie)) {
      return {
        state,
        error:
          'Unentschiedene Gruppenrangliste: Bitte zuerst ein Gruppenspiel-Resultat anpassen oder Demo zurücksetzen.',
      };
    }
  }

  const idsInRound = new Set(currentRound.matches.map((m) => m.id));
  const nextMatches = tour.matches.map((m) =>
    idsInRound.has(m.id) && m.status === 'SCHEDULED'
      ? {
          ...m,
          status: 'LIVE' as const,
          regularScore: m.regularScore ?? { home: 0, away: 0 },
        }
      : m,
  );

  const nextTournament: OrganizerTournamentDto = {
    ...tour,
    matches: nextMatches,
    activeRoundIndex: activeIdx,
  };
  nextTournament.registrationStatus =
    deriveDemoRegistrationStatus(nextTournament);

  return {
    state: {
      ...state,
      tournament: nextTournament,
    },
  };
}

export function completeDemoRound(
  state: DemoState,
  roundIndex: number,
): DemoTransitionResult {
  const tour = state.tournament;
  const rounds = buildTournamentRounds(tour.matches);
  const activeIdx = getActiveRoundIndex(tour);

  if (roundIndex !== activeIdx || roundIndex < 0 || roundIndex >= rounds.length) {
    return {
      state,
      error: 'Nur die aktuell aktive Runde kann abgeschlossen werden.',
    };
  }

  const currentRound = rounds[activeIdx];
  if (!currentRound.matches.every((m) => isMatchDone(m))) {
    return {
      state,
      error: 'Zuerst müssen alle Spiele dieser Runde beendet werden.',
    };
  }

  const nextActiveIdx = Math.min(activeIdx + 1, rounds.length - 1);
  const nextTournament: OrganizerTournamentDto = {
    ...tour,
    activeRoundIndex: nextActiveIdx,
  };
  nextTournament.registrationStatus =
    deriveDemoRegistrationStatus(nextTournament);

  return {
    state: {
      ...state,
      tournament: nextTournament,
    },
  };
}

export function updateDemoMatch(
  state: DemoState,
  input: ScorekeeperMatchUpdateInput,
): DemoTransitionResult {
  const tour = state.tournament;
  const match = tour.matches.find((m) => m.id === input.matchId);
  if (!match) {
    return { state, error: 'Spiel nicht gefunden.' };
  }

  if (!canScorekeeperEditMatch(tour, match.id)) {
    return {
      state,
      error:
        'Vergangene oder noch nicht gestartete Runden sind im Resultatdienst gesperrt.',
    };
  }

  const { body } = input;
  const nextRegular =
    body.regularScore !== undefined
      ? body.regularScore
      : body.status === 'LIVE' && !match.regularScore
        ? { home: 0, away: 0 }
        : match.regularScore;

  const nextPenalty =
    body.penaltyScore === null
      ? undefined
      : body.penaltyScore !== undefined
        ? body.penaltyScore
        : nextRegular && nextRegular.home !== nextRegular.away
          ? undefined
          : match.penaltyScore;

  const nextStatus = body.status ?? match.status;
  const candidate = {
    ...match,
    status: nextStatus,
    regularScore: nextRegular,
    penaltyScore: nextPenalty,
  };

  if (nextStatus === 'FINISHED' && !canFinishMatch(candidate)) {
    return {
      state,
      error:
        'Unentschieden in Final-/Platzierungsspiel: Bitte eindeutiges Penalty-Resultat erfassen.',
    };
  }

  const nextMatches = tour.matches.map((m) =>
    m.id === match.id ? candidate : m,
  );
  const nextTournament: OrganizerTournamentDto = {
    ...tour,
    matches: nextMatches,
  };
  nextTournament.registrationStatus =
    deriveDemoRegistrationStatus(nextTournament);

  return {
    state: {
      ...state,
      tournament: nextTournament,
    },
  };
}

export function resetDemoState(state: DemoState): DemoState {
  const { tournament, rosters } = cloneTournamentForReset(state);
  return {
    ...state,
    tournament,
    rosters,
  };
}

export function toggleDemoShowScores(state: DemoState): DemoState {
  return {
    ...state,
    tournament: {
      ...state.tournament,
      showScoresPublicly: !state.tournament.showScoresPublicly,
    },
  };
}
