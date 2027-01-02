import {
  type QueryClient,
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  useQueries,
} from '@tanstack/react-query';
import type {
  CreateShiftsInput,
  DirectAssignVolunteerInput,
  OAuthScope,
  ShiftTaskInput,
  SubmitSurveyResponseInputDto,
  SurveyConfigInput,
  UpdateShiftInput,
  UpdateShiftTaskInput,
  VolunteerSignupInput,
} from '@pitcheetah/shared';
import {
  cancelSessionReads,
  deskApi,
  identityApi,
  oauthApi,
  organizerApi,
  platformAdminApi,
  snapshotApi,
  surveyApi,
  trainerApi,
  volunteerApi,
  type OAuthAuthorizeRequestParams,
} from './client';

export const LIVE_POLL_INTERVAL_MS = 12_000;
export const AUTH_SYNC_CHANNEL = 'pitcheetah-auth-sync';
export const AUTH_SYNC_STORAGE_KEY = 'pitcheetah_auth_sync_ts';

// getRandomValues is available on local HTTP origins as well as HTTPS.
const syncId = () => crypto.getRandomValues(new Uint32Array(4)).join('-');
const tab = syncId();
const sessionEvent = 'pitcheetah-session-change';

function broadcastAuthSync(type: 'SESSION' | 'VERIFIED' = 'VERIFIED') {
  const message = { type, tab, id: syncId() };
  try {
    const ch = new BroadcastChannel(AUTH_SYNC_CHANNEL);
    ch.postMessage(message);
    ch.close();
  } catch { /* fall through to storage */ }
  try {
    window.localStorage.setItem(AUTH_SYNC_STORAGE_KEY, JSON.stringify(message));
  } catch { /* storage may be disabled */ }
}

function clearSession(qc: QueryClient) {
  cancelSessionReads();
  qc.clear();
}

type Account = Awaited<ReturnType<typeof identityApi.getMe>>;

function changeSession(qc: QueryClient, user: Account) {
  cancelSessionReads();
  void qc.cancelQueries();
  qc.getMutationCache().clear();
  // Keep observers of the header connected until the session remount.
  qc.removeQueries({ predicate: (query) => query.queryKey[0] !== 'auth' });
  qc.setQueryData(queryKeys.me, user);
  window.dispatchEvent(new Event(sessionEvent));
  broadcastAuthSync('SESSION');
}

export function listenForSessionChanges(qc: QueryClient, replaceSession: () => void) {
  let lastId: string | undefined;
  const reset = () => {
    clearSession(qc);
    replaceSession();
  };
  const receive = (message: { type?: string; tab?: string; id?: string } | null) => {
    if (!message || message.tab === tab || (message.id && message.id === lastId)) return;
    lastId = message.id;
    if (message.type === 'SESSION') reset();
    if (message.type === 'VERIFIED') {
      void qc.invalidateQueries({ queryKey: queryKeys.me });
      void qc.invalidateQueries({ queryKey: ['organizer'] });
      void qc.invalidateQueries({ queryKey: ['trainer'] });
    }
  };
  let channel: BroadcastChannel | undefined;
  try {
    channel = new BroadcastChannel(AUTH_SYNC_CHANNEL);
    channel.onmessage = (event) => receive(event.data);
  } catch { /* use storage events */ }
  const storage = (event: StorageEvent) => {
    if (event.key !== AUTH_SYNC_STORAGE_KEY || !event.newValue) return;
    try { receive(JSON.parse(event.newValue)); } catch { /* ignore malformed messages */ }
  };
  const restored = (event: PageTransitionEvent) => {
    if (event.persisted) reset();
  };
  window.addEventListener(sessionEvent, replaceSession);
  window.addEventListener('storage', storage);
  window.addEventListener('pageshow', restored);
  return () => {
    channel?.close();
    window.removeEventListener(sessionEvent, replaceSession);
    window.removeEventListener('storage', storage);
    window.removeEventListener('pageshow', restored);
  };
}

// Catch expired sessions and missed cross-tab notifications on refetch.
async function readIdentity<T extends { id: string } | null>(
  qc: QueryClient, key: readonly string[], signal: AbortSignal, read: () => Promise<T>,
) {
  const current = await read();
  const previous = qc.getQueryData<T>(key);
  if (!signal.aborted && previous !== undefined && previous?.id !== current?.id) {
    clearSession(qc);
    window.dispatchEvent(new Event(sessionEvent));
  }
  return current;
}

