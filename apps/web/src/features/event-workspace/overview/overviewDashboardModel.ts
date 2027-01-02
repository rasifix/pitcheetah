import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import { getEventDataPurgeDate } from '@pitcheetah/shared/domain/retention';
import { evaluateTournamentTimeGuidelines } from '@pitcheetah/shared/domain/schedule';
import type { TournamentTimeGuidelines } from '@pitcheetah/shared/domain/schedule';
import {
  checkSfvPlayerAge,
  isSfvPlayerBirthYearValid,
} from '@pitcheetah/shared/domain/sfv';
import type { OrganizerEventSurveyView } from '@pitcheetah/shared';
import type {
  ApiRegistrationDto,
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../../api/types';
import type { WorkspaceTab } from '../EventWorkspace';
import { findDuplicateJerseyNumbers } from '../../../components/domain/playerRoster';

export type EventLifecyclePhase =
  | 'DRAFT'
  | 'REGISTRATION_OPEN'
  | 'PRE_MATCHDAY'
  | 'MATCHDAY'
  | 'POST_EVENT'
  | 'CANCELLED';

export type ActionSeverity = 'urgent' | 'warning' | 'info' | 'success';

export type ActionTarget =
  | { type: 'section'; section: WorkspaceTab }
  | {
      type: 'tournament';
      tournamentId: string;
      tab: 'registrations' | 'players' | 'format' | 'schedule' | 'matchday';
    }
  | { type: 'desk' };

export type ActionKind =
  | 'CONTACT_UNVERIFIED'
  | 'UNSCHEDULED_TOURNAMENTS'
  | 'GUIDELINE_WARNINGS'
  | 'READY_TO_PUBLISH'
  | 'LIVE_TOURNAMENTS'
  | 'PENDING_REGISTRATIONS'
  | 'UNPUBLISHED_SCHEDULES'
  | 'MISSING_ROSTERS'
  | 'ROSTER_WARNINGS'
  | 'UNPAID_TEAMS'
  | 'UNDERFILLED_BEFORE_DEADLINE'
  | 'UNDERFILLED_AFTER_DEADLINE'
  | 'UNVERIFIED_COACHES'
  | 'SURVEY_READY_TO_SEND'
  | 'SURVEY_OPEN'
  | 'SURVEY_EXPORT'
  | 'POST_EVENT_PURGE_ROSTERS'
  | 'OPEN_REFUNDS';

export interface DashboardActionItem {
  id: string;
  kind: ActionKind;
  severity: ActionSeverity;
  count: number;
  amountChf?: number;
  daysRemaining?: number;
  extraCount?: number;
  dateIso?: string;
  tournamentIds: string[];
  target?: ActionTarget;
}

export interface TournamentReadinessRow {
  tournament: OrganizerTournamentDto;
  scheduled: boolean;
  guidelines: TournamentTimeGuidelines;
  confirmedCount: number;
  maxTeams: number;
  pendingCount: number;
  waitlistedCount: number;
  hasEntryFee: boolean;
  paidCount: number;
  unpaidCount: number;
  unpaidChf: number;
  rosterRequired: boolean;
  rosterSubmittedCount: number;
  rosterMissingCount: number;
  rosterWarningCount: number;
  unverifiedCoachCount: number;
  openRefundsCount: number;
}

export interface OverviewKpis {
  confirmedTeams: number;
  totalMaxTeams: number;
  pendingCount: number;
  waitlistedCount: number;
  hasEntryFees: boolean;
  unpaidCount: number;
  unpaidAmountChf: number;
  hasRequiredRosters: boolean;
  rostersPurged: boolean;
  submittedRosters: number;
  requiredRosters: number;
  rosterIssueTeams: number;
  scheduledCount: number;
  publishedSchedulesCount: number;
  activeTournamentsCount: number;
  liveTournamentsCount: number;
  daysUntilDeadline: number | null;
}

export interface EventOverviewDashboard {
  phase: EventLifecyclePhase;
  kpis: OverviewKpis;
  actionItems: DashboardActionItem[];
  rows: TournamentReadinessRow[];
}

const SEVERITY_ORDER: Record<ActionSeverity, number> = {
  urgent: 0,
  warning: 1,
  info: 2,
  success: 3,
};

function computeDaysUntil(targetIso: string | undefined, nowMs: number): number | null {
  if (!targetIso) return null;
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) return null;
  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) return 0;
  return Math.ceil(diffMs / (24 * 60 * 60 * 1000));
}

