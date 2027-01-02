import type {
  ActivityLogEntry,
  AuthUserDto,
  CreateShiftsInput,
  DirectAssignVolunteerInput,
  EmailVerificationPurpose,
  EventRegulations,
  Group,
  MatchStatus,
  OAuthAuthorizationPreviewDto,
  OAuthGrantSummaryDto,
  OAuthScope,
  OrganizerEventShiftPlan,
  OrganizerEventSurveyView,
  OrganizerShift,
  PrivatePlayer,
  ScorePair,
  SfvCategory,
  SfvRegionalAssociation,
  ShiftAssignment,
  ShiftTask,
  ShiftTaskInput,
  SubmitSurveyResponseInputDto,
  SurveyConfigInput,
  SurveyInvitationPreview,
  TeamRegistrationStatus,
  TrainerTeam,
  UpdateShiftInput,
  UpdateShiftTaskInput,
  VolunteerPersonalShiftItem,
  VolunteerPersonalShiftsView,
  VolunteerShiftBoard,
  VolunteerSignupInput,
  VolunteerSignupResult,
  VolunteerVerificationResult,
} from '@pitcheetah/shared';
import type {
  ApiRegistrationDto,
  BatchConfirmRegistrationsResultDto,
  CancelEventResultDto,
  CancelTournamentResultDto,
  DeskRostersDto,
  DeskTournamentViewDto,
  InvitationPreviewDto,
  OrganizerEventDetailDto,
  OrganizerEventSummaryDto,
  OrganizerInvitationDto,
  OrganizerTournamentDto,
  PaymentReceiptDto,
  PublicDirectorySnapshotDto,
  PublicEventSnapshotDto,
  PublicTournamentSnapshotDto,
  RuleTemplateCatalog,
  TrainerRegistrationEntryDto,
} from './types';

export class HttpApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, unknown>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'HttpApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface AccountDeletionHandoverRequirement {
  scopeId: string;
  scopeName: string;
  role: 'ORGANIZER' | 'TRAINER';
}

export interface AccountDeletionHandover {
  id: string;
  scopeId: string;
  scopeName?: string;
  role: 'ORGANIZER' | 'TRAINER';
  successorEmail: string;
  status: 'PENDING' | 'ACCEPTED';
  acceptedAt?: string;
}

export interface AccountDeletionRequest {
  id: string;
  status: 'PENDING_HANDOVERS';
  createdAt: string;
  handovers: AccountDeletionHandover[];
}

const SNAPSHOT_BASE_URL = (
  import.meta.env.VITE_SNAPSHOT_BASE_URL || '/snapshots'
).replace(/\/$/, '');

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

let sessionReads = new AbortController();