export const queryKeys = {
  directory: ['snapshots', 'directory'] as const,
  publicEvent: (eventId: string) => ['snapshots', 'event', eventId] as const,
  publicTournament: (tournamentId: string) =>
    ['snapshots', 'tournament', tournamentId] as const,
  me: ['auth', 'me'] as const,
  oauthGrants: ['account', 'oauth-grants'] as const,
  accountDeletionImpact: ['account', 'deletion-impact'] as const,
  accountDeletionRequest: ['account', 'deletion-request'] as const,
  trainerTeams: ['trainer', 'teams'] as const,
  trainerRegistrations: ['trainer', 'registrations'] as const,
  trainerRegistration: (regId: string) =>
    ['trainer', 'registration', regId] as const,
  trainerReceipt: (regId: string) => ['trainer', 'receipt', regId] as const,
  organizerRuleTemplates: (locale: 'de' = 'de') =>
    ['organizer', 'rule-templates', locale] as const,
  organizerEvents: ['organizer', 'events'] as const,
  organizerEvent: (eventId: string) => ['organizer', 'event', eventId] as const,
  organizerActivities: (eventId: string, category: string) =>
    ['organizer', 'activities', eventId, category] as const,
  organizerSurvey: (eventId: string) =>
    ['organizer', 'survey', eventId] as const,
  organizerShiftPlan: (eventId: string) =>
    ['organizer', 'shift-plan', eventId] as const,
  myShifts: ['auth', 'my-shifts'] as const,
  organizerRegistrations: (tournamentId: string) =>
    ['organizer', 'registrations', tournamentId] as const,
  deskEvent: ['desk', 'event'] as const,
  deskTournament: (tournamentId: string) =>
    ['desk', 'tournament', tournamentId] as const,
  deskRosters: (tournamentId: string) =>
    ['desk', 'rosters', tournamentId] as const,
};

// =============================================================================
// PUBLIC SNAPSHOT HOOKS (ZERO API / ZERO DB READS)
// =============================================================================

export function useDirectorySnapshot() {
  return useQuery({
    queryKey: queryKeys.directory,
    queryFn: () => snapshotApi.getDirectory(),
    staleTime: 10_000,
  });
}

export function useEventSnapshot(eventId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.publicEvent(eventId ?? ''),
    queryFn: () => snapshotApi.getEvent(eventId!),
    enabled: Boolean(eventId),
    staleTime: 10_000,
  });
}

export function useTournamentSnapshot(
  tournamentId: string | undefined,
  opts: { tvMode?: boolean } = {},
) {
  const isTv = Boolean(opts.tvMode);
  return useQuery({
    queryKey: queryKeys.publicTournament(tournamentId ?? ''),
    queryFn: () => snapshotApi.getTournament(tournamentId!),
    enabled: Boolean(tournamentId),
    refetchInterval: LIVE_POLL_INTERVAL_MS,
    refetchIntervalInBackground: isTv,
    placeholderData: keepPreviousData,
    // Polling retries after a visible failure, including on unattended TV displays.
    retry: false,
  });
}

// =============================================================================
// UNIFIED AUTH & IDENTITY HOOKS
// =============================================================================

export function useCurrentUser() {
  const qc = useQueryClient();
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: ({ signal }) => readIdentity(qc, queryKeys.me, signal, identityApi.getMe),
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: 'always',
    refetchInterval: (query) =>
      query.state.data && !query.state.data.emailVerified ? 4_000 : false,
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: identityApi.createUser,
    onSuccess: (data) => changeSession(qc, data.user),
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: identityApi.login,
    onSuccess: (user) => changeSession(qc, user),
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: identityApi.logout,
    onSuccess: () => changeSession(qc, null),
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: identityApi.updateMe,
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.me, updated);
    },
  });
}

export function useAccountDeletionImpact(enabled = true) {
  return useQuery({
    queryKey: queryKeys.accountDeletionImpact,
    queryFn: () => identityApi.getAccountDeletionImpact(),
    enabled,
    retry: false,
  });
}

export function useAccountDeletionRequest(enabled = true) {
  return useQuery({
    queryKey: queryKeys.accountDeletionRequest,
    queryFn: () => identityApi.getAccountDeletionRequest(),
    enabled,
    retry: false,
  });
}

export function useRequestAccountDeletion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: identityApi.requestAccountDeletion,
    onSuccess: (result) => {
      if ('deletionCompleted' in result && result.deletionCompleted) {
        changeSession(qc, null);
      } else {
        qc.invalidateQueries({ queryKey: queryKeys.accountDeletionRequest });
      }
    },
  });
}

export function useCancelAccountDeletionRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: identityApi.cancelAccountDeletionRequest,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.accountDeletionRequest });
      qc.invalidateQueries({ queryKey: queryKeys.accountDeletionImpact });
    },
  });
}