function hasRosterIssues(
  reg: ApiRegistrationDto,
  tournament: OrganizerTournamentDto,
  fallbackDate: string,
): boolean {
  if (findDuplicateJerseyNumbers(reg.players).length > 0) return true;
  const refDate = tournament.date || fallbackDate;
  return reg.players.some(
    (player) =>
      !isSfvPlayerBirthYearValid(
        checkSfvPlayerAge(tournament.sfvCategory, player.dateOfBirth, refDate),
      ),
  );
}

export function deriveEventLifecyclePhase(
  event: OrganizerEventDetailDto,
  nowMs: number,
): EventLifecyclePhase {
  if (event.cancelled) return 'CANCELLED';
  if (!event.published) return 'DRAFT';
  const active = event.tournaments.filter(
    (t) => t.registrationStatus !== 'CANCELLED',
  );
  if (
    active.length > 0 &&
    active.every((t) => t.registrationStatus === 'FINISHED')
  ) {
    return 'POST_EVENT';
  }
  if (active.some((t) => t.registrationStatus === 'LIVE')) {
    return 'MATCHDAY';
  }
  if (event.registrationClosesAt) {
    const closesMs = Date.parse(event.registrationClosesAt);
    if (!Number.isNaN(closesMs) && nowMs < closesMs) {
      return 'REGISTRATION_OPEN';
    }
  }
  return 'PRE_MATCHDAY';
}

