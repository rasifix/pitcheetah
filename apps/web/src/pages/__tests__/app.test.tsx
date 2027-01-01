import { StrictMode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
} from '@pitcheetah/shared/domain/regulations';
import { AUTH_SYNC_STORAGE_KEY, queryKeys } from '../../api/queries';
import { EmailLinkBoundary } from '../../features/auth';
import { App, AppRoutes } from '../../App';
import { I18nProvider } from '../../i18n/I18nContext';
import type {
  ApiRegistrationDto,
  AuthUserDto,
  DeskRostersDto,
  DeskTournamentViewDto,
  InvitationPreviewDto,
  OrganizerEventDetailDto,
  OrganizerEventSummaryDto,
  PaymentReceiptDto,
  PublicDirectorySnapshotDto,
  PublicEventSnapshotDto,
  PublicTournamentSnapshotDto,
  TrainerRegistrationEntryDto,
  TrainerTeam,
} from '../../api/types';

// =============================================================================
// IN-MEMORY OPENAPI 3.1 MOCK BACKEND FOR REACT + TANSTACK QUERY UI TESTS
// =============================================================================

interface MockBackendState {
  intercept?: (method: string, url: string) => Promise<Response> | undefined;
  registrationFailure?: string;
  currentUser: AuthUserDto | null;
  deskAuthed: boolean;
  directory: PublicDirectorySnapshotDto;
  publicEvents: Record<string, PublicEventSnapshotDto>;
  publicTournaments: Record<string, PublicTournamentSnapshotDto>;
  organizerEvents: Record<string, OrganizerEventDetailDto>;
  registrationsByTournament: Record<string, ApiRegistrationDto[]>;
  trainerTeams: TrainerTeam[];
  trainerRegistrations: TrainerRegistrationEntryDto[];
  receipts: Record<string, PaymentReceiptDto>;
  deskTournament: DeskTournamentViewDto;
  deskRosters: DeskRostersDto;
  invitationPreviews: Record<string, InvitationPreviewDto>;
  requests: Array<{ method: string; url: string; body?: unknown }>;
}