export function useUpdateAccountDeletionHandover() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, handoverId, successorEmail }: { requestId: string; handoverId: string; successorEmail: string }) =>
      identityApi.updateAccountDeletionHandover(requestId, handoverId, successorEmail),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.accountDeletionRequest }),
  });
}

export function useAcceptAccountDeletionHandover() {
  return useMutation({
    mutationFn: ({ requestId, handoverId }: { requestId: string; handoverId: string }) =>
      identityApi.acceptAccountDeletionHandover(requestId, handoverId),
  });
}

export function useRequestEmailVerification() {
  return useMutation({ mutationFn: identityApi.requestEmailVerification });
}

export function useConfirmEmailVerification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: identityApi.confirmEmailVerification,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.me });
      qc.invalidateQueries({ queryKey: ['organizer'] });
      qc.invalidateQueries({ queryKey: ['trainer'] });
      broadcastAuthSync();
    },
  });
}

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: identityApi.requestPasswordReset });
}

export function useResetPassword() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: identityApi.resetPassword,
    onSuccess: () => {
      clearSession(qc);
      broadcastAuthSync('SESSION');
      window.dispatchEvent(new Event(sessionEvent));
    },
  });
}

export function usePreviewOrganizerInvitation() {
  return useMutation({ mutationFn: identityApi.previewOrganizerInvitation });
}

export function useAcceptOrganizerInvitation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: identityApi.acceptOrganizerInvitation,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.me });
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvents });
    },
  });
}

export function usePilotInvitationPreview(token: string, enabled = true) {
  return useQuery({ queryKey: ['pilot-invitation-preview', token], queryFn: () => identityApi.previewPilotInvitation(token), enabled: enabled && token.length >= 16, retry: false });
}

export function useAcceptPilotInvitation() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: identityApi.acceptPilotInvitation, onSuccess: (user) => { qc.setQueryData(queryKeys.me, user); qc.invalidateQueries({ queryKey: queryKeys.organizerEvents }); } });
}

export function usePlatformAdminInvitations(
  enabled = true,
  opts?: { status?: string; pageToken?: string; pageSize?: number },
) {
  return useQuery({
    queryKey: [
      'platform-admin',
      'invitations',
      opts?.status ?? 'ALL',
      opts?.pageToken ?? '',
      opts?.pageSize ?? 25,
    ],
    queryFn: () => platformAdminApi.listInvitations(opts),
    enabled,
  });
}

export function usePlatformAdminUsers(
  search: string,
  enabled = true,
  opts?: { pageToken?: string; pageSize?: number; club?: string },
) {
  return useQuery({
    queryKey: [
      'platform-admin',
      'users',
      search,
      opts?.club ?? '',
      opts?.pageToken ?? '',
      opts?.pageSize ?? 25,
    ],
    queryFn: () => platformAdminApi.listUsers(search, opts),
    enabled,
  });
}

export function useCreatePilotInvitation() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: platformAdminApi.createInvitation, onSuccess: () => qc.invalidateQueries({ queryKey: ['platform-admin'] }) });
}

export function useRevokePilotInvitation() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: platformAdminApi.revokeInvitation, onSuccess: () => qc.invalidateQueries({ queryKey: ['platform-admin'] }) });
}

export function useAppointPlatformAdmin() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: platformAdminApi.appointAdmin, onSuccess: () => qc.invalidateQueries({ queryKey: ['platform-admin'] }) });
}

// =============================================================================
// TRAINER WORKSPACE HOOKS
// =============================================================================

export function useTrainerTeams(enabled = true) {
  return useQuery({
    queryKey: queryKeys.trainerTeams,
    queryFn: async () => (await trainerApi.listTeams()).items,
    enabled,
    staleTime: 30_000,
  });
}

export function useCreateTrainerTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: trainerApi.createTeam,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.trainerTeams }),
  });
}

export function useUpdateTrainerTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      teamId,
      body,
    }: {
      teamId: string;
      body: Parameters<typeof trainerApi.updateTeam>[1];
    }) => trainerApi.updateTeam(teamId, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.trainerTeams }),
  });
}

export function useDeleteTrainerTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: trainerApi.deleteTeam,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.trainerTeams }),
  });
}

export function useAddSquadPlayer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      teamId,
      player,
    }: {
      teamId: string;
      player: Parameters<typeof trainerApi.addPlayer>[1];
    }) => trainerApi.addPlayer(teamId, player),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.trainerTeams }),
  });
}

export function useUpdateSquadPlayer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      teamId,
      playerId,
      patch,
    }: {
      teamId: string;
      playerId: string;
      patch: Parameters<typeof trainerApi.updatePlayer>[2];
    }) => trainerApi.updatePlayer(teamId, playerId, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.trainerTeams }),
  });
}