export function cancelSessionReads() {
  sessionReads.abort();
  sessionReads = new AbortController();
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
  } = {},
): Promise<T> {
  const method = options.method ?? 'GET';
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (MUTATING.has(method)) {
    headers['X-Requested-With'] = 'pitcheetah';
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(path, {
    method,
    credentials: 'include',
    signal: method === 'GET' ? sessionReads.signal : undefined,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  const parsed = text ? (JSON.parse(text) as unknown) : undefined;

  if (!response.ok) {
    const errObj = (parsed as { error?: { code?: string; message?: string; details?: Record<string, unknown> } })?.error;
    throw new HttpApiError(
      response.status,
      errObj?.code ?? 'HTTP_ERROR',
      errObj?.message ?? `Anfrage fehlgeschlagen (${response.status}).`,
      errObj?.details,
    );
  }

  return parsed as T;
}

export async function fetchSnapshot<T>(relativePath: string): Promise<T> {
  const clean = relativePath.replace(/^\/+/, '');
  const response = await fetch(`${SNAPSHOT_BASE_URL}/${clean}`, {
    method: 'GET',
    credentials: 'omit',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new HttpApiError(
      response.status,
      response.status === 404 ? 'NOT_FOUND' : 'SNAPSHOT_ERROR',
      `Snapshot konnte nicht geladen werden (${response.status}).`,
    );
  }

  return (await response.json()) as T;
}

// =============================================================================
// TYPED API & SNAPSHOT FUNCTIONS
// =============================================================================

export const snapshotApi = {
  getDirectory: () =>
    fetchSnapshot<PublicDirectorySnapshotDto>('directory.json'),
  getEvent: (eventId: string) =>
    fetchSnapshot<PublicEventSnapshotDto>(`events/${eventId}.json`),
  getTournament: (tournamentId: string) =>
    fetchSnapshot<PublicTournamentSnapshotDto>(
      `tournaments/${tournamentId}.json`,
    ),
};

export const identityApi = {
  createUser: (body: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
    defaultClubName?: string;
    defaultClubSfvClubNumber?: string;
    invitationToken?: string;
    pilotInvitationToken?: string;
  }) =>
    apiRequest<{ user: AuthUserDto; acceptedEventId?: string }>('/api/users', {
      method: 'POST',
      body,
    }),

  getMe: async (): Promise<AuthUserDto | null> => {
    try {
      return await apiRequest<AuthUserDto>('/api/users/me');
    } catch (err) {
      if (err instanceof HttpApiError && err.status === 401) return null;
      throw err;
    }
  },

  updateMe: (body: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    defaultClubName?: string;
    defaultClubSfvClubNumber?: string;
  }) => apiRequest<AuthUserDto>('/api/users/me', { method: 'PATCH', body }),

  getAccountDeletionImpact: () =>
    apiRequest<{ items: AccountDeletionHandoverRequirement[] }>('/api/account-deletion-impact'),

  getAccountDeletionRequest: () =>
    apiRequest<{ request: AccountDeletionRequest | null }>('/api/users/me/account-deletion-requests'),

  requestAccountDeletion: (handovers: Array<{
    scopeId: string;
    role: 'ORGANIZER' | 'TRAINER';
    successorEmail: string;
  }>) => apiRequest<AccountDeletionRequest | { deletionCompleted: true }>(
    '/api/users/me/account-deletion-requests',
    { method: 'POST', body: { handovers } },
  ),

  cancelAccountDeletionRequest: () =>
    apiRequest<void>('/api/users/me/account-deletion-requests', { method: 'DELETE' }),

  updateAccountDeletionHandover: (requestId: string, handoverId: string, successorEmail: string) =>
    apiRequest<AccountDeletionHandover>(
      `/api/users/me/account-deletion-requests/${encodeURIComponent(requestId)}/handovers/${encodeURIComponent(handoverId)}`,
      { method: 'PATCH', body: { successorEmail } },
    ),

  acceptAccountDeletionHandover: (requestId: string, handoverId: string) =>
    apiRequest<{ accepted: true; deletionCompleted: boolean }>(
      '/api/account-deletion-handover-acceptances',
      { method: 'POST', body: { requestId, handoverId } },
    ),

  login: (body: { email: string; password: string }) =>
    apiRequest<AuthUserDto>('/api/sessions', { method: 'POST', body }),

  logout: () =>
    apiRequest<void>('/api/sessions/current', { method: 'DELETE' }),

  requestEmailVerification: (body: {
    purpose: EmailVerificationPurpose;
    targetId?: string;
  }) =>
    apiRequest<{ accepted: boolean }>('/api/email-verification-requests', {
      method: 'POST',
      body,
    }),

  confirmEmailVerification: (token: string) =>
    apiRequest<{
      verified: boolean;
      purpose: EmailVerificationPurpose;
      email: string;
    }>('/api/email-verifications', {
      method: 'POST',
      body: { token },
    }),

  requestPasswordReset: (email: string) =>
    apiRequest<{ accepted: boolean }>('/api/password-reset-requests', {
      method: 'POST',
      body: { email },
    }),

  resetPassword: (body: { token: string; newPassword: string }) =>
    apiRequest<{ updated: boolean }>('/api/password-resets', {
      method: 'POST',
      body,
    }),

  previewOrganizerInvitation: (token: string) =>
    apiRequest<InvitationPreviewDto>('/api/organizer-invitation-previews', {
      method: 'POST',
      body: { token },
    }),

  acceptOrganizerInvitation: (token: string) =>
    apiRequest<{ eventId: string; eventName: string; emailVerified: boolean }>(
      '/api/organizer-invitation-acceptances',
      { method: 'POST', body: { token } },
    ),

  previewPilotInvitation: (token: string) =>
    apiRequest<{ email: string; expiresAt: string; accountExists: boolean }>('/api/pilot-invitation-previews', { method: 'POST', body: { token } }),
  acceptPilotInvitation: (token: string) =>
    apiRequest<AuthUserDto>('/api/pilot-invitation-acceptances', { method: 'POST', body: { token } }),
};

export interface PlatformAdminUser {
  id: string; email: string; name: string; createdAt: string; emailVerified: boolean;
  platformAdmin: boolean; canCreateEvents: boolean;
  organizedTournamentCount: number; registeredTeamCount: number;
  defaultClubName?: string; defaultClubSfvClubNumber?: string;
  eventRoles: Array<{ eventId: string; eventName: string; roles: Array<'ORGANIZER' | 'TRAINER'>; trainerRelationship?: 'SUBMITTER' | 'ASSIGNED_COACH' | 'BOTH' }>;
}
export interface PilotInvitation {
  id: string; email: string; status: 'PENDING' | 'ACCEPTED' | 'REVOKED' | 'EXPIRED';
  invitedBy: string; createdAt: string; expiresAt: string;
}
export const platformAdminApi = {
  listInvitations: (opts?: {
    status?: string;
    pageSize?: number;
    pageToken?: string;
  }) => {
    const params = new URLSearchParams();
    params.set('pageSize', String(opts?.pageSize ?? 25));
    if (opts?.status && opts.status !== 'ALL') params.set('status', opts.status);
    if (opts?.pageToken) params.set('pageToken', opts.pageToken);
    return apiRequest<{ items: PilotInvitation[]; nextPageToken?: string }>(
      `/api/platform-admin/pilot-invitations?${params.toString()}`,
    );
  },
  createInvitation: (body: { email: string; expiresInDays: number }) =>
    apiRequest<{
      id: string;
      email: string;
      status: string;
      createdAt: string;
      expiresAt: string;
      invitedBy: string;
    }>('/api/platform-admin/pilot-invitations', { method: 'POST', body }),
  revokeInvitation: (id: string) =>
    apiRequest<void>(`/api/platform-admin/pilot-invitations/${id}`, {
      method: 'DELETE',
    }),
  listUsers: (
    q: string,
    opts?: { pageSize?: number; pageToken?: string; club?: string },
  ) => {
    const params = new URLSearchParams();
    params.set('pageSize', String(opts?.pageSize ?? 25));
    if (q) params.set('q', q);
    if (opts?.club) params.set('club', opts.club);
    if (opts?.pageToken) params.set('pageToken', opts.pageToken);
    return apiRequest<{ items: PlatformAdminUser[]; nextPageToken?: string }>(
      `/api/platform-admin/users?${params.toString()}`,
    );
  },
  appointAdmin: (id: string) =>
    apiRequest<{ userId: string; platformAdmin: boolean }>(
      `/api/platform-admin/users/${id}/platform-admin`,
      { method: 'PUT', body: {} },
    ),
};

export const trainerApi = {
  listTeams: () => apiRequest<{ items: TrainerTeam[] }>('/api/trainer/teams'),

  createTeam: (body: {
    clubName: string;
    teamSuffix?: string;
    sfvCategory: SfvCategory;
  }) => apiRequest<TrainerTeam>('/api/trainer/teams', { method: 'POST', body }),

  updateTeam: (
    teamId: string,
    body: {
      clubName?: string;
      teamSuffix?: string;
      sfvCategory?: SfvCategory;
    },
  ) =>
    apiRequest<TrainerTeam>(`/api/trainer/teams/${teamId}`, {
      method: 'PATCH',
      body,
    }),

  deleteTeam: (teamId: string) =>
    apiRequest<void>(`/api/trainer/teams/${teamId}`, { method: 'DELETE' }),

  addPlayer: (
    teamId: string,
    body: Omit<PrivatePlayer, 'id'>,
  ) =>
    apiRequest<PrivatePlayer>(`/api/trainer/teams/${teamId}/players`, {
      method: 'POST',
      body,
    }),

  updatePlayer: (
    teamId: string,
    playerId: string,
    body: Partial<Omit<PrivatePlayer, 'id'>>,
  ) =>
    apiRequest<PrivatePlayer>(
      `/api/trainer/teams/${teamId}/players/${playerId}`,
      { method: 'PATCH', body },
    ),

  deletePlayer: (teamId: string, playerId: string) =>
    apiRequest<void>(`/api/trainer/teams/${teamId}/players/${playerId}`, {
      method: 'DELETE',
    }),

  submitRegistrations: (
    eventId: string,
    body: {
      trainerName: string;
      trainerEmail: string;
      trainerPhone: string;
      teams: Array<{
        tournamentId: string;
        clubName: string;
        teamSuffix?: string;
        trainerName?: string;
        trainerEmail?: string;
        trainerPhone?: string;
      }>;
    },
  ) =>
    apiRequest<{ items: ApiRegistrationDto[] }>(
      `/api/events/${eventId}/registrations`,
      { method: 'POST', body },
    ),

  listRegistrations: () =>
    apiRequest<{ items: TrainerRegistrationEntryDto[] }>(
      '/api/trainer/registrations',
    ),

  getRegistration: (registrationId: string) =>
    apiRequest<TrainerRegistrationEntryDto>(
      `/api/trainer/registrations/${registrationId}`,
    ),

  cancelRegistration: (registrationId: string, policyAccepted: boolean) =>
    apiRequest<{ registration: ApiRegistrationDto; chargePercent: 0 | 50 | 100 }>(
      '/api/trainer/registrations/' + encodeURIComponent(registrationId) + '/cancellation',
      { method: 'POST', body: { policyAccepted } },
    ),

  updateCoach: (
    registrationId: string,
    body: { trainerName: string; trainerEmail: string; trainerPhone: string },
  ) =>
    apiRequest<ApiRegistrationDto>(
      `/api/trainer/registrations/${registrationId}`,
      { method: 'PATCH', body },
    ),

  replacePlayers: (registrationId: string, items: PrivatePlayer[]) =>
    apiRequest<ApiRegistrationDto>(
      `/api/trainer/registrations/${registrationId}/players`,
      { method: 'PUT', body: { items } },
    ),

  getReceipt: (registrationId: string) =>
    apiRequest<PaymentReceiptDto>(
      `/api/trainer/registrations/${registrationId}/receipt`,
    ),
};

export const organizerApi = {
  getRuleTemplates: (locale: 'de' = 'de') =>
    apiRequest<RuleTemplateCatalog>(
      `/api/organizer/rule-templates?locale=${locale}`,
    ),

  listEvents: () =>
    apiRequest<{ items: OrganizerEventSummaryDto[] }>('/api/organizer/events'),

  createEvent: (body: {
    name: string;
    clubName: string;
    regionalAssociation: SfvRegionalAssociation;
    venue: string;
    description?: string;
    contactEmail: string;
    tournamentDays: string[];
    dayStartTime?: string;
    dayEndTime?: string;
    defaultEntryFeeChf?: number;
  }) =>
    apiRequest<OrganizerEventDetailDto>('/api/organizer/events', {
      method: 'POST',
      body,
    }),

  getEvent: (eventId: string) =>
    apiRequest<OrganizerEventDetailDto>(`/api/organizer/events/${eventId}`),

  batchConfirmRegistrations: (eventId: string, registrationIds: string[]) =>
    apiRequest<BatchConfirmRegistrationsResultDto>(
      `/api/organizer/events/${eventId}/registrations`,
      { method: 'PATCH', body: { registrationIds } },
    ),

  updateEvent: (
    eventId: string,
    body: {
      name?: string;
      clubName?: string;
      regionalAssociation?: SfvRegionalAssociation;
      venue?: string;
      description?: string;
      contactEmail?: string;
      tournamentDays?: string[];
      dayStartTime?: string;
      dayEndTime?: string;
      defaultEntryFeeChf?: number | null;
      regulations?: EventRegulations;
    },
  ) =>
    apiRequest<OrganizerEventDetailDto>(`/api/organizer/events/${eventId}`, {
      method: 'PATCH',
      body,
    }),

  publishEvent: (
    eventId: string,
    registrationOpensAt: string,
    registrationClosesAt: string,
  ) =>
    apiRequest<OrganizerEventDetailDto>(
      `/api/organizer/events/${eventId}/publication`,
      { method: 'PUT', body: { registrationOpensAt, registrationClosesAt } },
    ),

  unpublishEvent: (eventId: string) =>
    apiRequest<void>(`/api/organizer/events/${eventId}/publication`, {
      method: 'DELETE',
    }),

  deleteEvent: (eventId: string) =>
    apiRequest<void>(`/api/organizer/events/${eventId}`, {
      method: 'DELETE',
    }),

  cancelEvent: (eventId: string, reason?: string) =>
    apiRequest<CancelEventResultDto>(
      `/api/organizer/events/${eventId}/cancellation`,
      { method: 'POST', body: reason ? { reason } : {} },
    ),

  inviteCoOrganizer: (eventId: string, email: string) =>
    apiRequest<OrganizerInvitationDto>(
      `/api/organizer/events/${eventId}/organizer-invitations`,
      { method: 'POST', body: { email } },
    ),

  revokeInvitation: (eventId: string, invitationId: string) =>
    apiRequest<void>(
      `/api/organizer/events/${eventId}/organizer-invitations/${invitationId}`,
      { method: 'DELETE' },
    ),

  removeOrganizer: (eventId: string, userId: string) =>
    apiRequest<void>(`/api/organizer/events/${eventId}/organizers/${userId}`, {
      method: 'DELETE',
    }),

  rotateDeskCredentials: (eventId: string) =>
    apiRequest<{ eventCode: string; password: string }>(
      `/api/organizer/events/${eventId}/desk-credentials`,
      { method: 'PUT' },
    ),

  listActivities: (
    eventId: string,
    category: 'ALL' | 'REGISTRATIONS' | 'CANCELLATIONS' | 'OPERATIONS' = 'ALL',
  ) =>
    apiRequest<{ items: ActivityLogEntry[] }>(
      `/api/organizer/events/${eventId}/activities?category=${category}`,
    ),

  purgePlayerLists: (eventId: string) =>
    apiRequest<void>(`/api/organizer/events/${eventId}/player-lists`, {
      method: 'DELETE',
    }),

  getSurvey: (eventId: string) =>
    apiRequest<OrganizerEventSurveyView>(
      `/api/organizer/events/${eventId}/survey`,
    ),

  updateSurveyConfig: (eventId: string, body: SurveyConfigInput) =>
    apiRequest<OrganizerEventSurveyView>(
      `/api/organizer/events/${eventId}/survey`,
      { method: 'PUT', body },
    ),

  sendSurveyInvitations: (eventId: string) =>
    apiRequest<{ survey: OrganizerEventSurveyView; failedDeliveryCount: number }>(
      `/api/organizer/events/${eventId}/survey/invitations`,
      { method: 'POST', body: {} },
    ),

  closeSurvey: (eventId: string) =>
    apiRequest<OrganizerEventSurveyView>(
      `/api/organizer/events/${eventId}/survey`,
      { method: 'PATCH', body: { status: 'CLOSED' } },
    ),

  purgeSurveyResponses: (eventId: string) =>
    apiRequest<void>(`/api/organizer/events/${eventId}/survey/responses`, {
      method: 'DELETE',
    }),

  getShiftPlan: (eventId: string) =>
    apiRequest<OrganizerEventShiftPlan>(
      `/api/organizer/events/${eventId}/shift-plan`,
    ),

  updateShiftPlan: (eventId: string, shiftSignupOpen: boolean) =>
    apiRequest<OrganizerEventShiftPlan>(
      `/api/organizer/events/${eventId}/shift-plan`,
      { method: 'PATCH', body: { shiftSignupOpen } },
    ),

  rotateShiftSignupToken: (eventId: string) =>
    apiRequest<{ shiftSignupToken: string }>(
      `/api/organizer/events/${eventId}/shift-plan/signup-token`,
      { method: 'PUT', body: {} },
    ),

  purgeShiftVolunteers: (eventId: string) =>
    apiRequest<void>(`/api/organizer/events/${eventId}/shift-plan/volunteers`, {
      method: 'DELETE',
    }),

  createShiftTask: (eventId: string, body: ShiftTaskInput) =>
    apiRequest<ShiftTask>(`/api/organizer/events/${eventId}/shift-tasks`, {
      method: 'POST',
      body,
    }),

  updateShiftTask: (eventId: string, taskId: string, body: UpdateShiftTaskInput) =>
    apiRequest<{ task: ShiftTask; notifiedCount: number }>(
      `/api/organizer/events/${eventId}/shift-tasks/${taskId}`,
      { method: 'PATCH', body },
    ),

  deleteShiftTask: (eventId: string, taskId: string, notifyVolunteers: boolean) =>
    apiRequest<void>(
      `/api/organizer/events/${eventId}/shift-tasks/${taskId}?notifyVolunteers=${notifyVolunteers ? 'true' : 'false'}`,
      { method: 'DELETE' },
    ),

  createShifts: (eventId: string, body: CreateShiftsInput) =>
    apiRequest<{ items: OrganizerShift[] }>(
      `/api/organizer/events/${eventId}/shifts`,
      { method: 'POST', body },
    ),

  updateShift: (eventId: string, shiftId: string, body: UpdateShiftInput) =>
    apiRequest<{ shift: OrganizerShift; notifiedCount: number }>(
      `/api/organizer/events/${eventId}/shifts/${shiftId}`,
      { method: 'PATCH', body },
    ),

  deleteShift: (eventId: string, shiftId: string, notifyVolunteers: boolean) =>
    apiRequest<void>(
      `/api/organizer/events/${eventId}/shifts/${shiftId}?notifyVolunteers=${notifyVolunteers ? 'true' : 'false'}`,
      { method: 'DELETE' },
    ),

  assignVolunteer: (
    eventId: string,
    shiftId: string,
    body: DirectAssignVolunteerInput,
  ) =>
    apiRequest<ShiftAssignment>(
      `/api/organizer/events/${eventId}/shifts/${shiftId}/assignments`,
      { method: 'POST', body },
    ),

  removeVolunteerAssignment: (
    eventId: string,
    assignmentId: string,
    notifyVolunteer: boolean,
  ) =>
    apiRequest<void>(
      `/api/organizer/events/${eventId}/shift-assignments/${assignmentId}?notifyVolunteer=${notifyVolunteer ? 'true' : 'false'}`,
      { method: 'DELETE' },
    ),

  createTournament: (
    eventId: string,
    body: Omit<
      OrganizerTournamentDto,
      | 'id'
      | 'eventId'
      | 'confirmedTeamsCount'
      | 'pendingRegistrationsCount'
      | 'waitlistedRegistrationsCount'
      | 'schedulePublished'
      | 'registrationOpen'
      | 'registrationStatus'
      | 'activeRoundIndex'
      | 'teams'
      | 'groups'
      | 'matches'
    >,
  ) =>
    apiRequest<OrganizerTournamentDto>(
      `/api/organizer/events/${eventId}/tournaments`,
      { method: 'POST', body },
    ),

  updateTournament: (
    tournamentId: string,
    body: Partial<
      Pick<
        OrganizerTournamentDto,
        | 'customName'
        | 'strengthLevels'
        | 'date'
        | 'startTime'
        | 'maxTeams'
        | 'groupCount'
        | 'fieldCount'
        | 'playersOnPitch'
        | 'maxSquadSize'
        | 'withReferee'
        | 'playingMode'
        | 'includeLowerPlacementGames'
        | 'playTimeMinutes'
        | 'pauseMinutes'
        | 'tiebreakers'
        | 'showScoresPublicly'
        | 'playerListRequired'
        | 'registrationOpen'
        | 'rules'
      >
    > & { entryFeeChf?: number | null },
  ) =>
    apiRequest<OrganizerTournamentDto>(
      `/api/organizer/tournaments/${tournamentId}`,
      { method: 'PATCH', body },
    ),

  deleteTournament: (tournamentId: string) =>
    apiRequest<void>(`/api/organizer/tournaments/${tournamentId}`, {
      method: 'DELETE',
    }),

  cancelTournament: (tournamentId: string, reason?: string) =>
    apiRequest<CancelTournamentResultDto>(
      `/api/organizer/tournaments/${tournamentId}/cancellation`,
      { method: 'POST', body: reason ? { reason } : {} },
    ),

  listRegistrations: (tournamentId: string) =>
    apiRequest<{ items: ApiRegistrationDto[] }>(
      `/api/organizer/tournaments/${tournamentId}/registrations`,
    ),

  addManualRegistration: (
    tournamentId: string,
    body: {
      clubName: string;
      teamSuffix?: string;
      trainerName?: string;
      trainerEmail?: string;
      trainerPhone?: string;
      status: 'PENDING' | 'CONFIRMED' | 'PAID' | 'WAITLISTED';
    },
  ) =>
    apiRequest<ApiRegistrationDto>(
      `/api/organizer/tournaments/${tournamentId}/registrations`,
      { method: 'POST', body },
    ),

  updateRegistration: (
    registrationId: string,
    body: {
      status?: TeamRegistrationStatus;
      trainerName?: string;
      trainerEmail?: string;
      trainerPhone?: string;
      refundProcessed?: boolean;
    },
  ) =>
    apiRequest<ApiRegistrationDto>(
      `/api/organizer/registrations/${registrationId}`,
      { method: 'PATCH', body },
    ),

  replaceRegistrationPlayers: (
    registrationId: string,
    items: PrivatePlayer[],
  ) =>
    apiRequest<ApiRegistrationDto>(
      `/api/organizer/registrations/${registrationId}/players`,
      { method: 'PUT', body: { items } },
    ),

  generateSchedule: (tournamentId: string) =>
    apiRequest<OrganizerTournamentDto>(
      `/api/organizer/tournaments/${tournamentId}/schedule`,
      { method: 'PUT' },
    ),

  replaceGroups: (
    tournamentId: string,
    items: Array<Pick<Group, 'id' | 'name' | 'teamIds'>>,
  ) =>
    apiRequest<OrganizerTournamentDto>(
      `/api/organizer/tournaments/${tournamentId}/groups`,
      { method: 'PUT', body: { items } },
    ),

  updateGroupOrder: (
    tournamentId: string,
    groupId: string,
    manualRankOrder: string[],
  ) =>
    apiRequest<OrganizerTournamentDto>(
      `/api/organizer/tournaments/${tournamentId}/groups/${groupId}`,
      { method: 'PATCH', body: { manualRankOrder } },
    ),

  publishSchedule: (tournamentId: string) =>
    apiRequest<OrganizerTournamentDto>(
      `/api/organizer/tournaments/${tournamentId}/schedule/publication`,
      { method: 'PUT' },
    ),

  overrideMatch: (
    tournamentId: string,
    matchId: string,
    body: {
      status?: MatchStatus;
      regularScore?: ScorePair;
      penaltyScore?: ScorePair | null;
      forfeitedSide?: 'HOME' | 'AWAY';
    },
  ) =>
    apiRequest<OrganizerTournamentDto>(
      `/api/organizer/tournaments/${tournamentId}/matches/${matchId}`,
      { method: 'PATCH', body },
    ),
};

export const deskApi = {
  login: (body: { eventCode: string; password: string }) =>
    apiRequest<{ eventId: string; eventName: string }>('/api/desk-sessions', {
      method: 'POST',
      body,
    }),

  logout: () =>
    apiRequest<void>('/api/desk-sessions/current', { method: 'DELETE' }),

  getEvent: async (): Promise<PublicEventSnapshotDto | null> => {
    try {
      return await apiRequest<PublicEventSnapshotDto>('/api/desk/event');
    } catch (err) {
      if (err instanceof HttpApiError && err.status === 401) return null;
      throw err;
    }
  },

  getTournament: (tournamentId: string) =>
    apiRequest<DeskTournamentViewDto>(`/api/desk/tournaments/${tournamentId}`),

  transitionRound: (
    tournamentId: string,
    roundIndex: number,
    status: 'LIVE' | 'COMPLETED',
  ) =>
    apiRequest<DeskTournamentViewDto>(
      `/api/desk/tournaments/${tournamentId}/rounds/${roundIndex}`,
      { method: 'PATCH', body: { status } },
    ),

  updateMatch: (
    tournamentId: string,
    matchId: string,
    body: {
      status?: 'LIVE' | 'FINISHED';
      regularScore?: ScorePair;
      penaltyScore?: ScorePair | null;
    },
  ) =>
    apiRequest<DeskTournamentViewDto>(
      `/api/desk/tournaments/${tournamentId}/matches/${matchId}`,
      { method: 'PATCH', body },
    ),

  getRosters: (tournamentId: string) =>
    apiRequest<DeskRostersDto>(`/api/desk/tournaments/${tournamentId}/rosters`),
};

export const surveyApi = {
  previewInvitation: (token: string) =>
    apiRequest<SurveyInvitationPreview>('/api/survey-invitation-previews', {
      method: 'POST',
      body: { token },
    }),

  submitResponse: (body: SubmitSurveyResponseInputDto) =>
    apiRequest<{ submitted: true }>('/api/survey-responses', {
      method: 'POST',
      body,
    }),
};

export const volunteerApi = {
  getShiftBoard: (token: string) =>
    apiRequest<VolunteerShiftBoard>('/api/volunteer-shift-boards', {
      method: 'POST',
      body: { token },
    }),

  submitSignup: (body: VolunteerSignupInput) =>
    apiRequest<VolunteerSignupResult>('/api/volunteer-signups', {
      method: 'POST',
      body,
    }),

  verifySignup: (token: string) =>
    apiRequest<VolunteerVerificationResult>('/api/volunteer-signup-verifications', {
      method: 'POST',
      body: { token },
    }),

  getPersonalShifts: (token: string) =>
    apiRequest<VolunteerPersonalShiftsView>('/api/volunteer-personal-shifts', {
      method: 'POST',
      body: { token },
    }),

  confirmPersonalShift: (token: string, assignmentId: string) =>
    apiRequest<VolunteerPersonalShiftsView>(
      '/api/volunteer-personal-shifts/confirmations',
      { method: 'POST', body: { token, assignmentId } },
    ),

  listMyShifts: () =>
    apiRequest<{ items: VolunteerPersonalShiftsView[] }>('/api/users/me/shifts'),

  confirmMyShift: (assignmentId: string) =>
    apiRequest<VolunteerPersonalShiftItem>(`/api/users/me/shifts/${assignmentId}`, {
      method: 'PATCH',
      body: { status: 'CONFIRMED' },
    }),
};

export interface OAuthAuthorizeRequestParams {
  clientId: string;
  redirectUri: string;
  responseType: 'code';
  codeChallenge: string;
  codeChallengeMethod: 'S256';
  scope?: string;
  state?: string;
  resource?: string;
}

export const oauthApi = {
  previewAuthorization: (body: OAuthAuthorizeRequestParams) =>
    apiRequest<OAuthAuthorizationPreviewDto>('/api/oauth/authorization-previews', {
      method: 'POST',
      body,
    }),

  submitAuthorization: (
    body: OAuthAuthorizeRequestParams & {
      decision: 'APPROVE' | 'DENY';
      approvedScopes?: OAuthScope[];
    },
  ) =>
    apiRequest<{ redirectUrl: string }>('/api/oauth/authorizations', {
      method: 'POST',
      body,
    }),

  listGrants: () =>
    apiRequest<{ items: OAuthGrantSummaryDto[] }>('/api/users/me/oauth-grants'),

  revokeGrant: (grantId: string) =>
    apiRequest<void>(`/api/users/me/oauth-grants/${encodeURIComponent(grantId)}`, {
      method: 'DELETE',
    }),
};