function createInitialState(): MockBackendState {
  const defaultRegs = {
    entries: [
      {
        id: 'evt_shin_guards',
        title: 'Schienbeinschoner',
        explanation: 'Das Tragen von Schienbeinschonern ist obligatorisch.',
        enabled: true,
        templateKey: 'shin_guards',
      },
      {
        id: 'evt_liability',
        title: 'Haftung & Versicherung',
        explanation: 'Versicherung ist Sache der Teilnehmenden.',
        enabled: true,
        templateKey: 'liability_insurance',
      },
      {
        id: 'evt_awards',
        title: 'Auszeichnungen',
        explanation: 'Alle Kinder erhalten eine Medaille.',
        enabled: true,
        templateKey: 'awards',
      },
    ],
  };

  const defaultPublicRegs = {
    entries: defaultRegs.entries.map(({ id, title, explanation }) => ({
      id,
      title,
      explanation,
    })),
  };

  const defaultPublicFutsalRules = {
    forfeitScore: { winner: 1, loser: 0 },
    entries: [
      {
        id: 'tpl_goal_scoring_zone',
        title: 'Torschuss-Zone',
        summary: 'Nur aus gegnerischer Platzhälfte',
        explanation:
          'Ein Tor ist nur gültig, wenn der Torschuss in der gegnerischen Platzhälfte abgegeben oder der Ball dort von einem Spieler berührt wird. Eigentore können vom ganzen Spielfeld aus erzielt werden.',
      },
    ],
  };

  const defaultPublicKidsRules = {
    forfeitScore: { winner: 3, loser: 0 },
    entries: [
      {
        id: 'tpl_goal_scoring_zone',
        title: 'Torschuss-Zone',
        summary: 'Vom ganzen Spielfeld erlaubt',
        explanation: 'Tore können direkt aus beiden Spielhälften erzielt werden.',
      },
    ],
  };

  const liveTournamentSummary = {
    id: 'tour-live',
    eventId: 'ev-1',
    customName: 'Junioren E Vormittag',
    sfvCategory: 'JUNIOREN_E' as const,
    strengthLevels: ['LEVEL_1' as const],
    date: '2027-01-16',
    startTime: '08:30',
    maxTeams: 6,
    confirmedTeamsCount: 4,
    fieldCount: 2,
    playersOnPitch: '5v5' as const,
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

  const openTournamentSummary = {
    id: 'tour-open',
    eventId: 'ev-1',
    customName: 'Juniorinnen FF-14 Hallencup',
    sfvCategory: 'JUNIORINNEN_FF14' as const,
    strengthLevels: ['LEVEL_1' as const],
    date: '2027-05-08',
    startTime: '13:30',
    maxTeams: 8,
    confirmedTeamsCount: 3,
    fieldCount: 2,
    playersOnPitch: '5v5' as const,
    maxSquadSize: 10,
    withReferee: true,
    entryFeeChf: 110,
    playTimeMinutes: 12,
    pauseMinutes: 2,
    showScoresPublicly: true,
    schedulePublished: false,
    registrationOpen: true,
    registrationStatus: 'OPEN' as const,
  };

  const finishedTournamentSummary = {
    id: 'tour-finished',
    eventId: 'ev-1',
    customName: 'Junioren F Plausch',
    sfvCategory: 'JUNIOREN_F' as const,
    strengthLevels: ['LEVEL_2' as const],
    date: '2026-11-22',
    startTime: '09:00',
    maxTeams: 6,
    confirmedTeamsCount: 6,
    fieldCount: 2,
    playersOnPitch: '4v4' as const,
    maxSquadSize: 7,
    withReferee: false,
    entryFeeChf: 90,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    showScoresPublicly: false,
    schedulePublished: true,
    registrationOpen: false,
    registrationStatus: 'FINISHED' as const,
  };

  const teams = [
    { id: 'reg-1', name: 'FC Belp a', clubName: 'FC Belp', groupId: 'grp-a' },
    { id: 'reg-2', name: 'SC Buchsi', clubName: 'SC Buchsi', groupId: 'grp-a' },
  ];

  const groups = [{ id: 'grp-a', name: 'A', teamIds: ['reg-1', 'reg-2'] }];

  const matches = [
    {
      id: 'm-1',
      tournamentId: 'tour-live',
      stage: 'GROUP' as const,
      groupId: 'grp-a',
      fieldNumber: 1,
      kickoffTime: '08:30',
      homeSlot: { type: 'TEAM' as const, teamId: 'reg-1' },
      awaySlot: { type: 'TEAM' as const, teamId: 'reg-2' },
      status: 'LIVE' as const,
      regularScore: { home: 2, away: 1 },
    },
    {
      id: 'm-2',
      tournamentId: 'tour-live',
      stage: 'GROUP' as const,
      groupId: 'grp-a',
      fieldNumber: 1,
      kickoffTime: '08:45',
      homeSlot: { type: 'TEAM' as const, teamId: 'reg-2' },
      awaySlot: { type: 'TEAM' as const, teamId: 'reg-1' },
      status: 'SCHEDULED' as const,
    },
  ];

  const reg1: ApiRegistrationDto = {
    id: 'reg-1',
    eventId: 'ev-1',
    tournamentId: 'tour-open',
    teamName: 'FC Belp a',
    clubName: 'FC Belp',
    trainerName: 'Sandra Moser',
    trainerEmail: 'trainer@fcbelp.ch',
    trainerEmailVerified: true,
    trainerPhone: '+41 79 111 22 33',
    status: 'PAID',
    createdAt: '2026-12-01T10:00:00Z',
    players: [
      {
        id: 'p-1',
        firstName: 'Lina',
        lastName: 'Moser',
        dateOfBirth: '2014-05-12',
        jerseyNumber: 7,
      },
    ],
  };

  const orgEvent: OrganizerEventDetailDto = {
    id: 'ev-1',
    name: '30. Buchsi-Cup 2027',
    clubName: 'SC Münchenbuchsee',
    regionalAssociation: 'FVBJ',
    venue: 'Sporthalle Bodenacker',
    description: 'Traditionelles Jugendhallenturnier mit Festwirtschaft.',
    contactEmail: 'ok@buchsicup.ch',
    contactEmailVerified: false,
    startDate: '2027-01-16',
    endDate: '2027-05-08',
    tournamentDays: ['2027-01-16', '2027-05-08'],
    dayStartTime: '08:00',
    dayEndTime: '18:00',
    defaultEntryFeeChf: 120,
    published: false,
    organizers: [
      { userId: 'u-org', name: 'Marc Keller', email: 'ok@scbuchsi.ch' },
    ],
    pendingOrganizerInvitations: [
      {
        id: 'inv-1',
        eventId: 'ev-1',
        email: 'co-ok@scbuchsi.ch',
        status: 'PENDING',
        createdAt: '2026-12-10T10:00:00Z',
        expiresAt: '2026-12-17T10:00:00Z',
      },
    ],
    sharedDesk: { eventCode: 'BUCHSI27' },
    regulations: defaultRegs,
    tournaments: [
      {
        ...liveTournamentSummary,
        groupCount: 1,
        playingMode: 'GROUP_ONLY',
        includeLowerPlacementGames: false,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
        playerListRequired: true,
        activeRoundIndex: 0,
        rules: createDefaultTournamentRules(
          BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL,
        ),
        teams,
        groups,
        matches,
      },
      {
        ...openTournamentSummary,
        groupCount: 2,
        playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
        includeLowerPlacementGames: true,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
        playerListRequired: true,
        rules: createDefaultTournamentRules(
          BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL,
        ),
        teams: [],
        groups: [],
        matches: [],
      },
    ],
  };

  return {
    currentUser: null,
    deskAuthed: false,
    requests: [],
    directory: {
      generatedAt: '2027-01-16T09:00:00Z',
      items: [
        {
          id: 'ev-1',
          name: '30. Buchsi-Cup 2027',
          clubName: 'SC Münchenbuchsee',
          regionalAssociation: 'FVBJ',
          venue: 'Sporthalle Bodenacker',
          startDate: '2027-01-16',
          endDate: '2027-05-08',
          tournamentDays: ['2027-01-16', '2027-05-08'],
          registrationOpensAt: '2026-10-01T08:00:00Z',
          registrationClosesAt: '2027-05-08T00:00:00Z',
          tournaments: [
            liveTournamentSummary,
            openTournamentSummary,
            finishedTournamentSummary,
          ],
        },
      ],
    },
    publicEvents: {
      'ev-1': {
        generatedAt: '2027-01-16T09:00:00Z',
        id: 'ev-1',
        name: '30. Buchsi-Cup 2027',
        clubName: 'SC Münchenbuchsee',
        regionalAssociation: 'FVBJ',
        venue: 'Sporthalle Bodenacker',
        description: 'Traditionelles Jugendhallenturnier mit Festwirtschaft.',
        contactEmail: 'ok@buchsicup.ch',
        startDate: '2027-01-16',
        endDate: '2027-05-08',
        tournamentDays: ['2027-01-16', '2027-05-08'],
        registrationOpensAt: '2026-10-01T08:00:00Z',
        registrationClosesAt: '2027-05-08T00:00:00Z',
        regulations: defaultPublicRegs,
        tournaments: [
          {
            ...liveTournamentSummary,
            rules: defaultPublicFutsalRules,
          },
          {
            ...openTournamentSummary,
            rules: defaultPublicFutsalRules,
          },
          {
            ...finishedTournamentSummary,
            rules: defaultPublicKidsRules,
          },
        ],
      },
    },
    publicTournaments: {
      'tour-live': {
        generatedAt: '2027-01-16T09:00:00Z',
        event: {
          id: 'ev-1',
          name: '30. Buchsi-Cup 2027',
          clubName: 'SC Münchenbuchsee',
          regionalAssociation: 'FVBJ',
          venue: 'Sporthalle Bodenacker',
        },
        tournament: liveTournamentSummary,
        rules: defaultPublicFutsalRules,
        teams,
        groups,
        matches,
        groupStandings: [
          {
            groupId: 'grp-a',
            groupName: 'A',
            allMatchesFinished: false,
            hasUnresolvedTie: false,
            rows: [
              {
                rank: 1,
                teamId: 'reg-1',
                teamName: 'FC Belp a',
                clubName: 'FC Belp',
                played: 1,
                won: 1,
                drawn: 0,
                lost: 0,
                goalsFor: 2,
                goalsAgainst: 1,
                goalDifference: 1,
                points: 3,
                isTiedUnresolved: false,
              },
              {
                rank: 2,
                teamId: 'reg-2',
                teamName: 'SC Buchsi',
                clubName: 'SC Buchsi',
                played: 1,
                won: 0,
                drawn: 0,
                lost: 1,
                goalsFor: 1,
                goalsAgainst: 2,
                goalDifference: -1,
                points: 0,
                isTiedUnresolved: false,
              },
            ],
          },
        ],
        finalStandings: [],
      },
      'tour-finished': {
        generatedAt: '2027-01-16T09:00:00Z',
        event: {
          id: 'ev-1',
          name: '30. Buchsi-Cup 2027',
          clubName: 'SC Münchenbuchsee',
          regionalAssociation: 'FVBJ',
          venue: 'Sporthalle Bodenacker',
        },
        tournament: finishedTournamentSummary,
        rules: defaultPublicKidsRules,
        teams,
        groups,
        matches: [
          {
            id: 'm-f1',
            tournamentId: 'tour-finished',
            stage: 'GROUP',
            groupId: 'grp-a',
            fieldNumber: 1,
            kickoffTime: '09:00',
            homeSlot: { type: 'TEAM', teamId: 'reg-1' },
            awaySlot: { type: 'TEAM', teamId: 'reg-2' },
            status: 'FINISHED',
          },
        ],
      },
    },
    organizerEvents: { 'ev-1': orgEvent },
    registrationsByTournament: {
      'tour-live': [reg1],
      'tour-open': [reg1],
    },
    trainerTeams: [
      {
        id: 'tt-1',
        clubName: 'FC Belp',
        teamSuffix: 'a',
        sfvCategory: 'JUNIORINNEN_FF14',
        players: [
          {
            id: 'sp-1',
            firstName: 'Lina',
            lastName: 'Moser',
            dateOfBirth: '2014-05-12',
            jerseyNumber: 7,
          },
        ],
      },
    ],
    trainerRegistrations: [
      {
        role: 'COACH',
        event: {
          id: 'ev-1',
          name: '30. Buchsi-Cup 2027',
          clubName: 'SC Münchenbuchsee',
          venue: 'Sporthalle Bodenacker',
          startDate: '2027-01-16',
          endDate: '2027-05-08',
        },
        tournament: {
          id: 'tour-finished',
          customName: 'Junioren F Plausch',
          sfvCategory: 'JUNIOREN_F',
          date: '2026-11-22',
          startTime: '09:00',
          maxSquadSize: 7,
          entryFeeChf: 90,
          playerListRequired: true,
          registrationStatus: 'FINISHED',
          schedulePublished: true,
          showScoresPublicly: false,
        },
        registration: reg1,
      },
    ],
    receipts: {
      'reg-1': {
        receiptNumber: 'PT-2026-0001',
        issuedAt: '2026-11-23T10:00:00Z',
        organizingClub: 'SC Münchenbuchsee',
        organizerEmail: 'ok@buchsicup.ch',
        eventName: '30. Buchsi-Cup 2027',
        venue: 'Sporthalle Bodenacker',
        tournamentName: 'Junioren F Plausch',
        sfvCategory: 'JUNIOREN_F',
        tournamentDate: '2026-11-22',
        teamName: 'FC Belp a',
        clubName: 'FC Belp',
        trainerName: 'Sandra Moser',
        entryFeeChf: 90,
      },
    },
    deskTournament: {
      eventId: 'ev-1',
      eventName: '30. Buchsi-Cup 2027',
      tournament: orgEvent.tournaments[0],
      groupStandings: [],
      finalStandings: [],
    },
    deskRosters: {
      playerListRequired: true,
      items: [
        {
          teamId: 'reg-1',
          teamName: 'FC Belp a',
          players: [
            {
              id: 'p-1',
              firstName: 'Lina',
              lastName: 'Moser',
              jerseyNumber: 7,
            },
          ],
        },
      ],
    },
    invitationPreviews: {
      'tok-new-user': {
        email: 'co-ok@scbuchsi.ch',
        eventName: '30. Buchsi-Cup 2027',
        clubName: 'SC Münchenbuchsee',
        accountExists: false,
        expiresAt: '2027-01-30T12:00:00Z',
      },
    },
  };
}

function jsonResponse(data: unknown, status = 200): Response {
  if (status === 204) {
    return new Response(null, { status: 204 });
  }
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function installFetchMock(state: MockBackendState) {
  const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
    async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = (init?.method ?? 'GET').toUpperCase();
      const body =
        typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
      state.requests.push({ method, url, body });
      const intercepted = state.intercept?.(method, url);
      if (intercepted) return intercepted;

      // Public static snapshots
      if (url === '/snapshots/directory.json') {
        return jsonResponse(state.directory);
      }
      const evSnapMatch = url.match(/^\/snapshots\/events\/([^/]+)\.json$/);
      if (evSnapMatch) {
        const found = state.publicEvents[evSnapMatch[1]];
        return found
          ? jsonResponse(found)
          : jsonResponse({ error: { code: 'NOT_FOUND', message: 'Not found' } }, 404);
      }
      const tourSnapMatch = url.match(
        /^\/snapshots\/tournaments\/([^/]+)\.json$/,
      );
      if (tourSnapMatch) {
        const found = state.publicTournaments[tourSnapMatch[1]];
        return found
          ? jsonResponse(found)
          : jsonResponse({ error: { code: 'NOT_FOUND', message: 'Not found' } }, 404);
      }

      // Identity & Auth
      if (url === '/api/users/me' && method === 'GET') {
        if (!state.currentUser) {
          return jsonResponse(
            { error: { code: 'UNAUTHORIZED', message: 'Nicht angemeldet.' } },
            401,
          );
        }
        return jsonResponse(state.currentUser);
      }
      if (url === '/api/users' && method === 'POST') {
        const viaInvite = Boolean(body?.invitationToken);
        const firstName = String(body.firstName ?? '').trim();
        const lastName = String(body.lastName ?? '').trim();
        state.currentUser = {
          id: 'u-new',
          firstName,
          lastName,
          name: `${firstName} ${lastName}`.trim(),
          email: body.email,
          emailVerified: viaInvite,
          platformAdmin: false,
          canCreateEvents: true,
          phone: body.phone,
          defaultClubName: body.defaultClubName,
        };
        return jsonResponse(
          {
            user: state.currentUser,
            ...(viaInvite ? { acceptedEventId: 'ev-1' } : {}),
          },
          201,
        );
      }
      if (url === '/api/sessions' && method === 'POST') {
        state.currentUser = {
          id: 'u-org',
          firstName: 'Marc',
          lastName: 'Keller',
          name: 'Marc Keller',
          email: body.email,
          emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
        };
        return jsonResponse(state.currentUser, 201);
      }
      if (url === '/api/sessions/current' && method === 'DELETE') {
        state.currentUser = null;
        return jsonResponse(null, 204);
      }
      if (url === '/api/email-verification-requests' && method === 'POST') {
        return jsonResponse({ accepted: true }, 202);
      }
      if (url === '/api/email-verifications' && method === 'POST') {
        if (body?.token === 'valid-verify-token') {
          if (state.currentUser) {
            state.currentUser = { ...state.currentUser, emailVerified: true };
          }
          return jsonResponse({
            verified: true,
            purpose: 'ACCOUNT',
            email: 'new-user@verein.ch',
          });
        }
        return jsonResponse(
          { error: { code: 'INVALID_TOKEN', message: 'Token ungültig.' } },
          400,
        );
      }
      if (url === '/api/password-resets' && method === 'POST') {
        return jsonResponse({ updated: true });
      }
      if (url === '/api/organizer-invitation-previews' && method === 'POST') {
        const preview = state.invitationPreviews[body?.token];
        if (!preview) {
          return jsonResponse(
            { error: { code: 'INVALID_TOKEN', message: 'Einladung ungültig.' } },
            404,
          );
        }
        return jsonResponse(preview);
      }

      const organizerRegistrationsMatch = url.match(
        /^\/api\/organizer\/tournaments\/([^/]+)\/registrations$/,
      );
      if (organizerRegistrationsMatch && method === 'GET') {
        return jsonResponse({
          items: state.registrationsByTournament[organizerRegistrationsMatch[1]] ?? [],
        });
      }

      if (url === '/api/organizer/events/ev-1/registrations' && method === 'PATCH') {
        const updated: ApiRegistrationDto[] = [];
        const rejected: Array<{ registrationId: string; code: 'NOT_FOUND'; message: string }> = [];
        for (const id of body.registrationIds as string[]) {
          const registration = Object.values(state.registrationsByTournament)
            .flat()
            .find((item) => item.id === id && item.eventId === 'ev-1');
          if (!registration) {
            rejected.push({ registrationId: id, code: 'NOT_FOUND', message: 'Nicht gefunden.' });
          } else {
            registration.status = 'CONFIRMED';
            updated.push(registration);
          }
        }
        return jsonResponse({ updated, rejected });
      }

      if (url === '/api/organizer/tournaments/tour-live/registrations' && method === 'POST') {
        const items = state.registrationsByTournament['tour-live'];
        const added: ApiRegistrationDto = {
          ...items[0], ...body, id: 'manual', tournamentId: 'tour-live',
          teamName: body.clubName, players: [],
        };
        items.push(added);
        return jsonResponse(added, 201);
      }

      if (url.startsWith('/api/organizer/events/ev-1/activities?') && method === 'GET') {
        return jsonResponse({ items: [] });
      }

      if (url === '/api/events/ev-1/registrations' && method === 'POST') {
        if (state.registrationFailure) {
          return jsonResponse({
            error: { code: 'CONFLICT', message: state.registrationFailure },
          }, 409);
        }
        const base = state.trainerRegistrations[0].registration;
        return jsonResponse({
          items: body.teams.map((team: { clubName: string; teamSuffix?: string; tournamentId: string }, index: number) => ({
            ...base, ...team, id: 'submitted-' + index,
            teamName: [team.clubName, team.teamSuffix].filter(Boolean).join(' '),
            players: [],
          })),
        }, 201);
      }

      // Trainer endpoints
      if (url === '/api/trainer/teams' && method === 'GET') {
        return jsonResponse({ items: state.trainerTeams });
      }
      if (url === '/api/trainer/registrations' && method === 'GET') {
        return jsonResponse({ items: state.trainerRegistrations });
      }
      if (url === '/api/trainer/registrations/reg-1/players' && method === 'PUT') {
        const registration = state.trainerRegistrations[0].registration;
        if (body.items[0]?.jerseyNumber === 99) {
          return jsonResponse({ error: { code: 'INVALID', message: 'Nummer belegt' } }, 409);
        }
        registration.players = body.items;
        return jsonResponse(registration);
      }
      const regGetMatch = url.match(/^\/api\/trainer\/registrations\/([^/]+)$/);
      if (regGetMatch && method === 'GET') {
        const found = state.trainerRegistrations.find(
          (r) => r.registration.id === regGetMatch[1],
        );
        return found
          ? jsonResponse(found)
          : jsonResponse({ error: { code: 'NOT_FOUND', message: 'Nicht gefunden.' } }, 404);
      }
      const receiptMatch = url.match(
        /^\/api\/trainer\/registrations\/([^/]+)\/receipt$/,
      );
      if (receiptMatch && method === 'GET') {
        const receipt = state.receipts[receiptMatch[1]];
        return receipt
          ? jsonResponse(receipt)
          : jsonResponse({ error: { code: 'NOT_FOUND', message: 'Nicht verfügbar.' } }, 404);
      }

      // Organizer endpoints
      if (url.startsWith('/api/organizer/rule-templates') && method === 'GET') {
        return jsonResponse({
          defaultEventTemplate: {
            id: 'event-default',
            version: '2026-27.1',
            name: 'Standard Allgemeine Turnierweisungen',
            entries: [],
          },
          tournamentTemplates: [
            {
              id: 'sfv-indoor-futsal',
              version: '2026-27.1',
              name: 'Futsal (Indoor)',
              defaultForfeitScore: { winner: 1, loser: 0 },
              rules: [
                {
                  key: 'goal_scoring_zone',
                  title: 'Torschuss-Zone',
                  defaultOptionId: 'opponent_half_only',
                  summary: 'Nur aus gegnerischer Platzhälfte',
                  explanation:
                    'Ein Tor ist nur gültig, wenn der Torschuss in der gegnerischen Platzhälfte abgegeben oder der Ball dort von einem Spieler berührt wird. Eigentore können vom ganzen Spielfeld aus erzielt werden.',
                  options: [
                    {
                      id: 'opponent_half_only',
                      summary: 'Nur aus gegnerischer Platzhälfte',
                      explanation:
                        'Ein Tor ist nur gültig, wenn der Torschuss in der gegnerischen Platzhälfte abgegeben oder der Ball dort von einem Spieler berührt wird. Eigentore können vom ganzen Spielfeld aus erzielt werden.',
                    },
                    {
                      id: 'anywhere',
                      summary: 'Vom ganzen Spielfeld erlaubt',
                      explanation:
                        'Tore können direkt aus beiden Spielhälften erzielt werden.',
                    },
                  ],
                },
              ],
            },
            {
              id: 'indoor-hall',
              version: '2026-27.2',
              name: 'Hallenfussball (Indoor)',
              defaultForfeitScore: { winner: 1, loser: 0 },
              rules: [],
            },
            {
              id: 'sfv-outdoor',
              version: '2026-27.2',
              name: 'SFV Outdoor',
              defaultForfeitScore: { winner: 1, loser: 0 },
              rules: [],
            },
          ],
        });
      }
      if (url === '/api/organizer/events' && method === 'POST') {
        if (!state.currentUser?.emailVerified) {
          return jsonResponse(
            {
              error: {
                code: 'EMAIL_NOT_VERIFIED',
                message: 'E-Mail nicht bestätigt.',
              },
            },
            403,
          );
        }
        const created: OrganizerEventDetailDto = {
          ...state.organizerEvents['ev-1'],
          id: 'ev-new',
          name: body.name,
          clubName: body.clubName,
          regionalAssociation: body.regionalAssociation,
          venue: body.venue,
          contactEmail: body.contactEmail,
          contactEmailVerified: true,
          tournaments: [],
        };
        state.organizerEvents['ev-new'] = created;
        return jsonResponse(created, 201);
      }
      if (url === '/api/organizer/events' && method === 'GET') {
        const items: OrganizerEventSummaryDto[] = Object.values(
          state.organizerEvents,
        ).map((ev) => ({
          id: ev.id,
          name: ev.name,
          clubName: ev.clubName,
          regionalAssociation: ev.regionalAssociation,
          venue: ev.venue,
          startDate: ev.startDate,
          endDate: ev.endDate,
          tournamentDays: ev.tournamentDays,
          published: ev.published,
          registrationOpensAt: ev.registrationOpensAt,
          registrationClosesAt: ev.registrationClosesAt,
          tournamentsCount: ev.tournaments.length,
        }));
        return jsonResponse({ items });
      }
      const orgEventMatch = url.match(/^\/api\/organizer\/events\/([^/]+)$/);
      if (orgEventMatch && method === 'GET') {
        const ev = state.organizerEvents[orgEventMatch[1]];
        return ev
          ? jsonResponse(ev)
          : jsonResponse({ error: { code: 'NOT_FOUND', message: 'Nicht gefunden.' } }, 404);
      }
      const createTourMatch = url.match(
        /^\/api\/organizer\/events\/([^/]+)\/tournaments$/,
      );
      if (createTourMatch && method === 'POST') {
        const ev = state.organizerEvents[createTourMatch[1]];
        if (!ev) {
          return jsonResponse({ error: { code: 'NOT_FOUND', message: 'Nicht gefunden.' } }, 404);
        }
        const created = {
          ...body,
          id: `tour-new-${ev.tournaments.length + 1}`,
          eventId: ev.id,
          confirmedTeamsCount: 0,
          schedulePublished: false,
          registrationOpen: true,
          registrationStatus: 'OPEN' as const,
          teams: [],
          groups: [],
          matches: [],
        };
        ev.tournaments = [...ev.tournaments, created];
        return jsonResponse(created, 201);
      }
      const rotateDeskMatch = url.match(
        /^\/api\/organizer\/events\/([^/]+)\/desk-credentials$/,
      );
      if (rotateDeskMatch && method === 'PUT') {
        return jsonResponse({ eventCode: 'BUCHSI27', password: 'NEW-DESK-99' });
      }

      // Desk endpoints
      if (url === '/api/desk-sessions' && method === 'POST') {
        state.deskAuthed = true;
        return jsonResponse(
          { eventId: 'ev-1', eventName: '30. Buchsi-Cup 2027' },
          201,
        );
      }
      if (url === '/api/desk/event' && method === 'GET') {
        if (!state.deskAuthed) {
          return jsonResponse(
            { error: { code: 'UNAUTHORIZED', message: 'Kein Desk-Login.' } },
            401,
          );
        }
        return jsonResponse(state.publicEvents['ev-1']);
      }
      const deskTourMatch = url.match(/^\/api\/desk\/tournaments\/([^/]+)$/);
      if (deskTourMatch && method === 'GET') {
        return jsonResponse(state.deskTournament);
      }
      const deskMatchPatch = url.match(
        /^\/api\/desk\/tournaments\/([^/]+)\/matches\/([^/]+)$/,
      );
      if (deskMatchPatch && method === 'PATCH') {
        state.deskTournament = {
          ...state.deskTournament,
          tournament: {
            ...state.deskTournament.tournament,
            matches: state.deskTournament.tournament.matches.map((m) =>
              m.id === deskMatchPatch[2]
                ? {
                    ...m,
                    ...(body?.status ? { status: body.status } : {}),
                    ...(body?.regularScore
                      ? { regularScore: body.regularScore }
                      : {}),
                  }
                : m,
            ),
          },
        };
        return jsonResponse(state.deskTournament);
      }
      const deskRostersMatch = url.match(
        /^\/api\/desk\/tournaments\/([^/]+)\/rosters$/,
      );
      if (deskRostersMatch && method === 'GET') {
        return jsonResponse(state.deskRosters);
      }

      return jsonResponse(
        { error: { code: 'UNHANDLED', message: `Unhandled ${method} ${url}` } },
        404,
      );
    },
  );
  return fetchSpy;
}

function renderApp(
  initialEntry: string,
  queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: 0 },
      mutations: { retry: false },
    },
  }),
) {
  return render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <I18nProvider>
          <MemoryRouter initialEntries={[initialEntry]}>
            <EmailLinkBoundary><AppRoutes /></EmailLinkBoundary>
          </MemoryRouter>
        </I18nProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}