export function useRemoveSquadPlayer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ teamId, playerId }: { teamId: string; playerId: string }) =>
      trainerApi.deletePlayer(teamId, playerId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.trainerTeams }),
  });
}

export function useTrainerRegistrations(enabled = true) {
  return useQuery({
    queryKey: queryKeys.trainerRegistrations,
    queryFn: async () => (await trainerApi.listRegistrations()).items,
    enabled,
    staleTime: 15_000,
  });
}

export function useTrainerRegistration(registrationId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.trainerRegistration(registrationId ?? ''),
    queryFn: () => trainerApi.getRegistration(registrationId!),
    enabled: Boolean(registrationId),
  });
}

export function useSubmitEventRegistrations(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Parameters<typeof trainerApi.submitRegistrations>[1]) =>
      trainerApi.submitRegistrations(eventId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.trainerRegistrations });
      qc.invalidateQueries({ queryKey: queryKeys.publicEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.directory });
    },
  });
}

export function useUpdateRegistrationCoach(registrationId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Parameters<typeof trainerApi.updateCoach>[1]) =>
      trainerApi.updateCoach(registrationId, body),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.trainerRegistration(registrationId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.trainerRegistrations });
    },
  });
}

export function useReplaceRegistrationPlayers(registrationId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (items: Parameters<typeof trainerApi.replacePlayers>[1]) =>
      trainerApi.replacePlayers(registrationId, items),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.trainerRegistration(registrationId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.trainerRegistrations });
    },
  });
}

export function useRegistrationReceipt(registrationId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.trainerReceipt(registrationId ?? ''),
    queryFn: () => trainerApi.getReceipt(registrationId!),
    enabled: Boolean(registrationId),
    retry: false,
  });
}

// =============================================================================
// ORGANIZER HOOKS
// =============================================================================

export function useRuleTemplates(locale: 'de' = 'de', enabled = true) {
  return useQuery({
    queryKey: queryKeys.organizerRuleTemplates(locale),
    queryFn: () => organizerApi.getRuleTemplates(locale),
    enabled,
    staleTime: 5 * 60_000,
  });
}

export function useOrganizerEvents(enabled = true) {
  return useQuery({
    queryKey: queryKeys.organizerEvents,
    queryFn: async () => (await organizerApi.listEvents()).items,
    enabled,
  });
}

export function useOrganizerEvent(eventId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.organizerEvent(eventId ?? ''),
    queryFn: () => organizerApi.getEvent(eventId!),
    enabled: Boolean(eventId),
  });
}

export function useCreateEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: organizerApi.createEvent,
    onSuccess: (created) => {
      qc.setQueryData(queryKeys.organizerEvent(created.id), created);
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvents });
    },
  });
}

export function useUpdateEvent(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Parameters<typeof organizerApi.updateEvent>[1]) =>
      organizerApi.updateEvent(eventId, body),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.organizerEvent(eventId), updated);
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvents });
      qc.invalidateQueries({ queryKey: queryKeys.publicEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.directory });
    },
  });
}

export function usePublishEvent(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      registrationOpensAt: string;
      registrationClosesAt: string;
    }) => organizerApi.publishEvent(
      eventId,
      input.registrationOpensAt,
      input.registrationClosesAt,
    ),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.organizerEvent(eventId), updated);
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvents });
      qc.invalidateQueries({ queryKey: queryKeys.publicEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.directory });
      qc.invalidateQueries({
        queryKey: ['organizer', 'activities', eventId],
      });
    },
  });
}

export function useUnpublishEvent(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => organizerApi.unpublishEvent(eventId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvents });
      qc.invalidateQueries({ queryKey: queryKeys.directory });
    },
  });
}

export function useDeleteEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (eventId: string) => organizerApi.deleteEvent(eventId),
    onSuccess: (_data, eventId) => {
      qc.removeQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvents });
    },
  });
}

export function useInviteCoOrganizer(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (email: string) =>
      organizerApi.inviteCoOrganizer(eventId, email),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({
        queryKey: ['organizer', 'activities', eventId],
      });
    },
  });
}

export function useRevokeOrganizerInvitation(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) =>
      organizerApi.revokeInvitation(eventId, invitationId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
    },
  });
}

export function useRemoveOrganizer(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      organizerApi.removeOrganizer(eventId, userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
    },
  });
}

export function useRotateDeskCredentials(eventId: string) {
  return useMutation({
    mutationFn: () => organizerApi.rotateDeskCredentials(eventId),
  });
}

export function useEventActivities(
  eventId: string | undefined,
  category: 'ALL' | 'REGISTRATIONS' | 'CANCELLATIONS' | 'OPERATIONS' = 'ALL',
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.organizerActivities(eventId ?? '', category),
    queryFn: async () =>
      (await organizerApi.listActivities(eventId!, category)).items,
    enabled: Boolean(eventId) && enabled,
  });
}