export function buildEventOverviewDashboard(params: {
  event: OrganizerEventDetailDto;
  registrationsByTournament: Record<string, ApiRegistrationDto[] | undefined>;
  survey?: OrganizerEventSurveyView;
  nowMs?: number;
}): EventOverviewDashboard {
  const { event, registrationsByTournament, survey } = params;
  const nowMs = params.nowMs ?? Date.now();
  const phase = deriveEventLifecyclePhase(event, nowMs);
  const rostersPurged = Boolean(event.playerListsPurgedAt);
  const registrationClosesMs = event.registrationClosesAt
    ? Date.parse(event.registrationClosesAt)
    : Number.NaN;
  const isBeforeRegistrationEnd =
    !Number.isNaN(registrationClosesMs) && nowMs < registrationClosesMs;

  const rows: TournamentReadinessRow[] = event.tournaments.map((tournament) => {
    const scheduled = isTournamentScheduled(tournament);
    const guidelines = evaluateTournamentTimeGuidelines(tournament);
    const loadedRegs = registrationsByTournament[tournament.id];
    const activeRegs = loadedRegs
      ? loadedRegs.filter((r) => r.status === 'CONFIRMED' || r.status === 'PAID')
      : [];
    const confirmedCount = loadedRegs
      ? activeRegs.length
      : tournament.confirmedTeamsCount;
    const pendingCount = loadedRegs
      ? loadedRegs.filter((r) => r.status === 'PENDING').length
      : (tournament.pendingRegistrationsCount ?? 0);
    const waitlistedCount = loadedRegs
      ? loadedRegs.filter((r) => r.status === 'WAITLISTED').length
      : (tournament.waitlistedRegistrationsCount ?? 0);

    const hasEntryFee =
      typeof tournament.entryFeeChf === 'number' && tournament.entryFeeChf > 0;
    const paidCount = activeRegs.filter((r) => r.status === 'PAID').length;
    const unpaidCount = hasEntryFee
      ? activeRegs.filter((r) => r.status === 'CONFIRMED').length
      : 0;
    const unpaidChf = unpaidCount * (tournament.entryFeeChf ?? 0);

    const rosterRequired = tournament.playerListRequired && !rostersPurged;
    let rosterSubmittedCount = 0;
    let rosterMissingCount = 0;
    let rosterWarningCount = 0;
    if (rosterRequired && loadedRegs) {
      for (const reg of activeRegs) {
        if (reg.players.length === 0) {
          if (!isBeforeRegistrationEnd) {
            rosterMissingCount += 1;
          }
        } else {
          rosterSubmittedCount += 1;
          if (hasRosterIssues(reg, tournament, event.startDate)) {
            rosterWarningCount += 1;
          }
        }
      }
    }

    const unverifiedCoachCount = activeRegs.filter(
      (r) => !r.trainerEmailVerified,
    ).length;
    const openRefundsCount = loadedRegs
      ? loadedRegs.filter(
          (r) =>
            r.status === 'CANCELLED' &&
            r.refundRequired === true &&
            !r.refundProcessed,
        ).length
      : 0;

    return {
      tournament,
      scheduled,
      guidelines,
      confirmedCount,
      maxTeams: tournament.maxTeams,
      pendingCount,
      waitlistedCount,
      hasEntryFee,
      paidCount,
      unpaidCount,
      unpaidChf,
      rosterRequired,
      rosterSubmittedCount,
      rosterMissingCount,
      rosterWarningCount,
      unverifiedCoachCount,
      openRefundsCount,
    };
  });

  const activeRows = rows.filter(
    (r) => r.tournament.registrationStatus !== 'CANCELLED',
  );

  const kpis: OverviewKpis = {
    confirmedTeams: activeRows.reduce((sum, r) => sum + r.confirmedCount, 0),
    totalMaxTeams: activeRows.reduce((sum, r) => sum + r.maxTeams, 0),
    pendingCount: activeRows.reduce((sum, r) => sum + r.pendingCount, 0),
    waitlistedCount: activeRows.reduce((sum, r) => sum + r.waitlistedCount, 0),
    hasEntryFees: activeRows.some((r) => r.hasEntryFee),
    unpaidCount: activeRows.reduce((sum, r) => sum + r.unpaidCount, 0),
    unpaidAmountChf: activeRows.reduce((sum, r) => sum + r.unpaidChf, 0),
    hasRequiredRosters: activeRows.some((r) => r.tournament.playerListRequired),
    rostersPurged,
    submittedRosters: activeRows.reduce((sum, r) => sum + r.rosterSubmittedCount, 0),
    requiredRosters: activeRows.reduce(
      (sum, r) => sum + (r.rosterRequired ? r.confirmedCount : 0),
      0,
    ),
    rosterIssueTeams: activeRows.reduce(
      (sum, r) => sum + r.rosterMissingCount + r.rosterWarningCount,
      0,
    ),
    scheduledCount: activeRows.filter((r) => r.scheduled).length,
    publishedSchedulesCount: activeRows.filter(
      (r) => r.tournament.schedulePublished,
    ).length,
    activeTournamentsCount: activeRows.length,
    liveTournamentsCount: activeRows.filter(
      (r) => r.tournament.registrationStatus === 'LIVE',
    ).length,
    daysUntilDeadline: computeDaysUntil(event.registrationClosesAt, nowMs),
  };

  const actionItems: DashboardActionItem[] = [];

  const openRefundRows = rows.filter((r) => r.openRefundsCount > 0);
  const totalOpenRefunds = openRefundRows.reduce(
    (sum, r) => sum + r.openRefundsCount,
    0,
  );
  if (totalOpenRefunds > 0) {
    actionItems.push({
      id: 'open-refunds',
      kind: 'OPEN_REFUNDS',
      severity: 'urgent',
      count: totalOpenRefunds,
      tournamentIds: openRefundRows.map((r) => r.tournament.id),
      target: {
        type: 'tournament',
        tournamentId: openRefundRows[0].tournament.id,
        tab: 'registrations',
      },
    });
  }

  if (phase === 'CANCELLED') {
    actionItems.sort(
      (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
    );
    return {
      phase,
      kpis,
      actionItems,
      rows,
    };
  }

  if (!event.contactEmailVerified) {
    actionItems.push({
      id: 'contact-unverified',
      kind: 'CONTACT_UNVERIFIED',
      severity: 'urgent',
      count: 1,
      tournamentIds: [],
      target: { type: 'section', section: 'settings' },
    });
  }

  const unscheduledRows = activeRows.filter((r) => !r.scheduled);
  if (unscheduledRows.length > 0) {
    actionItems.push({
      id: 'unscheduled',
      kind: 'UNSCHEDULED_TOURNAMENTS',
      severity: phase === 'DRAFT' ? 'warning' : 'urgent',
      count: unscheduledRows.length,
      tournamentIds: unscheduledRows.map((r) => r.tournament.id),
      target: { type: 'section', section: 'planner' },
    });
  }

  const guidelineRows = activeRows.filter((r) => r.guidelines.hasWarning);
  if (guidelineRows.length > 0 && phase !== 'POST_EVENT') {
    actionItems.push({
      id: 'guidelines',
      kind: 'GUIDELINE_WARNINGS',
      severity: 'warning',
      count: guidelineRows.length,
      tournamentIds: guidelineRows.map((r) => r.tournament.id),
      target: {
        type: 'tournament',
        tournamentId: guidelineRows[0].tournament.id,
        tab: 'format',
      },
    });
  }

  if (phase === 'DRAFT') {
    if (
      event.contactEmailVerified &&
      activeRows.length > 0 &&
      unscheduledRows.length === 0 &&
      guidelineRows.length === 0
    ) {
      actionItems.push({
        id: 'ready-to-publish',
        kind: 'READY_TO_PUBLISH',
        severity: 'success',
        count: activeRows.length,
        tournamentIds: [],
      });
    }
  } else {
    const liveRows = activeRows.filter(
      (r) => r.tournament.registrationStatus === 'LIVE',
    );
    if (liveRows.length > 0) {
      actionItems.push({
        id: 'live-tournaments',
        kind: 'LIVE_TOURNAMENTS',
        severity: 'urgent',
        count: liveRows.length,
        tournamentIds: liveRows.map((r) => r.tournament.id),
        target: {
          type: 'tournament',
          tournamentId: liveRows[0].tournament.id,
          tab: 'matchday',
        },
      });
    }

    if (kpis.pendingCount > 0 && phase !== 'POST_EVENT') {
      actionItems.push({
        id: 'pending-registrations',
        kind: 'PENDING_REGISTRATIONS',
        severity: 'urgent',
        count: kpis.pendingCount,
        tournamentIds: activeRows
          .filter((r) => r.pendingCount > 0)
          .map((r) => r.tournament.id),
        target: { type: 'section', section: 'registrations' },
      });
    }

    const unpublishedScheduleRows = activeRows.filter(
      (r) =>
        !r.tournament.schedulePublished &&
        r.tournament.registrationStatus !== 'FINISHED',
    );
    if (
      unpublishedScheduleRows.length > 0 &&
      (phase === 'PRE_MATCHDAY' ||
        phase === 'MATCHDAY' ||
        unpublishedScheduleRows.some((r) => r.confirmedCount >= r.maxTeams))
    ) {
      actionItems.push({
        id: 'unpublished-schedules',
        kind: 'UNPUBLISHED_SCHEDULES',
        severity: phase === 'REGISTRATION_OPEN' ? 'info' : 'urgent',
        count: unpublishedScheduleRows.length,
        tournamentIds: unpublishedScheduleRows.map((r) => r.tournament.id),
        target: {
          type: 'tournament',
          tournamentId: unpublishedScheduleRows[0].tournament.id,
          tab: 'schedule',
        },
      });
    }

    const missingRosterRows = activeRows.filter((r) => r.rosterMissingCount > 0);
    const totalMissingRosters = missingRosterRows.reduce(
      (sum, r) => sum + r.rosterMissingCount,
      0,
    );
    if (
      totalMissingRosters > 0 &&
      !isBeforeRegistrationEnd &&
      phase !== 'POST_EVENT'
    ) {
      actionItems.push({
        id: 'missing-rosters',
        kind: 'MISSING_ROSTERS',
        severity: 'urgent',
        count: totalMissingRosters,
        tournamentIds: missingRosterRows.map((r) => r.tournament.id),
        target: {
          type: 'tournament',
          tournamentId: missingRosterRows[0].tournament.id,
          tab: 'players',
        },
      });
    }

    const warningRosterRows = activeRows.filter((r) => r.rosterWarningCount > 0);
    const totalWarningRosters = warningRosterRows.reduce(
      (sum, r) => sum + r.rosterWarningCount,
      0,
    );
    if (totalWarningRosters > 0 && phase !== 'POST_EVENT') {
      actionItems.push({
        id: 'roster-warnings',
        kind: 'ROSTER_WARNINGS',
        severity: 'warning',
        count: totalWarningRosters,
        tournamentIds: warningRosterRows.map((r) => r.tournament.id),
        target: {
          type: 'tournament',
          tournamentId: warningRosterRows[0].tournament.id,
          tab: 'players',
        },
      });
    }

    const unpaidRows = activeRows.filter((r) => r.unpaidCount > 0);
    if (kpis.unpaidCount > 0) {
      actionItems.push({
        id: 'unpaid-teams',
        kind: 'UNPAID_TEAMS',
        severity: phase === 'PRE_MATCHDAY' || phase === 'MATCHDAY' ? 'urgent' : 'warning',
        count: kpis.unpaidCount,
        amountChf: kpis.unpaidAmountChf,
        tournamentIds: unpaidRows.map((r) => r.tournament.id),
        target: {
          type: 'tournament',
          tournamentId: unpaidRows[0].tournament.id,
          tab: 'registrations',
        },
      });
    }

    const underfilledRows = activeRows.filter(
      (r) =>
        r.confirmedCount < r.maxTeams &&
        r.tournament.registrationStatus !== 'FINISHED',
    );
    if (underfilledRows.length > 0 && phase === 'REGISTRATION_OPEN') {
      actionItems.push({
        id: 'underfilled-before-deadline',
        kind: 'UNDERFILLED_BEFORE_DEADLINE',
        severity:
          kpis.daysUntilDeadline !== null && kpis.daysUntilDeadline <= 7
            ? 'warning'
            : 'info',
        count: underfilledRows.length,
        daysRemaining: kpis.daysUntilDeadline ?? undefined,
        tournamentIds: underfilledRows.map((r) => r.tournament.id),
        target: { type: 'section', section: 'settings' },
      });
    } else if (underfilledRows.length > 0 && phase === 'PRE_MATCHDAY') {
      actionItems.push({
        id: 'underfilled-after-deadline',
        kind: 'UNDERFILLED_AFTER_DEADLINE',
        severity: 'warning',
        count: underfilledRows.length,
        tournamentIds: underfilledRows.map((r) => r.tournament.id),
        target: {
          type: 'tournament',
          tournamentId: underfilledRows[0].tournament.id,
          tab: 'registrations',
        },
      });
    }

    const unverifiedCoachRows = activeRows.filter(
      (r) => r.unverifiedCoachCount > 0,
    );
    const totalUnverifiedCoaches = unverifiedCoachRows.reduce(
      (sum, r) => sum + r.unverifiedCoachCount,
      0,
    );
    if (totalUnverifiedCoaches > 0 && phase !== 'POST_EVENT') {
      actionItems.push({
        id: 'unverified-coaches',
        kind: 'UNVERIFIED_COACHES',
        severity: 'info',
        count: totalUnverifiedCoaches,
        tournamentIds: unverifiedCoachRows.map((r) => r.tournament.id),
        target: {
          type: 'tournament',
          tournamentId: unverifiedCoachRows[0].tournament.id,
          tab: 'registrations',
        },
      });
    }

    if (phase === 'POST_EVENT') {
      if (survey?.status === 'DRAFT' && survey.eligibility.canSend) {
        actionItems.push({
          id: 'survey-ready',
          kind: 'SURVEY_READY_TO_SEND',
          severity: 'urgent',
          count: survey.eligibility.eligibleCoachCount,
          tournamentIds: [],
          target: { type: 'section', section: 'survey' },
        });
      } else if (survey?.status === 'OPEN' && !survey.purgedAt) {
        actionItems.push({
          id: 'survey-open',
          kind: 'SURVEY_OPEN',
          severity: 'info',
          count: survey.submittedCount,
          extraCount: survey.invitedCount,
          tournamentIds: [],
          target: { type: 'section', section: 'survey' },
        });
      } else if (survey?.status === 'CLOSED' && !survey.purgedAt) {
        actionItems.push({
          id: 'survey-export',
          kind: 'SURVEY_EXPORT',
          severity: 'info',
          count: survey.submittedCount,
          tournamentIds: [],
          target: { type: 'section', section: 'survey' },
        });
      }

      const rosterTour = activeRows.find((r) => r.tournament.playerListRequired);
      if (rosterTour && !rostersPurged) {
        actionItems.push({
          id: 'post-event-purge-rosters',
          kind: 'POST_EVENT_PURGE_ROSTERS',
          severity: 'info',
          count: 1,
          dateIso: getEventDataPurgeDate(event.endDate) ?? undefined,
          tournamentIds: [rosterTour.tournament.id],
          target: {
            type: 'tournament',
            tournamentId: rosterTour.tournament.id,
            tab: 'players',
          },
        });
      }
    }
  }

  actionItems.sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  );

  return {
    phase,
    kpis,
    actionItems,
    rows,
  };
}