// =============================================================================
// TESTS
// =============================================================================

describe('Pitcheetah MVP Frontend (TanStack Query + REST API + Snapshots)', () => {
  let state: MockBackendState;

  beforeEach(() => {
    state = createInitialState();
    installFetchMock(state);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  async function rejectDelayedAction(button: HTMLElement, method: string, url: string, expected = 'Temporärer Serverfehler') {
    const message = 'Temporärer Serverfehler';
    let respond!: (response: Response) => void;
    const pending = new Promise<Response>(resolve => { respond = resolve; });
    state.intercept = (m, path) => m === method && path === url ? pending : undefined;
    const count = () => state.requests.filter(r => r.method === method && r.url === url).length;
    const before = count();
    fireEvent.click(button);
    await waitFor(() => expect(button.getAttribute('aria-busy')).toBe('true'));
    expect(button.hasAttribute('disabled')).toBe(true);
    fireEvent.click(button);
    expect(count()).toBe(before + 1);
    respond(jsonResponse({ error: { message } }, 503));
    expect((await screen.findAllByText(expected)).length).toBeGreaterThan(0);
    expect(button.hasAttribute('disabled')).toBe(false);
    delete state.intercept;
  }

  it('renders Public Directory from /snapshots/directory.json with Live spotlight, chronological upcoming, past section, and hides language switcher in MVP', async () => {
    renderApp('/');

    const liveSection = await screen.findByTestId('directory-live-section');
    expect(
      within(liveSection).getByText('Junioren E · 1. Stärkeklasse'),
    ).toBeTruthy();
    expect(
      within(liveSection).queryByText('Junioren E Vormittag'),
    ).toBeNull();

    const upcomingSection = screen.getByTestId('directory-upcoming-section');
    expect(
      within(upcomingSection).getByRole('heading', {
        name: '30. Buchsi-Cup 2027',
      }),
    ).toBeTruthy();
    expect(within(upcomingSection).getByText('FF-14')).toBeTruthy();
    expect(
      within(upcomingSection).queryByText('Juniorinnen FF-14 Hallencup'),
    ).toBeNull();
    expect(within(upcomingSection).getByText('SC Münchenbuchsee')).toBeTruthy();
    expect(
      within(upcomingSection).getByText('1. Stärkeklasse · 5v5'),
    ).toBeTruthy();
    expect(within(upcomingSection).getByText('5 Plätze frei')).toBeTruthy();

    const pastSection = screen.getByTestId('directory-past-section');
    expect(
      within(pastSection).getByRole('heading', {
        name: 'Junioren F · 2. Stärkeklasse',
      }),
    ).toBeTruthy();
    expect(within(pastSection).queryByText('Junioren F Plausch')).toBeNull();

    // Language switcher hidden in Pilot MVP (DE only)
    expect(screen.queryByRole('button', { name: /^DE$/ })).toBeNull();

    // Directory read ONLY static snapshot, never DB-backed organizer/trainer routes when logged out
    expect(
      state.requests.some((r) => r.url === '/snapshots/directory.json'),
    ).toBe(true);
  });

  it('enforces Unified Account signup via /login -> /register with side-by-side Trainer & Organizer benefits, displays unverified banner, and verifies email once under StrictMode on /verify-email', async () => {
    renderApp('/login');

    // Unified login page disables Sign In until valid email + password are entered and links to /register
    expect(
      await screen.findByRole('heading', { name: 'Anmelden' }),
    ).toBeTruthy();
    const loginMain = screen.getByRole('main');
    const loginSubmit = within(loginMain).getByRole('button', {
      name: 'Anmelden',
    }) as HTMLButtonElement;
    expect(loginSubmit.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(/E-Mail/i), {
      target: { value: 'invalid-email' },
    });
    fireEvent.change(screen.getByLabelText(/Passwort/i), {
      target: { value: 'any-password' },
    });
    expect(loginSubmit.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(/E-Mail/i), {
      target: { value: 'ok@verein.ch' },
    });
    expect(loginSubmit.disabled).toBe(false);
    await rejectDelayedAction(loginSubmit, 'POST', '/api/sessions');

    const registerLink = screen.getByRole('link', {
      name: /Jetzt registrieren & Vorteile ansehen/i,
    });
    expect(registerLink.getAttribute('href')).toBe('/register');
    fireEvent.click(registerLink);

    // Registration page displays side-by-side Trainer & Organizer benefits
    const benefits = await screen.findByTestId('account-benefits');
    expect(
      within(benefits).getByRole('heading', { name: 'Vorteile für Trainer' }),
    ).toBeTruthy();
    expect(
      within(benefits).getByRole('heading', {
        name: 'Vorteile für Organisatoren',
      }),
    ).toBeTruthy();

    const registerSubmit = screen.getByRole('button', {
      name: /Konto erstellen/i,
    }) as HTMLButtonElement;
    expect(registerSubmit.disabled).toBe(true);

    // Personal first name + last name inputs (not club name)
    fireEvent.change(screen.getByLabelText(/^Vorname/i), {
      target: { value: 'Lukas' },
    });
    fireEvent.change(screen.getByLabelText(/^Nachname/i), {
      target: { value: 'Frei' },
    });
    fireEvent.change(screen.getByLabelText(/E-Mail/i), {
      target: { value: 'not-an-email' },
    });

    const passwordInput = screen.getByLabelText(/^Passwort \(mind\. 15 Zeichen\)/i) as HTMLInputElement;

    // Single password field with Show/Hide toggle
    expect(passwordInput.type).toBe('password');
    expect(screen.queryByLabelText(/Passwort bestätigen/i)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Passwort anzeigen' }));
    expect(passwordInput.type).toBe('text');
    fireEvent.click(screen.getByRole('button', { name: 'Passwort verbergen' }));
    expect(passwordInput.type).toBe('password');

    // Live strength meter (NIST-style: length + trivial-pattern/personal-info checks, no character-class mandate)
    fireEvent.change(passwordInput, { target: { value: 'Turnier2027!#' } });
    expect(screen.getByTestId('password-strength-label').textContent).toBe(
      'Schwach',
    );
    expect(screen.getByTestId('password-issue').textContent).toMatch(
      /Noch 2 Zeichen/,
    );
    expect(registerSubmit.disabled).toBe(true);

    // Trivial keyboard sequence is rejected even with >= 15 chars
    fireEvent.change(passwordInput, { target: { value: 'qwertzuiopasdfg' } });
    expect(screen.getByTestId('password-issue').textContent).toMatch(
      /Tastaturfolgen/,
    );
    expect(registerSubmit.disabled).toBe(true);

    // Valid lowercase passphrase but invalid email keeps submit disabled
    fireEvent.change(passwordInput, {
      target: { value: 'gruener rasen am sonntag' },
    });
    expect(screen.getByTestId('password-strength-label').textContent).toBe(
      'Sehr stark',
    );
    expect(registerSubmit.disabled).toBe(true);

    // Password containing the user's own name is rejected
    fireEvent.change(screen.getByLabelText(/E-Mail/i), {
      target: { value: 'new-user@verein.ch' },
    });
    fireEvent.change(passwordInput, {
      target: { value: 'lukas spielt am sonntag' },
    });
    expect(screen.getByTestId('password-issue').textContent).toMatch(
      /weder deinen Namen/,
    );
    expect(registerSubmit.disabled).toBe(true);

    // Valid passphrase + valid email enables submit and sends firstName + lastName
    fireEvent.change(passwordInput, {
      target: { value: 'gruener rasen am sonntag' },
    });
    expect(registerSubmit.disabled).toBe(false);
    await rejectDelayedAction(registerSubmit, 'POST', '/api/users');
    fireEvent.click(registerSubmit);

    // Redirects to /trainer and displays the mandatory email verification banner
    expect(
      await screen.findByText(/E-Mail-Adresse noch nicht bestätigt/i),
    ).toBeTruthy();
    const createCall = state.requests.find(
      (r) => r.method === 'POST' && r.url === '/api/users',
    );
    expect(createCall?.body).toMatchObject({
      firstName: 'Lukas',
      lastName: 'Frei',
      email: 'new-user@verein.ch',
    });

    cleanup();

    // Open verification link from email -> calls POST /api/email-verifications exactly once even in StrictMode
    renderApp('/verify-email?token=valid-verify-token');

    expect(await screen.findByText(/E-Mail-Adresse bestätigt/i)).toBeTruthy();
    const verifyCalls = state.requests.filter(
      (r) => r.url === '/api/email-verifications',
    );
    expect(verifyCalls).toHaveLength(1);
    expect(verifyCalls[0].body).toEqual({ token: 'valid-verify-token' });
  });

  it('allows an invited Co-Organizer without an account to create one via /invitations and enter the Event Workspace', async () => {
    renderApp('/invitations?token=tok-new-user');

    expect(
      await screen.findByText(/Einladung zu «30\. Buchsi-Cup 2027»/i),
    ).toBeTruthy();

    const emailInput = screen.getByLabelText(
      /Eingeladene E-Mail-Adresse/i,
    ) as HTMLInputElement;
    expect(emailInput.disabled).toBe(true);
    expect(emailInput.value).toBe('co-ok@scbuchsi.ch');

    fireEvent.change(screen.getByLabelText(/^Vorname/i), {
      target: { value: 'Lukas' },
    });
    fireEvent.change(screen.getByLabelText(/^Nachname/i), {
      target: { value: 'Meier' },
    });
    fireEvent.change(
      screen.getByLabelText(/^Passwort \(mind\. 15 Zeichen\)/i),
      {
        target: { value: 'koordinator am wochenende' },
      },
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: /Konto erstellen & Einladung annehmen/i,
      }),
    );

    // Navigates straight into the Organizer Event Workspace with invitationToken passed to POST /api/users
    expect(
      await screen.findByRole('heading', { name: '30. Buchsi-Cup 2027' }),
    ).toBeTruthy();
    const signupCall = state.requests.find(
      (r) => r.method === 'POST' && r.url === '/api/users',
    );
    expect(signupCall?.body).toMatchObject({
      firstName: 'Lukas',
      lastName: 'Meier',
      email: 'co-ok@scbuchsi.ch',
      invitationToken: 'tok-new-user',
    });
  });

  it('keeps an event draft across tabs and loads activities only on demand', async () => {
    state.currentUser = {
      id: 'u-org',
      firstName: 'Marc',
      lastName: 'Keller',
      name: 'Marc Keller',
      email: 'ok@scbuchsi.ch',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
    };
    renderApp('/organizer/events/ev-1?tab=settings');
    fireEvent.click(await screen.findByRole('button', { name: 'Bearbeiten' }));
    const description = /Beschreibung des Anlasses/;
    const field = await screen.findByLabelText(description);
    fireEvent.change(field, { target: { value: 'Unpublished changes' } });
    const rail = screen.getByTestId('organizer-event-rail');
    const select = (name: RegExp) =>
      fireEvent.click(within(rail).getByRole('button', { name }));
    select(/^Zugänge$/);
    const invite = () => screen.getByLabelText<HTMLInputElement>('E-Mail einladen');
    fireEvent.change(invite(), { target: { value: 'draft@example.org' } });
    select(/Tagesplaner/);
    expect(screen.getByTestId('planner-day-2027-01-16')).toBeTruthy();
    expect(state.requests.some(r => r.url.includes('/activities?'))).toBe(false);
    select(/Ereignisliste/);
    expect(await screen.findByText('Noch keine Ereignisse')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Betrieb & Versand' }));
    await waitFor(() => expect(state.requests.some(
      r => r.url.endsWith('/activities?category=OPERATIONS'),
    )).toBe(true));
    select(/Reglement/);
    select(/Übersicht/);
    select(/^Einstellungen$/);
    expect(screen.getByLabelText<HTMLTextAreaElement>(description).value).toBe('Unpublished changes');
    select(/^Zugänge$/);
    expect(invite().value).toBe('draft@example.org');
    expect(state.requests.some(r => r.method === 'PATCH')).toBe(false);
  });

  it('blocks Event publication in Organizer Workspace while distinct contactEmail is unverified and displays rotated Desk password once', async () => {
    state.currentUser = {
      id: 'u-org',
      firstName: 'Marc',
      lastName: 'Keller',
      name: 'Marc Keller',
      email: 'ok@scbuchsi.ch',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
    };

    renderApp('/organizer/events/ev-1?tab=access');

    expect(
      await screen.findByText(/Kontakt-E-Mail des Anlasses noch nicht bestätigt/i),
    ).toBeTruthy();

    const publishBtn = screen.getByRole('button', {
      name: /Anlass veröffentlichen/i,
    }) as HTMLButtonElement;
    expect(publishBtn.disabled).toBe(true);

    // Shows pending invitation
    expect(screen.getByText('co-ok@scbuchsi.ch')).toBeTruthy();
    expect(screen.getByText('Eingeladen')).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: /Neues Passwort generieren/i }),
    );
    const deskDialog = within(screen.getByRole('dialog'));
    await rejectDelayedAction(
      deskDialog.getByRole('button', { name: /Neues Passwort generieren/i }),
      'PUT', '/api/organizer/events/ev-1/desk-credentials',
    );
    // Retry confirm inside dialog -> displays plaintext password once
    fireEvent.click(
      deskDialog.getByRole('button', { name: /Neues Passwort generieren/i }),
    );
    const rotated = await screen.findByTestId('rotated-desk-password');
    expect(rotated.textContent).toContain('NEW-DESK-99');
  });

  function signInTrainer() {
    state.currentUser = {
      id: 'u-trainer',
      firstName: 'Sandra',
      lastName: 'Moser',
      name: 'Sandra Moser',
      email: 'trainer@fcbelp.ch',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
    };
  }

  it('confirms pending registrations from multiple event tournaments in one batch', async () => {
    state.currentUser = {
      id: 'u-org',
      firstName: 'Marc',
      lastName: 'Keller',
      name: 'Marc Keller',
      email: 'ok@scbuchsi.ch',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
    };
    const pendingLive = {
      ...state.registrationsByTournament['tour-live'][0],
      id: 'pending-live',
      tournamentId: 'tour-live',
      status: 'PENDING' as const,
    };
    const pendingOpen = {
      ...state.registrationsByTournament['tour-open'][0],
      id: 'pending-open',
      tournamentId: 'tour-open',
      status: 'PENDING' as const,
    };
    state.registrationsByTournament['tour-live'] = [pendingLive];
    state.registrationsByTournament['tour-open'] = [pendingOpen];
    renderApp('/organizer/events/ev-1?tab=registrations');

    expect(await screen.findByTestId('event-registration-group-tour-live')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Alle ausstehenden auswählen' }));
    expect(screen.getByText('2 ausgewählt')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ausgewählte bestätigen' }));
    expect(await screen.findByText('2 Team(s) bestätigt und benachrichtigt.')).toBeTruthy();
    expect(pendingLive.status).toBe('CONFIRMED');
    expect(pendingOpen.status).toBe('CONFIRMED');
    expect(
      state.requests.filter(
        (request) =>
          request.method === 'PATCH' &&
          request.url === '/api/organizer/events/ev-1/registrations',
      ),
    ).toHaveLength(1);
  });

  it('shows and edits the registration window in Anlass-Stammdaten rather than the event banner', async () => {
    state.currentUser = {
      id: 'u-org',
      firstName: 'Marc',
      lastName: 'Keller',
      name: 'Marc Keller',
      email: 'ok@scbuchsi.ch',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
    };
    const event = state.organizerEvents['ev-1'];
    event.published = true;
    event.registrationOpensAt = new Date(Date.now() + 60_000).toISOString();
    event.registrationClosesAt = new Date(Date.now() + 120_000).toISOString();
    renderApp('/organizer/events/ev-1?tab=settings');
    expect(await screen.findByText('Anmeldung bis')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Anmeldefrist bearbeiten' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    expect(screen.getByLabelText(/Anmeldestart · Datum/i)).toBeTruthy();
    expect(screen.getByLabelText(/Anmeldefrist · Datum/i)).toBeTruthy();

    cleanup();
    event.registrationOpensAt = new Date(Date.now() - 60_000).toISOString();
    renderApp('/organizer/events/ev-1?tab=settings');
    await screen.findByText('Anmeldung bis');
    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    expect(screen.queryByLabelText(/Anmeldestart · Datum/i)).toBeNull();
    expect(screen.getByLabelText(/Anmeldefrist · Datum/i)).toBeTruthy();
  });

  it.each([
    ['/', '/snapshots/directory.json'],
    ['/organizer/events/new', '/api/users/me'],
    ['/trainer/teams', '/api/users/me'],
    ['/events/ev-1', '/snapshots/events/ev-1.json'],
    ['/events/ev-1/register', '/snapshots/events/ev-1.json'],
    ['/events/ev-1/regulations', '/snapshots/events/ev-1.json'],
    ['/tournaments/tour-live', '/snapshots/tournaments/tour-live.json'],
    ['/tournaments/tour-live/tv', '/snapshots/tournaments/tour-live.json'],
    ['/organizer', '/api/organizer/events'],
    ['/organizer/events/ev-1', '/api/organizer/events/ev-1'],
    ['/organizer/events/ev-1/tournaments/new', '/api/organizer/events/ev-1'],
    ['/organizer/events/ev-1/tournaments/tour-live', '/api/organizer/tournaments/tour-live/registrations'],
    ['/trainer/teams', '/api/trainer/teams'],
    ['/trainer/registrations', '/api/trainer/registrations'],
    ['/trainer/registrations/reg-1', '/api/trainer/registrations/reg-1'],
    ['/trainer/registrations/reg-1/receipt', '/api/trainer/registrations/reg-1/receipt'],
    ['/desk', '/api/desk/event'],
    ['/desk/tour-live/speaker', '/api/desk/tournaments/tour-live'],
    ['/desk/tour-live/scorekeeper', '/api/desk/tournaments/tour-live'],
  ])('recovers %s after a failed GET %s', async (route, endpoint) => {
    signInTrainer();
    state.deskAuthed = true;
    state.intercept = (method, url) => method === 'GET' && url === endpoint
      ? Promise.reject(new TypeError('Network unavailable')) : undefined;
    renderApp(route);
    const retry = await screen.findByRole('button', { name: 'Erneut versuchen' });
    const count = state.requests.filter(r => r.url === endpoint).length;
    delete state.intercept;
    fireEvent.click(retry);
    await waitFor(() => {
      expect(state.requests.filter(r => r.url === endpoint).length).toBe(count + 1);
      expect(screen.queryByText('Daten konnten nicht geladen werden.')).toBeNull();
    });
  });

  it.each([
    ['Team löschen', 'DELETE', '/api/trainer/teams/tt-1'],
    ['Entfernen', 'DELETE', '/api/trainer/teams/tt-1/players/sp-1'],
    ['Speichern', 'PATCH', '/api/trainer/teams/tt-1/players/sp-1'],
    ['Zum Stammkader hinzufügen', 'POST', '/api/trainer/teams/tt-1/players'],
  ])('reports a delayed failure for the squad action %s', async (name, method, url) => {
    signInTrainer();
    renderApp('/trainer/teams');
    const card = await screen.findByTestId('trainer-team-squad-tt-1');
    fireEvent.click(within(card).getByRole('button', { name: /FC Belp/ }));
    if (name !== 'Team löschen') {
      fireEvent.click(within(card).getByRole('button', { name: 'Stammkader bearbeiten' }));
    }
    if (method === 'PATCH') {
      fireEvent.click(within(card).getByRole('button', { name: 'Bearbeiten' }));
      const row = within(card).getByRole('button', { name: 'Speichern' }).closest('tr')!;
      fireEvent.change(within(row).getByLabelText(/Vorname/), {
        target: { value: 'Noah-Neu' },
      });
    }
    if (method === 'POST') {
      fireEvent.change(within(card).getByLabelText(/Vorname/), { target: { value: 'Lina' } });
      fireEvent.change(within(card).getByLabelText(/Nachname/), { target: { value: 'Moser' } });
      fireEvent.change(within(card).getByLabelText(/Geburtsdatum/), { target: { value: '2014-05-12' } });
    }
    if (name === 'Team löschen') {
      fireEvent.click(within(card).getByRole('button', { name }));
      const confirmBtn = within(screen.getByRole('dialog')).getByRole('button', { name });
      await rejectDelayedAction(confirmBtn, method, url);
    } else {
      await rejectDelayedAction(within(card).getByRole('button', { name }), method, url);
    }
    expect(screen.getByTestId('trainer-team-squad-tt-1')).toBe(card);
  });

  it.each([
    ['Widerrufen', 'DELETE', '/api/organizer/events/ev-1/organizer-invitations/inv-1', 'Die Aktion ist fehlgeschlagen.'],
    ['Entfernen', 'DELETE', '/api/organizer/events/ev-1/organizers/u-org', 'Temporärer Serverfehler'],
    ['Einladen', 'POST', '/api/organizer/events/ev-1/organizer-invitations', 'Temporärer Serverfehler'],
    ['Speichern', 'PATCH', '/api/organizer/events/ev-1', 'Temporärer Serverfehler'],
  ])('reports a delayed failure in event settings for %s', async (name, method, url, message) => {
    signInTrainer();
    state.organizerEvents['ev-1'].organizers.push({ userId: 'other', name: 'Co-Organizer', email: 'co@example.org' });
    renderApp(
      name === 'Speichern'
        ? '/organizer/events/ev-1?tab=settings'
        : '/organizer/events/ev-1?tab=access',
    );
    if (name === 'Speichern') {
      fireEvent.click(await screen.findByRole('button', { name: 'Bearbeiten' }));
      fireEvent.change(screen.getByLabelText(/Beschreibung des Anlasses/), { target: { value: 'Geänderte Beschreibung' } });
    } else {
      fireEvent.change(await screen.findByLabelText('E-Mail einladen'), { target: { value: 'new@example.org' } });
    }
    const buttons = screen.getAllByRole('button', { name });
    if (name === 'Entfernen') {
      fireEvent.click(buttons[0]);
      const confirmBtn = within(screen.getByRole('dialog')).getByRole('button', { name });
      await rejectDelayedAction(confirmBtn, method, url, message);
    } else {
      await rejectDelayedAction(buttons[0], method, url, message);
    }
    if (name === 'Speichern') {
      expect(screen.getByLabelText<HTMLTextAreaElement>(/Beschreibung des Anlasses/).value).toBe('Geänderte Beschreibung');
    } else {
      expect(screen.getByLabelText<HTMLInputElement>('E-Mail einladen').value).toBe('new@example.org');
    }
  });

  it('handles failures while requesting and completing a password reset', async () => {
    renderApp('/login');
    fireEvent.click(await screen.findByRole('button', { name: 'Passwort vergessen?' }));
    fireEvent.change(screen.getByLabelText(/E-Mail/i), { target: { value: 'coach@example.org' } });
    await rejectDelayedAction(screen.getByRole('button', { name: 'Link zum Zurücksetzen senden' }), 'POST', '/api/password-reset-requests');
    cleanup();
    renderApp('/reset-password?token=example-verification-token');
    fireEvent.change(await screen.findByLabelText(/Neues Passwort/), { target: { value: 'Abendspiel im Winter 2027!' } });
    await rejectDelayedAction(screen.getByRole('button', { name: 'Speichern' }), 'POST', '/api/password-resets');
  });

  it.each([
    ['Gruppen & Spielplan automatisch erstellen', /Gruppen & Spielplan/, 'PUT', 'schedule'],
    ['Spielplan veröffentlichen', /Gruppen & Spielplan/, 'PUT', 'schedule/publication'],
    ['Forfait Heim', /^Matchday$/, 'PATCH', 'matches/m-1'],
  ] as const)('reports a delayed failure for the tournament action %s', async (name, tab, method, path) => {
    signInTrainer();
    const tournament = state.organizerEvents['ev-1'].tournaments[0];
    if (method === 'PUT') {
      tournament.matches.forEach(match => { match.status = 'SCHEDULED'; });
      tournament.schedulePublished = false;
    }
    renderApp('/organizer/events/ev-1/tournaments/tour-live');
    fireEvent.click(await screen.findByRole('tab', { name: tab }));
    const buttons = screen.getAllByRole('button', { name });
    if (name === 'Spielplan veröffentlichen' || name === 'Forfait Heim') {
      fireEvent.click(buttons[0]);
      const confirmBtn = within(screen.getByRole('dialog')).getByRole('button', { name });
      await rejectDelayedAction(confirmBtn, method, '/api/organizer/tournaments/tour-live/' + path);
    } else {
      await rejectDelayedAction(buttons[0], method, '/api/organizer/tournaments/tour-live/' + path);
    }
  });

  it('reports stalled and rejected round transitions', async () => {
    state.deskAuthed = true;
    state.deskTournament.tournament.matches[0].status = 'SCHEDULED';
    renderApp('/desk/tour-live/scorekeeper');
    await rejectDelayedAction(await screen.findByRole('button', { name: 'Alle Spiele starten' }),
      'PATCH', '/api/desk/tournaments/tour-live/rounds/0');
  });

  it('keeps a pilot token in memory across sign-in without exposing it in links or history', async () => {
    const token = 'pilot-invitation-fixture';
    const email = 'pilot@club.ch';
    state.intercept = (method, url) => {
      if (method === 'POST' && url === '/api/pilot-invitation-previews') {
        return Promise.resolve(jsonResponse({ email, accountExists: true, expiresAt: '2030-01-01' }));
      }
    };
    window.history.replaceState(null, '', '/pilot-invitations#token=' + token);
    try {
      render(<StrictMode><App /></StrictMode>);
      await screen.findByText(email);
      expect(window.location.href).not.toContain(token);
      expect(JSON.stringify(history.state)).not.toContain(token);
      const main = within(screen.getByRole('main'));
      for (const link of main.getAllByRole('link')) {
        expect(link.getAttribute('href')).not.toContain(token);
      }
      fireEvent.click(main.getByRole('link', { name: 'Anmelden' }));
      fireEvent.change(await screen.findByLabelText(/E-Mail/i), { target: { value: email } });
      fireEvent.change(screen.getByLabelText(/Passwort/i), { target: { value: 'example-password' } });
      fireEvent.click(within(screen.getByRole('main')).getByRole('button', { name: 'Anmelden' }));
      await screen.findByRole('button', { name: 'Piloteinladung annehmen' });
      expect(window.location.href).not.toContain(token);
      const previews = state.requests.filter((r) => r.url === '/api/pilot-invitation-previews');
      expect(previews.at(-1)?.body).toEqual({ token });
    } finally {
      window.history.replaceState(null, '', '/');
    }
  });

  it('keeps the reset confirmation after replacing the session and removes the token from the URL', async () => {
    window.history.replaceState(null, '', '/reset-password?token=example-verification-token');
    try {
      render(<StrictMode><App /></StrictMode>);
      fireEvent.change(await screen.findByLabelText(/Neues Passwort/), { target: { value: 'Abendspiel im Winter 2027!' } });
      expect(window.location.search).toBe('');
      expect(JSON.stringify(history.state)).not.toContain('example-verification-token');
      fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
      await screen.findByText('Passwort aktualisiert');
      expect(window.location.search).toBe('');
    } finally {
      window.history.replaceState(null, '', '/');
    }
  });

  it('drops all fresh private caches and outstanding queries when switching to the desk', async () => {
    signInTrainer();
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
    const oldKeys = [
      queryKeys.accountDeletionRequest, queryKeys.trainerTeams, queryKeys.organizerEvents,
      ['platform-admin', 'users'], queryKeys.deskRosters('old'),
    ];
    for (const key of oldKeys) client.setQueryData(key, 'private');
    client.setQueryData(queryKeys.me, state.currentUser);
    let resolve!: (data: string) => void;
    const delayed = client.fetchQuery({
      queryKey: queryKeys.trainerRegistration('late'),
      queryFn: () => new Promise<string>((done) => { resolve = done; }),
    }).catch(() => undefined);
    renderApp('/desk/login', client);
    fireEvent.change(await screen.findByLabelText('Anlass-Code'), { target: { value: 'BUCHSI27' } });
    fireEvent.change(screen.getByLabelText('Desk-Passwort'), { target: { value: 'Test' } });
    fireEvent.click(screen.getByRole('button', { name: 'Anmelden' }));
    await screen.findByRole('button', { name: /Turnierleitung/ });
    resolve('late private response');
    await delayed;
    for (const key of oldKeys) expect(client.getQueryData(key)).toBeUndefined();
    expect(client.getQueryData(queryKeys.trainerRegistration('late'))).toBeUndefined();
    expect(client.getQueryData(queryKeys.me)).toBeNull();
    expect(client.getMutationCache().getAll()).toHaveLength(0);
    expect(localStorage.getItem(AUTH_SYNC_STORAGE_KEY)).not.toContain('BUCHSI27');
  });

  it('remounts the active trainer workspace for a different account in another tab', async () => {
    signInTrainer();
    window.history.replaceState(null, '', '/trainer/teams');
    try {
      render(<StrictMode><App /></StrictMode>);
      await screen.findByTestId('trainer-team-squad-tt-1');
      state.currentUser = { ...state.currentUser!, id: 'new-owner', email: 'new@example.ch' };
      state.trainerTeams = [];
      const before = state.requests.filter((r) => r.url === '/api/trainer/teams').length;
      fireEvent(window, new StorageEvent('storage', {
        key: AUTH_SYNC_STORAGE_KEY,
        newValue: JSON.stringify({ type: 'SESSION', tab: 'other', id: 'switch' }),
      }));
      await waitFor(() => expect(state.requests.filter((r) => r.url === '/api/trainer/teams').length).toBeGreaterThan(before));
      expect(screen.queryByTestId('trainer-team-squad-tt-1')).toBeNull();
    } finally {
      window.history.replaceState(null, '', '/');
    }
  });

  it('keeps the desk login and logout actions retryable', async () => {
    renderApp('/desk/login');
    fireEvent.change(await screen.findByLabelText('Anlass-Code'), { target: { value: 'BUCHSI27' } });
    fireEvent.change(screen.getByLabelText('Desk-Passwort'), { target: { value: 'Test' } });
    const submit = screen.getByRole('button', { name: 'Anmelden' });
    await rejectDelayedAction(submit, 'POST', '/api/desk-sessions');
    fireEvent.click(submit);
    const menu = await screen.findByRole('button', { name: /Turnierleitung/ });
    fireEvent.click(menu);
    await rejectDelayedAction(screen.getByRole('menuitem', { name: 'Abmelden' }),
      'DELETE', '/api/desk-sessions/current', 'Die Aktion ist fehlgeschlagen.');
    expect(screen.getByRole('menu')).toBeTruthy();
  });

  it('retains the session on a rejected user logout', async () => {
    signInTrainer();
    renderApp('/trainer/teams');
    await rejectDelayedAction(await screen.findByRole('button', { name: 'Abmelden' }),
      'DELETE', '/api/sessions/current', 'Die Aktion ist fehlgeschlagen.');
    expect(screen.getByTestId('trainer-team-squad-tt-1')).toBeTruthy();
  });

  it('retains the invitation after a rejected acceptance', async () => {
    signInTrainer();
    const preview = state.invitationPreviews['tok-new-user'];
    preview.accountExists = true;
    preview.email = state.currentUser!.email;
    renderApp('/invitations?token=tok-new-user');
    await rejectDelayedAction(await screen.findByRole('button', { name: 'Einladung annehmen' }),
      'POST', '/api/organizer-invitation-acceptances');
  });

  it('recovers from an unavailable invitation preview', async () => {
    state.intercept = (_, url) => url === '/api/organizer-invitation-previews'
      ? Promise.reject(new TypeError('offline')) : undefined;
    renderApp('/invitations?token=tok-new-user');
    const retry = await screen.findByRole('button', { name: 'Erneut versuchen' });
    delete state.intercept;
    fireEvent.click(retry);
    expect(await screen.findByRole('button', { name: /Konto erstellen & Einladung annehmen/ })).toBeTruthy();
  });

  it('retains coach details when writes are rejected', async () => {
    signInTrainer();
    state.trainerRegistrations[0].tournament.registrationStatus = 'OPEN';
    renderApp('/trainer/registrations/reg-1');
    const editButtons = await screen.findAllByRole('button', { name: 'Bearbeiten' });
    fireEvent.click(editButtons[0]);
    const nameInput = screen.getByLabelText(/Name Teamverantwortliche/i);
    fireEvent.change(nameInput, { target: { value: 'Marc Neu' } });
    await rejectDelayedAction(screen.getByRole('button', { name: 'Speichern' }),
      'PATCH', '/api/trainer/registrations/reg-1');
  });

  it('retains a tied group order after a rejected write', async () => {
    signInTrainer();
    const tournament = state.organizerEvents['ev-1'].tournaments[0];
    tournament.matches.forEach(match => {
      match.status = 'FINISHED';
      match.regularScore = { home: 0, away: 0 };
    });
    renderApp('/organizer/events/ev-1/tournaments/tour-live');
    fireEvent.click(await screen.findByRole('tab', { name: /^Matchday$/ }));
    await rejectDelayedAction(await screen.findByRole('button', { name: 'Reihenfolge bestätigen' }),
      'PATCH', '/api/organizer/tournaments/tour-live/groups/grp-a');
  });

  it('blocks conflicting group moves and retains the assignment after a failed drop', async () => {
    signInTrainer();
    const tournament = state.organizerEvents['ev-1'].tournaments[0];
    tournament.matches.forEach(match => { match.status = 'SCHEDULED'; });
    tournament.groups.push({ id: 'grp-b', name: 'B', teamIds: [] });
    renderApp('/organizer/events/ev-1/tournaments/tour-live');
    fireEvent.click(await screen.findByRole('tab', { name: /Gruppen & Spielplan/ }));
    let respond!: (response: Response) => void;
    state.intercept = (method, url) => method === 'PUT' && url.endsWith('/groups')
      ? new Promise(resolve => { respond = resolve; }) : undefined;
    const card = screen.getByTestId('group-team-card-reg-1');
    fireEvent.drop(screen.getByTestId('group-dropzone-grp-b'), { dataTransfer: { getData: () => 'reg-1' } });
    await waitFor(() => expect(card.getAttribute('draggable')).toBe('false'));
    respond(jsonResponse({ error: { message: 'Gruppenänderung fehlgeschlagen' } }, 503));
    expect(await screen.findByText('Gruppenänderung fehlgeschlagen')).toBeTruthy();
    expect(within(screen.getByTestId('group-dropzone-grp-a')).getByTestId('group-team-card-reg-1')).toBe(card);
    expect(card.getAttribute('draggable')).toBe('true');
  });

  it.each(['publish', 'purge', 'coach', 'team'])('keeps the %s dialog open and retryable until success', async action => {
    signInTrainer();
    state.organizerEvents['ev-1'].contactEmailVerified = true;
    const tournamentRoute = '/organizer/events/ev-1/tournaments/tour-live';
    const scenarios = {
      publish: { route: '/organizer/events/ev-1', open: /Anlass veröffentlichen/i, save: /Anlass jetzt veröffentlichen/i,
        method: 'PUT', url: '/api/organizer/events/ev-1/publication', result: state.organizerEvents['ev-1'] },
      purge: { route: tournamentRoute, open: /endgültig löschen/i, save: /endgültig löschen/i,
        method: 'DELETE', url: '/api/organizer/events/ev-1/player-lists', result: {} },
      coach: { route: tournamentRoute, open: /Trainer bearbeiten/i, save: /^Speichern$/i,
        method: 'PATCH', url: '/api/organizer/registrations/reg-1', result: state.registrationsByTournament['tour-live'][0] },
      team: { route: '/trainer/teams', open: /Neues Team erfassen/i, save: /^Speichern$/i,
        method: 'POST', url: '/api/trainer/teams', result: { id: 'team-new' } },
    };
    const scenario = scenarios[action as keyof typeof scenarios];
    renderApp(scenario.route);
    if (action === 'purge') fireEvent.click(await screen.findByRole('tab', { name: /Spielerlisten/ }));
    fireEvent.click(await screen.findByRole('button', { name: scenario.open }));
    const modal = screen.getByRole('dialog');
    const dialog = within(modal);
    if (action === 'coach') {
      fireEvent.change(dialog.getByLabelText(/Name Teamverantwortliche/i), {
        target: { value: 'Marc Aktualisiert' },
      });
    }
    if (action === 'team') {
      fireEvent.change(dialog.getByPlaceholderText('FC Belp'), { target: { value: 'FC Test' } });
      fireEvent.change(dialog.getByLabelText(/SFV-Kategorie/i), { target: { value: 'JUNIOREN_E' } });
    }
    expect(dialog.getByRole('button', { name: 'Abbrechen' })).toBeTruthy();
    const save = dialog.getByRole('button', { name: scenario.save });
    await rejectDelayedAction(save, scenario.method, scenario.url);
    expect(screen.getByRole('dialog')).toBe(modal);
    expect(dialog.getByText('Temporärer Serverfehler')).toBeTruthy();
    state.intercept = (method, url) => method === scenario.method && url === scenario.url
      ? Promise.resolve(jsonResponse(scenario.result)) : undefined;
    fireEvent.click(save);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it.each(['offline', '503'])('preserves the manual registration dialog through a delayed %s failure and retry', async failure => {
    signInTrainer();
    renderApp('/organizer/events/ev-1/tournaments/tour-live');
    fireEvent.click(await screen.findByRole('button', { name: /Team manuell hinzufügen/ }));
    const modal = screen.getByRole('dialog');
    const dialog = within(modal);
    const save = dialog.getByRole<HTMLButtonElement>('button', { name: 'Team hinzufügen' });
    const club = dialog.getByPlaceholderText<HTMLInputElement>('FC Muster');
    fireEvent.change(club, { target: { value: 'FC Retry' } });
    fireEvent.change(dialog.getByLabelText(/Name Team/), { target: { value: 'Coach' } });
    fireEvent.change(dialog.getByLabelText(/E-Mail Team/), { target: { value: 'coach@example.org' } });
    fireEvent.change(dialog.getByPlaceholderText('+41 79 123 45 67'), { target: { value: '0791234567' } });
    let release!: () => void;
    const delay = new Promise<void>(resolve => { release = resolve; });
    const message = 'Testfehler beim Speichern';
    state.intercept = (method) => method === 'POST' ? delay.then(() => {
      if (failure === 'offline') throw new TypeError(message);
      return jsonResponse({ error: { message } }, 503);
    }) : undefined;
    fireEvent.click(save);
    await waitFor(() => expect(save.getAttribute('aria-busy')).toBe('true'));
    expect(save.disabled).toBe(true);
    fireEvent.click(save);
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(modal);
    expect(screen.getByRole('dialog')).toBe(modal);
    expect(state.requests.filter(r => r.method === 'POST')).toHaveLength(1);
    release();
    expect(await dialog.findByText(message)).toBeTruthy();
    expect(club.value).toBe('FC Retry');
    expect(save.disabled).toBe(false);
    delete state.intercept;
    fireEvent.click(save);
    expect(await screen.findByText('FC Retry')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(state.requests.filter(r => r.method === 'POST')).toHaveLength(2);
  });

  it('filters the directory and restores the tournament detail link after clearing search', async () => {
    renderApp('/');
    await screen.findByTestId('directory-live-section');
    const search = screen.getByPlaceholderText(/Anlass, Verein oder Ort/);
    fireEvent.change(search, { target: { value: 'unmatched query' } });
    expect(screen.queryByTestId('directory-live-section')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Filter zurücksetzen' }));
    const row = screen.getByTestId('directory-tournament-row-tour-open');
    expect(row.querySelector('a[href="/tournaments/tour-open"]')).toBeTruthy();
    expect(row.querySelector('a[href*="/register?tournament="]')).toBeNull();
    expect(state.requests.some(r => r.url.startsWith('/api/trainer/'))).toBe(false);
  });

  it('defaults the association filter to the saved Standard-Verein and allows changing it', async () => {
    state.currentUser = {
      id: 'u-trainer',
      firstName: 'Sandra',
      lastName: 'Moser',
      name: 'Sandra Moser',
      email: 'trainer@fcbelp.ch',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
      defaultClubName: 'FC Gossau',
      defaultClubSfvClubNumber: '11076',
    };
    state.directory.items[0].regionalAssociation = 'OFV';
    renderApp('/');

    expect(
      await screen.findByRole('heading', { name: 'Keine passenden Turniere gefunden' }),
    ).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: /^Filter(?: \(\d+\))?$/ }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Alle Regionalverbände' }));
    const region = await screen.findByTestId('swiss-map-region-FVRZ');
    expect(region.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(region);
    expect(region.getAttribute('aria-pressed')).toBe('false');
  });

  it('applies the waitlist toggle only to upcoming tournaments', async () => {
    state.directory.items[0].tournaments[1].registrationStatus = 'WAITLIST';
    renderApp('/');
    const filterButton = await screen.findByRole('button', { name: 'Filter' });
    expect(filterButton.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('checkbox', { name: 'Warteliste anzeigen' })).toBeNull();
    fireEvent.click(filterButton);
    expect(filterButton.getAttribute('aria-expanded')).toBe('true');
    const toggle = await screen.findByRole('checkbox', { name: 'Warteliste anzeigen' });
    fireEvent.click(toggle);
    expect(screen.queryByTestId('directory-tournament-row-tour-open')).toBeNull();
    expect(screen.getByTestId('directory-live-section')).toBeTruthy();
    expect(screen.getByTestId('directory-past-section')).toBeTruthy();
    fireEvent.click(toggle);
    expect(screen.getByTestId('directory-tournament-row-tour-open')).toBeTruthy();
  });

  it('filters directory tournaments by selected strength levels', async () => {
    const tournaments = state.directory.items[0].tournaments;
    tournaments.forEach((tournament) => {
      tournament.strengthLevels = ['LEVEL_1'];
    });
    tournaments.push({
      ...tournaments[1],
      id: 'tour-strength-level-2',
      customName: 'E2',
      strengthLevels: ['LEVEL_2'],
    });
    renderApp('/');

    fireEvent.click(await screen.findByRole('button', { name: 'Filter' }));
    const strengthFilter = screen.getByTestId('directory-strength-multiselect');
    fireEvent.click(within(strengthFilter).getByRole('button'));
    fireEvent.click(within(strengthFilter).getByRole('checkbox', { name: '2. Stärkeklasse' }));

    expect(screen.getByTestId('directory-tournament-row-tour-strength-level-2')).toBeTruthy();
    expect(screen.queryByTestId('directory-tournament-row-tour-open')).toBeNull();
    expect(screen.queryByTestId('directory-live-section')).toBeNull();
    expect(screen.queryByTestId('directory-past-section')).toBeNull();
    expect(screen.getByRole('button', { name: 'Filter (1)' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Filter (1)' }));
    fireEvent.click(screen.getByRole('button', { name: /2\. Stärkeklasse/ }));
    expect(screen.getByTestId('directory-tournament-row-tour-open')).toBeTruthy();
  });

  it('shows the logged-in trainer registration and restores the tournament detail link', async () => {
    signInTrainer();
    state.trainerRegistrations[0].tournament.id = 'tour-open';
    state.directory.items[0].tournaments.push({
      ...state.directory.items[0].tournaments[1],
      id: 'tour-open-unregistered',
      customName: 'E2',
      startTime: '15:00',
    });
    renderApp('/');

    const row = await screen.findByTestId('directory-tournament-row-tour-open');
    expect(
      within(row).getByRole('link', { name: 'FF-14' }).getAttribute('href'),
    ).toBe('/tournaments/tour-open');
    const registeredBadge = await within(row).findByTestId(
      'trainer-registered-badge-tour-open',
    );
    expect(registeredBadge.getAttribute('aria-label')).toBe('1 Team angemeldet');
    expect(registeredBadge.getAttribute('href')).toBe('/trainer/registrations/reg-1');
    expect(
      screen.getByTestId('trainer-registration-indicator-slot-tour-open').children,
    ).toHaveLength(1);
    expect(
      screen.getByTestId(
        'trainer-registration-indicator-slot-tour-open-unregistered',
      ).children,
    ).toHaveLength(0);
  });

  it('links directory categories to tournament details', async () => {
    state.directory.items[0].tournaments[1].schedulePublished = true;
    renderApp('/');

    const row = await screen.findByTestId('directory-tournament-row-tour-open');
    expect(
      within(row).getByRole('link', { name: 'FF-14' }).getAttribute('href'),
    ).toBe('/tournaments/tour-open');
  });

  it('groups matching upcoming tournaments by event day', async () => {
    state.directory.items[0].tournaments.push({
      ...state.directory.items[0].tournaments[1],
      id: 'tour-open-later',
      customName: 'E2',
      startTime: '11:15',
    });
    renderApp('/');

    const dayCard = await screen.findByTestId(
      'directory-event-day-ev-1-2027-05-08',
    );
    expect(
      within(dayCard).getByTestId('directory-tournament-row-tour-open'),
    ).toBeTruthy();
    expect(
      within(dayCard).getByTestId('directory-tournament-row-tour-open-later'),
    ).toBeTruthy();
    expect(screen.getAllByTestId(/^directory-event-day-ev-/)).toHaveLength(1);
  });

  it('limits upcoming and past tournaments to their date windows', async () => {
    state.directory.items[0].tournaments[1].date = '2099-01-01';
    state.directory.items[0].tournaments[2].date = '2020-01-01';
    renderApp('/');
    await screen.findByTestId('directory-live-section');
    expect(screen.queryByTestId('directory-tournament-row-tour-open')).toBeNull();
    expect(screen.queryByTestId('directory-past-section')).toBeNull();
  });

  it('rejects partial registration and recovers from an obsolete tournament link', async () => {
    signInTrainer();
    renderApp('/events/ev-1/register?tournament=obsolete');
    const choice = await screen.findByLabelText<HTMLSelectElement>('Turnier / Kategorie');
    expect(choice.value).toBe('tour-open');
    fireEvent.change(screen.getByLabelText('Telefonnummer'), { target: { value: '0791112233' } });
    fireEvent.change(screen.getByLabelText('Verein'), { target: { value: 'FC Test' } });
    fireEvent.click(screen.getByRole('button', { name: /Weiteres Team hinzufügen/ }));
    const second = screen.getAllByLabelText('Verein')[1];
    fireEvent.change(second, { target: { value: '   ' } });
    const submitBtn = screen.getByRole('button', {
      name: 'Anmeldung absenden',
    }) as HTMLButtonElement;
    expect(submitBtn.disabled).toBe(true);
    expect(state.requests.some(r => r.method === 'POST')).toBe(false);
    fireEvent.change(second, { target: { value: 'SC Test' } });
    expect(submitBtn.disabled).toBe(false);
    fireEvent.click(submitBtn);
    expect(await screen.findByText('Anmeldung eingegangen')).toBeTruthy();
    expect(state.requests.find(r => r.method === 'POST')?.body).toMatchObject({
      teams: [{ clubName: 'FC Test', tournamentId: 'tour-open' }, { clubName: 'SC Test', tournamentId: 'tour-open' }],
    });
  });

  it('retains drafts on server failure and keeps confirmation after the last slot closes', async () => {
    signInTrainer();
    state.registrationFailure = 'Anmeldung vorübergehend gesperrt';
    const client = new QueryClient();
    renderApp('/events/ev-1/register', client);
    const club = await screen.findByLabelText<HTMLInputElement>('Verein');
    fireEvent.change(club, { target: { value: 'FC Test' } });
    fireEvent.change(screen.getByLabelText('Telefonnummer'), { target: { value: '0791112233' } });
    const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Anmeldung absenden' }));
    await rejectDelayedAction(screen.getByRole('button', { name: 'Anmeldung absenden' }), 'POST', '/api/events/ev-1/registrations');
    submit();
    expect(await screen.findByText(state.registrationFailure)).toBeTruthy();
    expect(club.value).toBe('FC Test');
    delete state.registrationFailure;
    state.publicEvents['ev-1'].tournaments[1].registrationOpen = false;
    submit();
    await waitFor(() => {
      const snapshot = client.getQueryData<PublicEventSnapshotDto>(queryKeys.publicEvent('ev-1'));
      expect(snapshot?.tournaments[1].registrationOpen).toBe(false);
    });
    expect(await screen.findByText('Anmeldung eingegangen')).toBeTruthy();
  });

  it('uses a saved team and submits a second team with its own coach without roster data', async () => {
    signInTrainer();
    renderApp('/events/ev-1/register?tournament=tour-open');
    const picker = await screen.findByLabelText(/Gespeichertes Trainer-Team/);
    fireEvent.change(picker, { target: { value: 'tt-1' } });
    fireEvent.change(screen.getByLabelText('Telefonnummer'), { target: { value: '0791112233' } });
    fireEvent.click(screen.getByRole('button', { name: /Weiteres Team hinzufügen/ }));
    fireEvent.change(screen.getAllByLabelText(/Team-Zusatz/)[1], { target: { value: 'b' } });
    fireEvent.click(screen.getAllByRole('checkbox')[1]);
    fireEvent.change(screen.getByPlaceholderText('Anna Beispiel'), { target: { value: 'Alex Test' } });
    fireEvent.change(screen.getByPlaceholderText('trainer@verein.ch'), { target: { value: 'alex@example.org' } });
    fireEvent.change(screen.getByPlaceholderText('+41 79 987 65 43'), { target: { value: '0792223344' } });
    fireEvent.click(screen.getByRole('button', { name: 'Anmeldung absenden' }));
    expect(await screen.findByText('Anmeldung eingegangen')).toBeTruthy();
    const sent = state.requests.filter(r => r.method === 'POST' && r.url === '/api/events/ev-1/registrations');
    expect(sent).toHaveLength(1);
    expect(sent[0].body).toMatchObject({
      teams: [
        { tournamentId: 'tour-open', clubName: 'FC Belp', teamSuffix: 'a' },
        { tournamentId: 'tour-open', clubName: 'FC Belp', teamSuffix: 'b', trainerName: 'Alex Test', trainerEmail: 'alex@example.org' },
      ],
    });
    expect(JSON.stringify(sent[0].body)).not.toContain('dateOfBirth');
  });

  it('keeps category and player list bound to each registration when one trainer submits two teams', async () => {
    signInTrainer();
    const first = state.trainerRegistrations[0];
    first.tournament.sfvCategory = 'JUNIOREN_F';
    first.registration.tournamentId = first.tournament.id;
    const second = structuredClone(first);
    second.registration.id = 'reg-second';
    second.registration.teamName = 'SC Zweites Team';
    second.registration.tournamentId = second.tournament.id = 'tour-second';
    second.tournament.sfvCategory = 'JUNIOREN_E';
    state.trainerRegistrations.push(second);
    for (const [entry, expectedCategory] of [
      [first, 'Junioren F'],
      [second, 'Junioren E'],
    ] as const) {
      renderApp('/trainer/registrations/' + entry.registration.id);
      await screen.findByTestId('tournament-player-list-table');
      expect(screen.getByRole('heading', { name: entry.registration.teamName })).toBeTruthy();
      expect(screen.getByText(text => text.startsWith(expectedCategory + ' ·'))).toBeTruthy();
      cleanup();
    }
  });

  it.each(['PENDING', 'WAITLISTED'] as const)('blocks player list entry while %s', async status => {
    signInTrainer();
    const { tournament, registration } = state.trainerRegistrations[0];
    tournament.registrationStatus = 'OPEN';
    tournament.date = '2099-01-01';
    registration.status = status;
    renderApp('/trainer/registrations/' + registration.id);
    expect(await screen.findByText('Die Spielerliste ist nach Bestätigung der Anmeldung verfügbar.')).toBeTruthy();
    expect(screen.queryByTestId('tournament-player-list-table')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Annullieren' }));
    expect(within(screen.getByRole('dialog')).queryByRole('checkbox')).toBeNull();
  });

  it('keeps cancellation open through a failed request and closes on success', async () => {
    signInTrainer();
    const { tournament, registration } = state.trainerRegistrations[0];
    tournament.date = '2099-01-01';
    tournament.registrationStatus = 'OPEN';
    registration.status = 'CONFIRMED';
    renderApp('/trainer/registrations/' + registration.id);
    const name = 'Annullieren';
    fireEvent.click(await screen.findByRole('button', { name }));
    const dialog = within(screen.getByRole('dialog'));
    const submit = dialog.getByRole('button', { name });
    expect(submit.hasAttribute('disabled')).toBe(true);
    fireEvent.click(dialog.getByRole('checkbox'));
    const url = '/api/trainer/registrations/' + registration.id + '/cancellation';
    await rejectDelayedAction(submit, 'POST', url);
    state.intercept = (m, path) => m === 'POST' && path === url
      ? Promise.resolve(jsonResponse({ registration: { ...registration, status: 'CANCELLED' }, chargePercent: 0 }))
      : undefined;
    fireEvent.click(submit);
    expect(await screen.findByText('Anmeldung annulliert')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens a saved squad and switches to past registrations', async () => {
    signInTrainer();
    renderApp('/trainer/teams');
    const squad = await screen.findByTestId('trainer-team-squad-tt-1');
    fireEvent.click(within(squad).getByRole('button', { expanded: false }));
    expect(within(squad).getByText('2014-05-12')).toBeTruthy();
    expect(within(squad).queryByLabelText('Vorname')).toBeNull();
    expect(within(squad).queryByRole('button', { name: 'Entfernen' })).toBeNull();
    expect(within(squad).queryByText(/Erlaubte Jahrgänge/)).toBeNull();
    fireEvent.click(within(squad).getByRole('button', { name: 'Stammkader bearbeiten' }));
    expect(within(squad).getByLabelText('Vorname')).toBeTruthy();
    expect(within(squad).getByRole('button', { name: 'Entfernen' })).toBeTruthy();
    fireEvent.click(within(squad).getByRole('button', { name: 'Fertig' }));
    expect(within(squad).queryByLabelText('Vorname')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: /Anmeldungen/ }));
    expect(await screen.findByTestId('trainer-regs-past-section')).toBeTruthy();
  });

  it('defaults /trainer to the registrations tab and hides cancelled registrations by default', async () => {
    signInTrainer();
    state.trainerRegistrations[0].registration.status = 'CANCELLED';
    renderApp('/trainer');
    expect(
      (await screen.findByRole('tab', { name: /Meine Anmeldungen/ })).getAttribute('aria-selected'),
    ).toBe('true');
    expect(await screen.findByText('Keine Turnier-Anmeldungen gefunden')).toBeTruthy();
    expect(screen.queryByTestId('trainer-reg-card-tour-finished')).toBeNull();
  });

  it('keeps the registration draft after a rejected save and retries without editing the master squad', async () => {
    signInTrainer();
    state.trainerRegistrations[0].tournament.registrationStatus = 'OPEN';
    renderApp('/trainer/registrations/reg-1');
    const list = await screen.findByTestId('tournament-player-list-table');
    const editButtons = screen.getAllByRole('button', { name: 'Bearbeiten' });
    fireEvent.click(editButtons[editButtons.length - 1]);
    const setJersey = (value: string) => {
      fireEvent.click(within(list).getByRole('button', { name: 'Bearbeiten' }));
      fireEvent.change(within(list).getByRole('spinbutton'), { target: { value } });
      fireEvent.click(within(list).getByRole('button', { name: 'Speichern' }));
    };
    const save = () => fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    setJersey('99');
    await rejectDelayedAction(screen.getByRole('button', { name: 'Speichern' }), 'PUT', '/api/trainer/registrations/reg-1/players');
    save();
    expect(await screen.findByText('Nummer belegt')).toBeTruthy();
    expect(within(list).getByText('#99')).toBeTruthy();
    setJersey('12');
    save();
    await waitFor(() => expect(state.trainerRegistrations[0].registration.players[0].jerseyNumber).toBe(12));
    expect(state.trainerTeams[0].players[0].jerseyNumber).toBe(7);
  });

  it('preserves draft jersey numbers on refresh and clears private fields on cancellation', async () => {
    signInTrainer();
    const entry = state.trainerRegistrations[0];
    entry.tournament.registrationStatus = 'OPEN';
    const client = new QueryClient();
    renderApp('/trainer/registrations/reg-1', client);
    const list = await screen.findByTestId('tournament-player-list-table');
    expect(screen.getByText(/Erlaubte Jahrgänge/)).toBeTruthy();
    const editButtons = screen.getAllByRole('button', { name: 'Bearbeiten' });
    fireEvent.click(editButtons[editButtons.length - 1]);
    fireEvent.click(within(list).getByRole('button', { name: 'Bearbeiten' }));
    fireEvent.change(within(list).getByRole('spinbutton'), { target: { value: '23' } });
    fireEvent.click(within(list).getByRole('button', { name: 'Speichern' }));
    const queryKey = queryKeys.trainerRegistration(entry.registration.id);
    entry.tournament.startTime = '11:30';
    await client.invalidateQueries({ queryKey });
    expect(await screen.findByText(/11:30/)).toBeTruthy();
    expect(within(list).getByText('#23')).toBeTruthy();
    entry.registration.status = 'CANCELLED';
    await client.invalidateQueries({ queryKey });
    await waitFor(() => expect(screen.queryByTestId('tournament-player-list-table')).toBeNull());
    expect(screen.queryByText('2014-05-12')).toBeNull();
  });

  it('adds a guest to the tournament draft without writing to the saved team', async () => {
    signInTrainer();
    state.trainerRegistrations[0].tournament.registrationStatus = 'OPEN';
    renderApp('/trainer/registrations/reg-1');
    await screen.findByTestId('tournament-player-list-table');
    const editButtons = screen.getAllByRole('button', { name: 'Bearbeiten' });
    fireEvent.click(editButtons[editButtons.length - 1]);
    const form = within(await screen.findByTestId('trainer-picker-new-player-form'));
    fireEvent.change(form.getByLabelText('Vorname'), { target: { value: 'Alex' } });
    fireEvent.change(form.getByLabelText('Nachname'), { target: { value: 'Test' } });
    fireEvent.change(form.getByLabelText('Geburtsdatum'), { target: { value: '2018-03-14' } });
    fireEvent.click(form.getByRole('checkbox'));
    fireEvent.click(form.getByRole('button', { name: /zur Turnierliste hinzufügen/ }));
    expect(screen.getByText('Alex Test')).toBeTruthy();
    expect(state.requests.some(r => r.method !== 'GET')).toBe(false);
  });

  it('locks the submitted roster at kickoff', async () => {
    signInTrainer();
    state.trainerRegistrations[0].tournament.registrationStatus = 'LIVE';
    renderApp('/trainer/registrations/reg-1');
    expect(await screen.findByTestId('tournament-player-list-table')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Bearbeiten' })).toBeNull();
    expect(screen.queryByTestId('trainer-squad-picker')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Speichern' })).toBeNull();
  });

  it('gates Team Registration behind Unified Account and renders post-tournament Payment Receipt for verified Trainers', async () => {
    // 1. Logged-out visitor on /events/ev-1/register sees account gate
    renderApp('/events/ev-1/register');
    expect(
      await screen.findByText(/Pitcheetah-Konto erforderlich/i),
    ).toBeTruthy();

    cleanup();

    // 2. Verified Trainer views post-tournament Payment Receipt
    state.currentUser = {
      id: 'u-trainer',
      firstName: 'Sandra',
      lastName: 'Moser',
      name: 'Sandra Moser',
      email: 'trainer@fcbelp.ch',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
    };
    renderApp('/trainer/registrations/reg-1/receipt');
    const sheet = await screen.findByTestId('trainer-receipt-sheet');
    expect(within(sheet).getByText('PT-2026-0001')).toBeTruthy();
    expect(within(sheet).getByText(/CHF 90\.–/)).toBeTruthy();
  });

  it('runs Matchday Desk Scorekeeper & Speaker (zero DOBs) and renders Public Live Tournament & Venue TV snapshots', async () => {
    state.deskAuthed = true;

    // 1. Scorekeeper updates score on live match via PATCH /api/desk/tournaments/:id/matches/:matchId
    renderApp('/desk/tour-live/scorekeeper');
    expect(await screen.findByText('FC Belp a')).toBeTruthy();
    const plusButton = screen.getByRole('button', {
      name: 'FC Belp a score +1',
    });
    await rejectDelayedAction(plusButton, 'PATCH', '/api/desk/tournaments/tour-live/matches/m-1');
    fireEvent.click(plusButton);

    await waitFor(() => {
      expect(
        state.requests.some(
          (r) =>
            r.method === 'PATCH' &&
            r.url === '/api/desk/tournaments/tour-live/matches/m-1',
        ),
      ).toBe(true);
    });

    cleanup();

    // 2. Speaker opens roster drawer -> shows player name & jersey ONLY, zero date of birth
    renderApp('/desk/tour-live/speaker');
    const teamButtons = await screen.findAllByRole('button', {
      name: 'FC Belp a',
    });
    fireEvent.click(teamButtons[0]);
    expect(await screen.findByText('Lina Moser')).toBeTruthy();
    expect(screen.queryByText('2014-05-12')).toBeNull();

    cleanup();

    // 3. Public Live Tournament & TV Display load strictly from /snapshots/tournaments/*
    renderApp('/tournaments/tour-live/tv');
    expect(
      await screen.findByRole('heading', { name: 'Junioren E · 1. Stärkeklasse' }),
    ).toBeTruthy();
    expect(screen.queryByText('Junioren E Vormittag')).toBeNull();
    expect(screen.getByText(/^2\s*:\s*1$/)).toBeTruthy();
    expect(screen.queryByText('2014-05-12')).toBeNull();

    cleanup();

    // 4. Public Tournament with showScoresPublicly: false hides standings tab & shows privacy notice
    renderApp('/tournaments/tour-finished');
    expect(
      await screen.findByRole('heading', { name: 'Junioren F · 2. Stärkeklasse' }),
    ).toBeTruthy();
    expect(screen.queryByText('Junioren F Plausch')).toBeNull();
    expect(screen.queryByRole('tab', { name: /Rangliste|Tabelle/i })).toBeNull();
  });

  it('requires login and email verification before EventWizardPage, then starts with empty tournament days and supports + Next Weekend', async () => {
    // 1. Unauthenticated visit to /organizer/events/new redirects to unified /login preserving redirect to /register
    state.currentUser = null;
    renderApp('/organizer/events/new');
    expect(
      await screen.findByRole('heading', { name: 'Anmelden' }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: /Jetzt registrieren & Vorteile ansehen/i })
        .getAttribute('href'),
    ).toBe('/register?redirect=%2Forganizer%2Fevents%2Fnew');
    expect(screen.queryByLabelText(/Anlass-Name/i)).toBeNull();

    // Unauthenticated /trainer also redirects to unified /login with redirect preserved
    cleanup();
    renderApp('/trainer');
    expect(
      await screen.findByRole('heading', { name: 'Anmelden' }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: /Jetzt registrieren & Vorteile ansehen/i })
        .getAttribute('href'),
    ).toBe('/register?redirect=%2Ftrainer');

    // 2. Authenticated but unverified organizer must verify email before creating an event
    cleanup();
    state.currentUser = {
      id: 'u-new',
      firstName: 'Reto',
      lastName: 'Müller',
      name: 'Reto Müller',
      email: 'ok@fctest.ch',
      defaultClubName: 'FC Gossau',
      defaultClubSfvClubNumber: '11076',
      emailVerified: false,
      platformAdmin: false,
      canCreateEvents: true,
    };
    renderApp('/organizer/events/new');
    expect(
      await screen.findByText(/Bitte bestätige zuerst deine E-Mail-Adresse/i),
    ).toBeTruthy();
    expect(screen.queryByLabelText(/Anlass-Name/i)).toBeNull();

    // Verify directly via modal
    fireEvent.click(
      screen.getByRole('button', { name: /Bestätigungscode eingeben/i }),
    );
    const codeInput = await screen.findByLabelText(/Bestätigungscode oder -link/i);
    fireEvent.change(codeInput, {
      target: {
        value: 'http://localhost:5173/verify-email#token=valid-verify-token',
      },
    });
    await rejectDelayedAction(within(screen.getByRole('dialog')).getByRole('button', { name: /Bestätigungs-E-Mail erneut senden/i }), 'POST', '/api/email-verification-requests');
    await rejectDelayedAction(screen.getByRole('button', { name: /^Bestätigen$/i }), 'POST', '/api/email-verifications');
    fireEvent.click(screen.getByRole('button', { name: /^Bestätigen$/i }));

    // 3. Verified organizer sees the single-step Event form with empty tournament days and pre-filled account details
    const eventNameInput = await screen.findByLabelText(/Anlass-Name/i);
    expect(screen.queryByTestId('tournament-days-list')).toBeNull();
    expect(
      (screen.getByLabelText(/Veranstaltender Verein/i) as HTMLInputElement)
        .value,
    ).toBe('FC Gossau');
    await waitFor(() => {
      const assocSelect = screen.getByLabelText(
        /SFV-Regionalverband/i,
      ) as HTMLSelectElement;
      expect(assocSelect.value).toBe('FVRZ');
      expect(assocSelect.disabled).toBe(true);
    });
    expect(
      (screen.getByLabelText(/Kontakt-E-Mail OK/i) as HTMLInputElement).value,
    ).toBe('ok@fctest.ch');

    fireEvent.change(eventNameInput, {
      target: { value: 'Sommercup 2027' },
    });
    fireEvent.change(screen.getByLabelText(/Ort \/ Halle \/ Sportplatz/i), {
      target: { value: 'Sportplatz Nord' },
    });

    // Cannot submit before adding at least one tournament day
    expect(
      (
        screen.getByRole('button', {
          name: /Privaten Anlass erstellen/i,
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);

    // Add Saturday 2027-01-16, then + Folgetag (Sun 17.01.), then + Nächstes Wochenende (Sat 23.01. + Sun 24.01.)
    fireEvent.change(
      screen.getByLabelText(/Weiteren Turniertag hinzufügen/i),
      { target: { value: '2027-01-16' } },
    );
    fireEvent.click(screen.getByRole('button', { name: /\+ Tag hinzufügen/i }));
    fireEvent.click(screen.getByRole('button', { name: /\+ Folgetag/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /\+ Nächstes Wochenende/i }),
    );

    expect(screen.getByTestId('tournament-day-chip-2027-01-16')).toBeTruthy();
    expect(screen.getByTestId('tournament-day-chip-2027-01-17')).toBeTruthy();
    expect(screen.getByTestId('tournament-day-chip-2027-01-23')).toBeTruthy();
    expect(screen.getByTestId('tournament-day-chip-2027-01-24')).toBeTruthy();

    await rejectDelayedAction(screen.getByRole('button', { name: /Privaten Anlass erstellen/i }), 'POST', '/api/organizer/events');
    fireEvent.click(
      screen.getByRole('button', { name: /Privaten Anlass erstellen/i }),
    );

    // Directly creates the Event with all 4 days!
    expect(
      await screen.findByRole('heading', { name: 'Sommercup 2027' }),
    ).toBeTruthy();
    const createReq = state.requests.find(
      (r) => r.method === 'POST' && r.url === '/api/organizer/events',
    );
    expect(createReq?.body).toMatchObject({
      name: 'Sommercup 2027',
      clubName: 'FC Gossau',
      regionalAssociation: 'FVRZ',
      tournamentDays: [
        '2027-01-16',
        '2027-01-17',
        '2027-01-23',
        '2027-01-24',
      ],
    });
  });

  it('duplicates an existing tournament as a template (requiring confirmation of strength level without name input) and lets all properties be edited inline on overview', async () => {
    state.currentUser = {
      id: 'u-org',
      firstName: 'Marc',
      lastName: 'Keller',
      name: 'Marc Keller',
      email: 'ok@scbuchsi.ch',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
    };
    state.organizerEvents['ev-1'].tournaments[0] = {
      ...state.organizerEvents['ev-1'].tournaments[0],
      customName: 'Junioren E · 1. Stärkeklasse',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_1'],
      maxTeams: 6,
      groupCount: 1,
      fieldCount: 2,
      playTimeMinutes: 10,
      pauseMinutes: 2,
    };

    // 1. From Event Workspace, click "Duplizieren" on Junioren E · 1. Stärkeklasse
    renderApp('/organizer/events/ev-1');
    expect(
      (await screen.findAllByText('Junioren E · 1. Stärkeklasse')).length,
    ).toBeGreaterThan(0);

    const duplicateButtons = screen.getAllByRole('button', {
      name: /Duplizieren/i,
    });
    fireEvent.click(duplicateButtons[0]);

    // Lands on Template Confirmation step requiring Strength Level confirmation (no Turniername field)
    const confirmCard = await screen.findByTestId('template-confirm-card');
    expect(within(confirmCard).queryByLabelText(/Turniername/i)).toBeNull();

    // Switch from 1. Stärkeklasse -> 2. Stärkeklasse
    fireEvent.click(
      within(confirmCard).getByRole('button', {
        name: /2\. Stärkeklasse/i,
        pressed: false,
      }),
    );
    fireEvent.click(
      within(confirmCard).getByRole('button', {
        name: /1\. Stärkeklasse/i,
        pressed: true,
      }),
    );

    // Confirm Strength Level -> configure fields before the overview
    fireEvent.click(
      within(confirmCard).getByRole('button', {
        name: /Bestätigen & zur Übersicht/i,
      }),
    );

    expect(
      screen.getByRole('heading', { name: /Auf wie vielen Feldern wird gespielt/i }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Weiter$/i }));

    const banner = await screen.findByTestId('template-applied-banner');
    expect(banner.textContent).toContain('Junioren E · 1. Stärkeklasse');

    const reviewCard = screen.getByTestId('tournament-review-editor');
    expect(within(reviewCard).queryByLabelText(/Turniername/i)).toBeNull();

    await rejectDelayedAction(
      screen.getByRole('button', { name: /Speichern & weiteres Turnier/i }),
      'POST', '/api/organizer/events/ev-1/tournaments',
    );
    expect(
      within(reviewCard).getByRole('button', {
        name: /2\. Stärkeklasse/i,
        pressed: true,
      }),
    ).toBeTruthy();

    // Save & open Day Planner -> POST receives copied settings + derived backend customName & strength level
    fireEvent.click(
      screen.getByRole('button', { name: /Speichern & zum Tagesplaner/i }),
    );

    await waitFor(() => {
      const postReq = state.requests.find(
        (r) =>
          r.method === 'POST' &&
          r.url === '/api/organizer/events/ev-1/tournaments',
      );
      expect(postReq?.body).toMatchObject({
        customName: 'Junioren E · 2. Stärkeklasse',
        sfvCategory: 'JUNIOREN_E',
        strengthLevels: ['LEVEL_2'],
        maxTeams: 6,
        groupCount: 1,
        fieldCount: 2,
        playTimeMinutes: 10,
        pauseMinutes: 2,
        date: '',
        startTime: '',
      });
    });

    cleanup();

    // 2. Also works from Step 1 template selector -> opens Template Confirmation step with derived label
    renderApp('/organizer/events/ev-1/tournaments/new');
    const picker = await screen.findByTestId('tournament-template-picker');
    const select = within(picker).getByLabelText(/Vorlage wählen/i);
    expect(select.textContent).toContain('Juniorinnen FF-14 · 1. Stärkeklasse');
    expect(select.textContent).not.toContain('Hallencup');
    fireEvent.change(select, { target: { value: 'tour-open' } });
    fireEvent.click(
      within(picker).getByRole('button', { name: /Vorlage übernehmen/i }),
    );

    const confirm2 = await screen.findByTestId('template-confirm-card');
    expect(confirm2.textContent).toContain('Juniorinnen FF-14 · 1. Stärkeklasse');
    expect(confirm2.textContent).not.toContain('Hallencup');
  });

  it('streamlines TournamentWizard with category field defaults (1 field for D-A / FF-14+), no tournament name step, skipped Groups for <=5 teams, and direct inline editing on Overview', async () => {
    state.currentUser = {
      id: 'u-org',
      firstName: 'Marc',
      lastName: 'Keller',
      name: 'Marc Keller',
      email: 'ok@scbuchsi.ch',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
    };

    renderApp('/organizer/events/ev-1/tournaments/new');

    // Step 1: Select D9 -> defaults to 1 field, 2 min pause, referee ON, public scores ON, player list ON
    fireEvent.click(
      await screen.findByRole('button', { name: /^D9$/, pressed: false }),
    );
    fireEvent.click(screen.getByRole('button', { name: /^Weiter$/i }));

    // Step 2: Strength Level -> none preselected, "Weiter" is disabled until one is picked
    expect(
      (screen.getByRole('button', { name: /^Weiter$/i }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    fireEvent.click(
      screen.getByRole('button', {
        name: /1\. Stärkeklasse/i,
        pressed: false,
      }),
    );
    expect(
      (screen.getByRole('button', { name: /^Weiter$/i }) as HTMLButtonElement)
        .disabled,
    ).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: /^Weiter$/i }));

    // Step 3: Proceeds directly to Teams (no Turniername step). Pick 5 teams -> only 1 group is valid, so Groups is skipped.
    expect(screen.queryByRole('textbox', { name: /Turniername/i })).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: /^5$/, pressed: false }),
    );
    expect(screen.getByText('Schritt 3 von 7')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Weiter$/i }));

    // Step 4: Keep the category default of one field.
    expect(
      screen.getByRole('heading', { name: /Auf wie vielen Feldern wird gespielt/i }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: /^1 Feld$/i, pressed: true })).toBeTruthy();
    expect(screen.getByText('Schritt 4 von 7')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Weiter$/i }));

    // Lands directly on Playing Mode (NOT Groups!)
    expect(
      screen.getByRole('heading', { name: /Nach welchem Modus wird gespielt/i }),
    ).toBeTruthy();
    expect(screen.getByText('Schritt 5 von 7')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Weiter$/i }));

    // Step 6: Play time -> pick 15 min
    fireEvent.click(
      screen.getByRole('button', { name: /^15 min$/i, pressed: false }),
    );
    fireEvent.click(screen.getByRole('button', { name: /^Weiter$/i }));

    // Step 7: Overview -> verify defaults directly in inline controls & edit inline!
    const reviewCard = await screen.findByTestId('tournament-review-editor');
    expect(within(reviewCard).queryByLabelText(/Turniername/i)).toBeNull();
    expect(
      (within(reviewCard).getByLabelText(/Anzahl Felder/i) as HTMLSelectElement)
        .value,
    ).toBe('1');
    expect(
      (within(reviewCard).getByLabelText(/Pause \(Min\.\)/i) as HTMLInputElement)
        .value,
    ).toBe('2');
    expect(
      (
        within(reviewCard).getByLabelText(
          /Mit Schiedsrichter/i,
        ) as HTMLInputElement
      ).checked,
    ).toBe(true);
    expect(
      (
        within(reviewCard).getByLabelText(
          /Resultate & Rangliste anzeigen/i,
        ) as HTMLInputElement
      ).checked,
    ).toBe(true);
    expect(
      (
        within(reviewCard).getByLabelText(
          /Spielerliste obligatorisch/i,
        ) as HTMLInputElement
      ).checked,
    ).toBe(true);

    // Edit Pause (2 -> 3) and hide public scores directly inline on the Overview!
    fireEvent.change(within(reviewCard).getByLabelText(/Pause \(Min\.\)/i), {
      target: { value: '3' },
    });
    fireEvent.click(
      within(reviewCard).getByLabelText(/Resultate & Rangliste anzeigen/i),
    );

    // Schedule preview is collapsed at the bottom and expands on click (no GroupPreviewGrid)
    const scheduleAccordion = screen.getByTestId('wizard-schedule-preview');
    const toggleBtn = within(scheduleAccordion).getByRole('button');
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggleBtn);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');

    // Save & verify payload
    fireEvent.click(
      screen.getByRole('button', { name: /Speichern & zum Tagesplaner/i }),
    );

    await waitFor(() => {
      const postReq = state.requests.find(
        (r) =>
          r.method === 'POST' &&
          r.url === '/api/organizer/events/ev-1/tournaments',
      );
      expect(postReq?.body).toMatchObject({
        customName: 'Junioren D9 · 1. Stärkeklasse',
        sfvCategory: 'JUNIOREN_D9',
        strengthLevels: ['LEVEL_1'],
        maxTeams: 5,
        groupCount: 1,
        fieldCount: 1,
        playTimeMinutes: 15,
        pauseMinutes: 3,
        withReferee: true,
        showScoresPublicly: false,
        playerListRequired: true,
      });
    });
  });
  it('keeps private roster data within the player tab and requires purge confirmation', async () => {
    state.currentUser = {
      id: 'u-org',
      firstName: 'Marc',
      lastName: 'Keller',
      name: 'Marc Keller',
      email: 'ok@scbuchsi.ch',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
    };
    renderApp('/organizer/events/ev-1/tournaments/tour-live');
    const tab = (name: RegExp) => screen.getByRole('tab', { name });
    expect(await screen.findByText('FC Belp a')).toBeTruthy();
    expect(screen.queryByText('2014-05-12')).toBeNull();
    fireEvent.click(tab(/Spielerlisten/));
    expect(screen.getByText('2014-05-12')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /endgültig löschen/ }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(tab(/^Turnierformat$/));
    expect(tab(/^Turnierformat$/).getAttribute('aria-selected')).toBe('true');
    expect(screen.queryByText('2014-05-12')).toBeNull();
    fireEvent.click(tab(/Gruppen & Spielplan/));
    expect(screen.queryByText('2014-05-12')).toBeNull();
    fireEvent.click(tab(/^Regeln$/));
    expect(tab(/^Regeln$/).getAttribute('aria-selected')).toBe('true');
    fireEvent.click(tab(/^Matchday$/));
    expect(tab(/^Matchday$/).getAttribute('aria-selected')).toBe('true');
    fireEvent.click(tab(/Anmeldungen/));
    fireEvent.click(screen.getByRole('button', { name: /Team manuell hinzufügen/ }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(state.requests.some(r => r.method === 'DELETE')).toBe(false);
  });

  it('defaults manual entries to the waitlist at capacity and refreshes registrations', async () => {
    state.currentUser = {
      id: 'u-org',
      firstName: 'Marc',
      lastName: 'Keller',
      name: 'Marc Keller',
      email: 'ok@scbuchsi.ch',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
    };
    const tournament = state.organizerEvents['ev-1'].tournaments[0];
    tournament.maxTeams = tournament.confirmedTeamsCount;
    renderApp('/organizer/events/ev-1/tournaments/tour-live');
    fireEvent.click(await screen.findByRole('button', { name: /Team manuell hinzufügen/ }));
    const dialog = within(screen.getByRole('dialog'));
    const save = dialog.getByRole('button', { name: 'Team hinzufügen' });
    expect(save.hasAttribute('disabled')).toBe(true);
    fireEvent.change(dialog.getByPlaceholderText('FC Muster'), { target: { value: 'FC Test' } });
    fireEvent.change(dialog.getByLabelText(/Name Team/), { target: { value: 'Coach' } });
    fireEvent.change(dialog.getByLabelText(/E-Mail Team/), { target: { value: 'coach@example.org' } });
    fireEvent.change(dialog.getByPlaceholderText('+41 79 123 45 67'), { target: { value: '0791234567' } });
    fireEvent.click(save);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(await screen.findByText('FC Test')).toBeTruthy();
    expect(state.registrationsByTournament['tour-live'][1].status).toBe('WAITLISTED');
  });

  it('renders the same normalized header across public, trainer, and organizer routes', async () => {
    state.currentUser = {
      id: 'u-org',
      firstName: 'Marc',
      lastName: 'Keller',
      name: 'Marc Keller',
      email: 'ok@scbuchsi.ch',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
    };

    const assertNormalizedHeader = async (
      route: string,
      expectedActiveLabel: string,
    ) => {
      cleanup();
      renderApp(route);
      const nav = await screen.findByRole('navigation', {
        name: 'Area navigation',
      });
      await waitFor(() => {
        expect(within(nav).getByTestId('nav-user-status')).toBeTruthy();
      });

      const brandLink = within(nav).getByRole('link', { name: 'Pitcheetah' });
      expect(brandLink.getAttribute('href')).toBe('/');
      expect(within(nav).getByAltText('Pitcheetah').getAttribute('src')).toBe(
        '/pitcheetah.svg',
      );
      expect(within(nav).queryByText(/Admin/i)).toBeNull();

      const navLinks = within(nav)
        .getAllByRole('link')
        .filter((link) => link !== brandLink && link.getAttribute('href') !== '/profile');
      expect(navLinks.map((link) => link.textContent)).toEqual([
        'Turniere',
        'Trainer',
        'Organisator',
      ]);
      expect(navLinks.map((link) => link.getAttribute('href'))).toEqual([
        '/',
        '/trainer',
        '/organizer',
      ]);
      expect(within(nav).getByRole('link', { name: 'Profil: Marc Keller' }).getAttribute('href')).toBe('/profile');

      for (const link of navLinks) {
        expect(link.getAttribute('aria-current')).toBe(
          link.textContent === expectedActiveLabel ? 'page' : null,
        );
      }

      expect(within(nav).getByTestId('nav-user-status').textContent).toContain(
        'Marc Keller',
      );
    };

    await assertNormalizedHeader('/', 'Turniere');
    await assertNormalizedHeader('/trainer', 'Trainer');
    await assertNormalizedHeader('/organizer', 'Organisator');
    await assertNormalizedHeader('/organizer/events/ev-1', 'Organisator');

    // Mobile hamburger menu for signed-in user contains links + user name + logout
    const signedInNav = await screen.findByRole('navigation', {
      name: 'Area navigation',
    });
    fireEvent.click(within(signedInNav).getByTestId('nav-menu-toggle'));
    const signedInMobileMenu = within(signedInNav).getByTestId(
      'nav-mobile-menu',
    );
    expect(
      within(signedInMobileMenu).getByRole('link', { name: 'Turniere' }),
    ).toBeTruthy();
    expect(
      within(signedInMobileMenu).getByRole('link', { name: 'Trainer' }),
    ).toBeTruthy();
    expect(
      within(signedInMobileMenu).getByRole('link', { name: 'Organisator' }),
    ).toBeTruthy();
    expect(within(signedInMobileMenu).getByRole('link', { name: 'Marc Keller' }).getAttribute('href')).toBe('/profile');
    expect(within(signedInMobileMenu).getByText('Marc Keller')).toBeTruthy();
    expect(
      within(signedInMobileMenu).getByRole('button', { name: 'Abmelden' }),
    ).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(within(signedInNav).queryByTestId('nav-mobile-menu')).toBeNull();

    // Guest header on public directory always shows Organisator, omits duplicate CTA & organizer footer link, and supports mobile menu + mark logo
    state.currentUser = null;
    cleanup();
    renderApp('/');
    const guestNav = await screen.findByRole('navigation', {
      name: 'Area navigation',
    });
    expect(within(guestNav).getByAltText('Pitcheetah').getAttribute('src')).toBe(
      '/pitcheetah.svg',
    );
    const mobileSource = guestNav.querySelector('picture source');
    expect(mobileSource?.getAttribute('media')).toBe('(max-width: 767px)');
    expect(mobileSource?.getAttribute('srcset')).toBe('/pitcheetah-mark.svg');
    expect(within(guestNav).getByRole('link', { name: 'Turniere' })).toBeTruthy();
    expect(within(guestNav).getByRole('link', { name: 'Trainer' })).toBeTruthy();
    expect(
      within(guestNav).getByRole('link', { name: 'Organisator' }),
    ).toBeTruthy();
    expect(within(guestNav).getByRole('button', { name: 'Anmelden' })).toBeTruthy();

    // No "Turnier organisieren" button on directory header, and no Organizer/Trainer link in footer
    expect(
      screen.queryByRole('button', { name: /Turnier organisieren/i }),
    ).toBeNull();
    const footer = document.querySelector('footer');
    expect(footer).toBeTruthy();
    expect(
      within(footer as HTMLElement).getByRole('link', {
        name: /Turnierleitung/i,
      }),
    ).toBeTruthy();
    expect(
      within(footer as HTMLElement).getByRole('link', {
        name: 'Datenschutzerklärung',
      }).getAttribute('href'),
    ).toBe('/datenschutzerklaerung.html');
    expect(
      within(footer as HTMLElement)
        .getByRole('link', { name: 'AGB' })
        .getAttribute('href'),
    ).toBe('/agb.html');
    expect(
      within(footer as HTMLElement).queryByRole('link', {
        name: /Organisator|Trainer/i,
      }),
    ).toBeNull();

    // Guest mobile hamburger menu contains nav links + Anmelden button
    fireEvent.click(within(guestNav).getByTestId('nav-menu-toggle'));
    const guestMobileMenu = within(guestNav).getByTestId('nav-mobile-menu');
    expect(
      within(guestMobileMenu).getByRole('link', { name: 'Organisator' }),
    ).toBeTruthy();
    expect(
      within(guestMobileMenu).getByRole('button', { name: 'Anmelden' }),
    ).toBeTruthy();
    fireEvent.click(
      within(guestMobileMenu).getByRole('link', { name: 'Organisator' }),
    );
    expect(within(guestNav).queryByTestId('nav-mobile-menu')).toBeNull();

    // Desk shell remains visually isolated with dark logo + dark mobile mark and area tag
    cleanup();
    renderApp('/desk/login');
    const deskNav = await screen.findByRole('navigation', {
      name: 'Area navigation',
    });
    expect(within(deskNav).getByAltText('Pitcheetah').getAttribute('src')).toBe(
      '/pitcheetah-dark.svg',
    );
    const deskMobileSource = deskNav.querySelector('picture source');
    expect(deskMobileSource?.getAttribute('srcset')).toBe(
      '/pitcheetah-mark-dark.svg',
    );
    expect(within(deskNav).getByText('Turnierleitung')).toBeTruthy();
  });

  it('shows open spots instead of Geschlossen on the directory and tournament page when registrationOpensAt is in the past and registrationClosesAt is in the future despite a stale CLOSED snapshot', async () => {
    const dirEvent = state.directory.items[0];
    dirEvent.registrationOpensAt = new Date(Date.now() - 3_600_000).toISOString();
    dirEvent.registrationClosesAt = new Date(Date.now() + 86_400_000).toISOString();
    dirEvent.tournaments[1].registrationOpen = true;
    dirEvent.tournaments[1].schedulePublished = false;
    dirEvent.tournaments[1].registrationStatus = 'CLOSED';

    renderApp('/');
    const row = await screen.findByTestId('directory-tournament-row-tour-open');
    expect(within(row).getByText(/5 Plätze frei/i)).toBeTruthy();
    expect(within(row).queryByText('Geschlossen')).toBeNull();

    // Also included when filtering by "Nur Anmeldung offen"
    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Nur Anmeldung offen/i }));
    expect(screen.getByTestId('directory-tournament-row-tour-open')).toBeTruthy();

    // And closes immediately once registrationClosesAt is in the past even if snapshot still says OPEN
    cleanup();
    dirEvent.registrationClosesAt = new Date(Date.now() - 60_000).toISOString();
    dirEvent.tournaments[1].registrationStatus = 'OPEN';
    renderApp('/');
    const expiredRow = await screen.findByTestId('directory-tournament-row-tour-open');
    expect(within(expiredRow).getByText('Geschlossen')).toBeTruthy();
    expect(within(expiredRow).queryByText(/Plätze frei/i)).toBeNull();

    // PublicTournamentPage also shows Register CTA instead of Geschlossen for stale CLOSED snapshot inside open window
    cleanup();
    state.publicTournaments['tour-open'] = {
      ...state.publicTournaments['tour-live'],
      event: {
        ...state.publicTournaments['tour-live'].event,
        registrationOpensAt: new Date(Date.now() - 3_600_000).toISOString(),
        registrationClosesAt: new Date(Date.now() + 86_400_000).toISOString(),
      },
      tournament: {
        ...dirEvent.tournaments[1],
        registrationOpen: true,
        schedulePublished: false,
        registrationStatus: 'CLOSED',
      },
    };
    renderApp('/tournaments/tour-open');
    const main = await screen.findByRole('main');
    const registerLink = await within(main).findByRole('link', {
      name: 'Anmelden',
    });
    expect(registerLink.getAttribute('href')).toBe(
      '/events/ev-1/register?tournament=tour-open',
    );
    const breadcrumb = within(main).getByRole('navigation', {
      name: 'Breadcrumb',
    });
    expect(
      within(breadcrumb)
        .getByRole('link', { name: 'Alle Turniere' })
        .getAttribute('href'),
    ).toBe('/');
    expect(
      within(breadcrumb)
        .getByRole('link', { name: '30. Buchsi-Cup 2027' })
        .getAttribute('href'),
    ).toBe('/events/ev-1');
    expect(within(main).getAllByRole('tablist')).toHaveLength(1);
    expect(
      within(main)
        .getAllByRole('tab')
        .map((tab) => tab.textContent),
    ).toEqual(['Übersicht', 'Turnierreglement']);
    expect(within(main).getByText('Turnierformat & Zeitrahmen')).toBeTruthy();
    expect(within(main).getByText('Bestätigte Teams')).toBeTruthy();
  });

  it('isolates PublicTournamentPage team filter state and sessionStorage across tournament route transitions', async () => {
    window.sessionStorage.clear();
    const baseTour = state.publicTournaments['tour-live'];
    const otherTeamId = 'team-other-1';
    state.publicTournaments['tour-other'] = {
      ...baseTour,
      tournament: {
        ...baseTour.tournament,
        id: 'tour-other',
        customName: 'Junioren E · 2. Stärkeklasse',
      },
      teams: [{ id: otherTeamId, name: 'FC Other', clubName: 'FC Other', groupId: 'g-other' }],
      groups: [{ id: 'g-other', name: 'A', teamIds: [otherTeamId] }],
      matches: baseTour.matches.map((m, idx) => ({
        ...m,
        id: `m-other-${idx}`,
        homeSlot: { type: 'TEAM', teamId: otherTeamId },
      })),
    };
    window.sessionStorage.setItem('pitcheetah_team_filter_tour-other', otherTeamId);

    const firstTeamId = baseTour.teams[0].id;
    const { useNavigate } = await import('react-router-dom');
    function NavHarness() {
      const navigate = useNavigate();
      return (
        <button
          type="button"
          data-testid="test-jump-other-tournament"
          onClick={() => navigate('/tournaments/tour-other')}
        >
          Jump
        </button>
      );
    }

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: 0 } },
    });
    render(
      <StrictMode>
        <QueryClientProvider client={queryClient}>
          <I18nProvider>
            <MemoryRouter initialEntries={['/tournaments/tour-live']}>
              <NavHarness />
              <EmailLinkBoundary><AppRoutes /></EmailLinkBoundary>
            </MemoryRouter>
          </I18nProvider>
        </QueryClientProvider>
      </StrictMode>,
    );

    const select1 = (await screen.findByLabelText(/Team filtern/i)) as HTMLSelectElement;
    expect(select1.value).toBe('ALL');
    fireEvent.change(select1, { target: { value: firstTeamId } });
    expect(window.sessionStorage.getItem('pitcheetah_team_filter_tour-live')).toBe(firstTeamId);

    // Navigate directly between two /tournaments/:tournamentId routes while PublicTournamentPage stays mounted
    fireEvent.click(screen.getByTestId('test-jump-other-tournament'));

    await waitFor(() => {
      const select2 = screen.getByLabelText(/Team filtern/i) as HTMLSelectElement;
      expect(select2.value).toBe(otherTeamId);
    });
    expect(window.sessionStorage.getItem('pitcheetah_team_filter_tour-other')).toBe(otherTeamId);
    expect(window.sessionStorage.getItem('pitcheetah_team_filter_tour-live')).toBe(firstTeamId);
  });

});