export function usePurgeEventPlayerLists(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => organizerApi.purgePlayerLists(eventId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({ queryKey: ['organizer', 'registrations'] });
      qc.invalidateQueries({
        queryKey: ['organizer', 'activities', eventId],
      });
    },
  });
}

export function useCreateTournament(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Parameters<typeof organizerApi.createTournament>[1]) =>
      organizerApi.createTournament(eventId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvents });
      qc.invalidateQueries({ queryKey: queryKeys.publicEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.directory });
    },
  });
}

export function useUpdateTournament(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      tournamentId,
      patch,
    }: {
      tournamentId: string;
      patch: Parameters<typeof organizerApi.updateTournament>[1];
    }) => organizerApi.updateTournament(tournamentId, patch),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.publicEvent(eventId) });
      qc.invalidateQueries({
        queryKey: queryKeys.publicTournament(updated.id),
      });
      qc.invalidateQueries({ queryKey: queryKeys.directory });
    },
  });
}

export function useDeleteTournament(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tournamentId: string) =>
      organizerApi.deleteTournament(tournamentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvents });
      qc.invalidateQueries({ queryKey: queryKeys.publicEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.directory });
    },
  });
}

export function useCancelTournament(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      tournamentId,
      reason,
    }: {
      tournamentId: string;
      reason?: string;
    }) => organizerApi.cancelTournament(tournamentId, reason),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvents });
      qc.invalidateQueries({
        queryKey: queryKeys.organizerRegistrations(result.tournament.id),
      });
      qc.invalidateQueries({
        queryKey: ['organizer', 'activities', eventId],
      });
      qc.invalidateQueries({ queryKey: queryKeys.publicEvent(eventId) });
      qc.invalidateQueries({
        queryKey: queryKeys.publicTournament(result.tournament.id),
      });
      qc.invalidateQueries({ queryKey: queryKeys.directory });
      qc.invalidateQueries({ queryKey: queryKeys.trainerRegistrations });
    },
  });
}

export function useCancelEvent(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reason?: string) => organizerApi.cancelEvent(eventId, reason),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvents });
      qc.invalidateQueries({ queryKey: ['organizer', 'registrations'] });
      qc.invalidateQueries({
        queryKey: ['organizer', 'activities', eventId],
      });
      qc.invalidateQueries({ queryKey: queryKeys.publicEvent(eventId) });
      for (const tour of result.event.tournaments) {
        qc.invalidateQueries({ queryKey: queryKeys.publicTournament(tour.id) });
      }
      qc.invalidateQueries({ queryKey: queryKeys.directory });
      qc.invalidateQueries({ queryKey: queryKeys.trainerRegistrations });
    },
  });
}

export function useOrganizerReplaceRegistrationPlayers(
  eventId: string,
  tournamentId: string,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      registrationId,
      items,
    }: {
      registrationId: string;
      items: Parameters<typeof organizerApi.replaceRegistrationPlayers>[1];
    }) => organizerApi.replaceRegistrationPlayers(registrationId, items),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.organizerRegistrations(tournamentId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
    },
  });
}

export function useTournamentRegistrations(tournamentId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.organizerRegistrations(tournamentId ?? ''),
    queryFn: async () =>
      (await organizerApi.listRegistrations(tournamentId!)).items,
    enabled: Boolean(tournamentId),
  });
}

export function useEventTournamentRegistrations(tournamentIds: string[]) {
  return useQueries({
    queries: tournamentIds.map((tournamentId) => ({
      queryKey: queryKeys.organizerRegistrations(tournamentId),
      queryFn: async () =>
        (await organizerApi.listRegistrations(tournamentId)).items,
      enabled: Boolean(tournamentId),
    })),
  });
}

export function useBatchConfirmRegistrations(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (registrationIds: string[]) => {
      const result: Awaited<
        ReturnType<typeof organizerApi.batchConfirmRegistrations>
      > = { updated: [], rejected: [] };
      for (let index = 0; index < registrationIds.length; index += 200) {
        const batch = await organizerApi.batchConfirmRegistrations(
          eventId,
          registrationIds.slice(index, index + 200),
        );
        result.updated.push(...batch.updated);
        result.rejected.push(...batch.rejected);
      }
      return result;
    },
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: ['organizer', 'registrations'] });
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.publicEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.directory });
      for (const tournamentId of new Set(
        result.updated.map((registration) => registration.tournamentId),
      )) {
        qc.invalidateQueries({ queryKey: queryKeys.publicTournament(tournamentId) });
      }
    },
  });
}

export function useAddManualRegistration(eventId: string, tournamentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (
      body: Parameters<typeof organizerApi.addManualRegistration>[1],
    ) => organizerApi.addManualRegistration(tournamentId, body),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.organizerRegistrations(tournamentId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.directory });
    },
  });
}

export function useUpdateOrganizerRegistration(
  eventId: string,
  tournamentId: string,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      registrationId,
      patch,
    }: {
      registrationId: string;
      patch: Parameters<typeof organizerApi.updateRegistration>[1];
    }) => organizerApi.updateRegistration(registrationId, patch),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.organizerRegistrations(tournamentId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({
        queryKey: queryKeys.publicTournament(tournamentId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.directory });
    },
  });
}

export function useReplaceOrganizerPlayers(tournamentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      registrationId,
      items,
    }: {
      registrationId: string;
      items: Parameters<typeof organizerApi.replaceRegistrationPlayers>[1];
    }) => organizerApi.replaceRegistrationPlayers(registrationId, items),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.organizerRegistrations(tournamentId),
      });
    },
  });
}

export function useGenerateSchedule(eventId: string, tournamentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => organizerApi.generateSchedule(tournamentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
    },
  });
}

export function useReplaceGroups(eventId: string, tournamentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (items: Parameters<typeof organizerApi.replaceGroups>[1]) =>
      organizerApi.replaceGroups(tournamentId, items),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
    },
  });
}

export function useUpdateGroupOrder(eventId: string, tournamentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      groupId,
      manualRankOrder,
    }: {
      groupId: string;
      manualRankOrder: string[];
    }) => organizerApi.updateGroupOrder(tournamentId, groupId, manualRankOrder),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({
        queryKey: queryKeys.publicTournament(tournamentId),
      });
    },
  });
}

export function usePublishSchedule(eventId: string, tournamentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => organizerApi.publishSchedule(tournamentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.publicEvent(eventId) });
      qc.invalidateQueries({
        queryKey: queryKeys.publicTournament(tournamentId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.directory });
    },
  });
}

export function useOverrideMatch(eventId: string, tournamentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      matchId,
      body,
    }: {
      matchId: string;
      body: Parameters<typeof organizerApi.overrideMatch>[2];
    }) => organizerApi.overrideMatch(tournamentId, matchId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
      qc.invalidateQueries({
        queryKey: queryKeys.publicTournament(tournamentId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.deskTournament(tournamentId) });
    },
  });
}

// =============================================================================
// MATCHDAY DESK HOOKS
// =============================================================================

export function useDeskLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deskApi.login,
    onSuccess: () => changeSession(qc, null),
  });
}

export function useDeskLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deskApi.logout,
    onSuccess: () => changeSession(qc, null),
  });
}

export function useDeskEvent() {
  const qc = useQueryClient();
  return useQuery({
    queryKey: queryKeys.deskEvent,
    queryFn: ({ signal }) => readIdentity(qc, queryKeys.deskEvent, signal, deskApi.getEvent),
    refetchOnWindowFocus: 'always',
    retry: false,
  });
}

export function useDeskTournament(
  tournamentId: string | undefined,
  opts: { poll?: boolean } = {},
) {
  return useQuery({
    queryKey: queryKeys.deskTournament(tournamentId ?? ''),
    queryFn: () => deskApi.getTournament(tournamentId!),
    enabled: Boolean(tournamentId),
    refetchInterval: opts.poll ? LIVE_POLL_INTERVAL_MS : false,
    placeholderData: keepPreviousData,
  });
}

export function useDeskRosters(tournamentId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: queryKeys.deskRosters(tournamentId ?? ''),
    queryFn: () => deskApi.getRosters(tournamentId!),
    enabled: Boolean(tournamentId) && enabled,
    staleTime: 30_000,
  });
}

export function useTransitionDeskRound(tournamentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      roundIndex,
      status,
    }: {
      roundIndex: number;
      status: 'LIVE' | 'COMPLETED';
    }) => deskApi.transitionRound(tournamentId, roundIndex, status),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.deskTournament(tournamentId), updated);
      qc.invalidateQueries({
        queryKey: queryKeys.publicTournament(tournamentId),
      });
    },
  });
}

export function useUpdateDeskMatch(tournamentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      matchId,
      body,
    }: {
      matchId: string;
      body: Parameters<typeof deskApi.updateMatch>[2];
    }) => deskApi.updateMatch(tournamentId, matchId, body),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.deskTournament(tournamentId), updated);
      qc.invalidateQueries({
        queryKey: queryKeys.publicTournament(tournamentId),
      });
    },
  });
}

export function useCancelRegistration(registrationId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (accepted: boolean) => trainerApi.cancelRegistration(registrationId, accepted),
    onSuccess: ({ registration }) => {
      const key = queryKeys.trainerRegistration(registrationId);
      client.setQueryData<Awaited<ReturnType<typeof trainerApi.getRegistration>>>(
        key, current => current && { ...current, registration },
      );
      for (const queryKey of [
        queryKeys.trainerRegistrations, queryKeys.directory,
        queryKeys.publicEvent(registration.eventId),
        queryKeys.publicTournament(registration.tournamentId),
        queryKeys.trainerReceipt(registrationId), ['organizer'], ['desk'],
      ]) void client.invalidateQueries({ queryKey });
    },
  });
}

// =============================================================================
// POST-TOURNAMENT FEEDBACK SURVEY HOOKS (UC-30)
// =============================================================================

export function useOrganizerEventSurvey(
  eventId: string | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.organizerSurvey(eventId ?? ''),
    queryFn: () => organizerApi.getSurvey(eventId!),
    enabled: Boolean(eventId) && enabled,
    staleTime: 10_000,
  });
}

export function useUpdateSurveyConfig(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SurveyConfigInput) =>
      organizerApi.updateSurveyConfig(eventId, body),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.organizerSurvey(eventId), updated);
    },
  });
}

export function useSendSurveyInvitations(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => organizerApi.sendSurveyInvitations(eventId),
    onSuccess: ({ survey }) => {
      qc.setQueryData(queryKeys.organizerSurvey(eventId), survey);
      void qc.invalidateQueries({
        queryKey: ['organizer', 'activities', eventId],
      });
    },
  });
}

export function useCloseSurvey(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => organizerApi.closeSurvey(eventId),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.organizerSurvey(eventId), updated);
      void qc.invalidateQueries({
        queryKey: ['organizer', 'activities', eventId],
      });
    },
  });
}

export function usePurgeSurveyResponses(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => organizerApi.purgeSurveyResponses(eventId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.organizerSurvey(eventId) });
      void qc.invalidateQueries({
        queryKey: ['organizer', 'activities', eventId],
      });
    },
  });
}

export function useSurveyInvitationPreview(token: string) {
  return useQuery({
    queryKey: ['survey-preview', token ? 'active' : 'missing'],
    queryFn: () => surveyApi.previewInvitation(token),
    enabled: token.length >= 16,
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useSubmitSurveyResponse() {
  return useMutation({
    mutationFn: (body: SubmitSurveyResponseInputDto) =>
      surveyApi.submitResponse(body),
  });
}

// =============================================================================
// EVENT-WIDE SHIFT PLANNING & VOLUNTEER HOOKS (UC-22 - UC-25)
// =============================================================================

function invalidateShiftPlanQueries(qc: QueryClient, eventId: string) {
  void qc.invalidateQueries({ queryKey: queryKeys.organizerShiftPlan(eventId) });
  void qc.invalidateQueries({ queryKey: queryKeys.organizerEvent(eventId) });
  void qc.invalidateQueries({ queryKey: queryKeys.organizerEvents });
  void qc.invalidateQueries({ queryKey: ['organizer', 'activities', eventId] });
}

export function useOrganizerShiftPlan(
  eventId: string | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.organizerShiftPlan(eventId ?? ''),
    queryFn: () => organizerApi.getShiftPlan(eventId!),
    enabled: Boolean(eventId) && enabled,
    staleTime: 10_000,
  });
}

export function useUpdateShiftPlan(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (shiftSignupOpen: boolean) =>
      organizerApi.updateShiftPlan(eventId, shiftSignupOpen),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.organizerShiftPlan(eventId), updated);
      invalidateShiftPlanQueries(qc, eventId);
    },
  });
}

export function useRotateShiftSignupToken(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => organizerApi.rotateShiftSignupToken(eventId),
    onSuccess: () => {
      invalidateShiftPlanQueries(qc, eventId);
    },
  });
}

export function usePurgeShiftVolunteers(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => organizerApi.purgeShiftVolunteers(eventId),
    onSuccess: () => {
      invalidateShiftPlanQueries(qc, eventId);
    },
  });
}

export function useCreateShiftTask(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ShiftTaskInput) =>
      organizerApi.createShiftTask(eventId, body),
    onSuccess: () => {
      invalidateShiftPlanQueries(qc, eventId);
    },
  });
}

export function useUpdateShiftTask(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, body }: { taskId: string; body: UpdateShiftTaskInput }) =>
      organizerApi.updateShiftTask(eventId, taskId, body),
    onSuccess: () => {
      invalidateShiftPlanQueries(qc, eventId);
    },
  });
}

export function useDeleteShiftTask(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      taskId,
      notifyVolunteers,
    }: {
      taskId: string;
      notifyVolunteers: boolean;
    }) => organizerApi.deleteShiftTask(eventId, taskId, notifyVolunteers),
    onSuccess: () => {
      invalidateShiftPlanQueries(qc, eventId);
    },
  });
}

export function useCreateShifts(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateShiftsInput) =>
      organizerApi.createShifts(eventId, body),
    onSuccess: () => {
      invalidateShiftPlanQueries(qc, eventId);
    },
  });
}

export function useUpdateShift(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ shiftId, body }: { shiftId: string; body: UpdateShiftInput }) =>
      organizerApi.updateShift(eventId, shiftId, body),
    onSuccess: () => {
      invalidateShiftPlanQueries(qc, eventId);
    },
  });
}

export function useDeleteShift(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      shiftId,
      notifyVolunteers,
    }: {
      shiftId: string;
      notifyVolunteers: boolean;
    }) => organizerApi.deleteShift(eventId, shiftId, notifyVolunteers),
    onSuccess: () => {
      invalidateShiftPlanQueries(qc, eventId);
    },
  });
}

export function useAssignVolunteer(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      shiftId,
      body,
    }: {
      shiftId: string;
      body: DirectAssignVolunteerInput;
    }) => organizerApi.assignVolunteer(eventId, shiftId, body),
    onSuccess: () => {
      invalidateShiftPlanQueries(qc, eventId);
    },
  });
}

export function useRemoveVolunteerAssignment(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      assignmentId,
      notifyVolunteer,
    }: {
      assignmentId: string;
      notifyVolunteer: boolean;
    }) =>
      organizerApi.removeVolunteerAssignment(eventId, assignmentId, notifyVolunteer),
    onSuccess: () => {
      invalidateShiftPlanQueries(qc, eventId);
    },
  });
}

export function useVolunteerShiftBoard(token: string) {
  return useQuery({
    queryKey: ['volunteer-shift-board', token ? 'active' : 'missing'],
    queryFn: () => volunteerApi.getShiftBoard(token),
    enabled: token.length >= 16,
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useSubmitVolunteerSignup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: VolunteerSignupInput) => volunteerApi.submitSignup(body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['volunteer-shift-board'] });
      void qc.invalidateQueries({ queryKey: queryKeys.myShifts });
    },
  });
}

export function useVerifyVolunteerSignup() {
  return useMutation({
    mutationFn: (token: string) => volunteerApi.verifySignup(token),
  });
}

export function useVolunteerPersonalShifts(token: string) {
  return useQuery({
    queryKey: ['volunteer-personal-shifts', token ? 'token' : 'none'],
    queryFn: () => volunteerApi.getPersonalShifts(token),
    enabled: token.length >= 16,
    retry: false,
    staleTime: 10_000,
    gcTime: 0,
  });
}

export function useConfirmVolunteerPersonalShift() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ token, assignmentId }: { token: string; assignmentId: string }) =>
      volunteerApi.confirmPersonalShift(token, assignmentId),
    onSuccess: (updated) => {
      qc.setQueryData(['volunteer-personal-shifts', 'token'], updated);
    },
  });
}

export function useMyShifts(enabled = true) {
  return useQuery({
    queryKey: queryKeys.myShifts,
    queryFn: async () => (await volunteerApi.listMyShifts()).items,
    enabled,
    staleTime: 10_000,
  });
}

export function useConfirmMyShift() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (assignmentId: string) => volunteerApi.confirmMyShift(assignmentId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.myShifts });
    },
  });
}

export function useOAuthAuthorizationPreview(
  params: OAuthAuthorizeRequestParams | null,
) {
  return useQuery({
    queryKey: [
      'oauth-authorization-preview',
      params?.clientId ?? '',
      params?.redirectUri ?? '',
      params?.scope ?? '',
      params?.codeChallenge ?? '',
    ],
    queryFn: () => oauthApi.previewAuthorization(params!),
    enabled: Boolean(params),
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useSubmitOAuthAuthorization() {
  return useMutation({
    mutationFn: (
      body: OAuthAuthorizeRequestParams & {
        decision: 'APPROVE' | 'DENY';
        approvedScopes?: OAuthScope[];
      },
    ) => oauthApi.submitAuthorization(body),
  });
}

export function useOAuthGrants(enabled = true) {
  return useQuery({
    queryKey: queryKeys.oauthGrants,
    queryFn: async () => (await oauthApi.listGrants()).items,
    enabled,
    staleTime: 10_000,
  });
}

export function useRevokeOAuthGrant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (grantId: string) => oauthApi.revokeGrant(grantId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.oauthGrants });
    },
  });
}
