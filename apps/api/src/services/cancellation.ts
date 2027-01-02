import {
  canCancelEvent,
  canCancelTournament,
  cancellationCharge,
  requiresCancellationPolicyConfirmation,
} from '@pitcheetah/shared';
import type { EventDoc, RegistrationDoc, TournamentDoc } from '../db/types.js';
import { verifiedContact } from '../db/types.js';
import { ApiError } from '../lib/errors.js';
import {
  buildEventCancellationEmail,
  buildTournamentCancellationEmail,
  escapeHtml,
} from './email.js';
import {
  buildOrganizerEventDetailDto,
  hasTournamentStarted,
  logEventActivity,
  syncTournamentFromRegistrations,
  toOrganizerTournamentDto,
  toRegistrationDto,
  type RouteDeps,
} from './domainSync.js';

const ACTIVE_CANCELLABLE_REG_STATUSES = new Set([
  'PENDING',
  'WAITLISTED',
  'CONFIRMED',
  'PAID',
]);

export async function cancelRegistration(
  deps: RouteDeps,
  reg: RegistrationDoc,
  policyAccepted: boolean,
) {
  const [event, tour] = await Promise.all([
    deps.db.events.findById(reg.eventId),
    deps.db.tournaments.findById(reg.tournamentId),
  ]);
  if (!event || !tour || tour.eventId !== event._id) {
    throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
  }

  let updated = reg;
  if (reg.status !== 'CANCELLED' || !reg.cancellation) {
    if (
      event.cancelled ||
      hasTournamentStarted(tour) ||
      ['LIVE', 'FINISHED', 'CANCELLED'].includes(tour.registrationStatus)
    ) {
      throw new ApiError(409, 'KICKOFF_LOCKED', 'Das Turnier ist für Annullierungen gesperrt.');
    }
    const now = new Date();
    const chargePercent = cancellationCharge(
      reg.status,
      tour.date,
      tour.startTime,
      now,
      event.registrationClosesAt,
    );
    if (chargePercent === null || (requiresCancellationPolicyConfirmation(reg.status) && !policyAccepted)) {
      throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Bitte prüfe den Status und die Annullierungsbedingungen.');
    }
    const refundRequired = reg.status === 'PAID' && chargePercent < 100;
    const saved = await deps.db.registrations.update(reg._id, {
      status: 'CANCELLED',
      updatedAt: now.toISOString(),
      cancellation: {
        previousStatus: reg.status,
        cancelledAt: now.toISOString(),
        cancelledBy: 'TRAINER',
        chargePercent,
        amountChf: Math.round((tour.entryFeeChf ?? 0) * chargePercent) / 100,
        ...(refundRequired ? { refundRequired: true, refundProcessed: false } : {}),
      },
    }, { status: reg.status, trainerEmail: reg.trainerEmail });
    if (!saved) throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Anmeldung wurde bereits geändert.');
    updated = saved;
  }

  const cancellation = updated.cancellation!;
  const result = { registration: toRegistrationDto(updated, event, tour), chargePercent: cancellation.chargePercent };
  if (cancellation.notified) return result;

  await syncTournamentFromRegistrations(deps.db, event, tour);
  if (event.published) {
    await deps.snapshots.publishEvent(event._id);
    await deps.snapshots.publishDirectory();
    if (tour.matches.length > 0) await deps.snapshots.publishTournament(tour._id);
  }
  const detail = reg.teamName + ' — ' + tour.customName + ' (' + event.name +
    '): Annullierung durch Trainer. Gebühr: ' + cancellation.chargePercent +
    '% (CHF ' + cancellation.amountChf.toFixed(2) + ').';
  const recipients = new Set(event.organizerEmails);
  if (event.contactEmailVerified) recipients.add(event.contactEmail);
  for (const to of recipients) {
    await deps.emailService.send({
      to, subject: 'Pitcheetah — Anmeldung annulliert', textContent: detail,
      htmlContent: `<p>${escapeHtml(detail)}</p>`,
    });
  }
  await logEventActivity(deps.db, {
    eventId: event._id, tournamentId: tour._id, type: 'CANCELLATION_RECEIVED',
    detail, emailSentTo: [...recipients].join(', '),
    actionLink: '/organizer/events/' + event._id + '/tournaments/' + tour._id,
  });
  await deps.db.registrations.update(reg._id, { cancellation: { ...cancellation, notified: true } });
  return result;
}

export async function cancelTournament(
  deps: RouteDeps,
  event: EventDoc,
  tour: TournamentDoc,
  rawReason?: string,
) {
  if (!canCancelTournament(event, tour)) {
    throw new ApiError(
      409,
      'INVALID_STATE_TRANSITION',
      'Dieses Turnier kann im aktuellen Status nicht abgesagt werden.',
    );
  }

  const nowIso = new Date().toISOString();
  const reason = rawReason?.trim() || undefined;

  const cancelledTour = (await deps.db.tournaments.update(tour._id, {
    cancelled: true,
    cancelledAt: nowIso,
    ...(reason ? { cancellationReason: reason } : {}),
    registrationOpen: false,
    registrationStatus: 'CANCELLED',
    updatedAt: nowIso,
  }))!;

  const allRegs = await deps.db.registrations.listByTournamentId(tour._id);
  const affectedByEmail = new Map<string, Array<{ teamName: string; paid: boolean }>>();
  let cancelledRegistrationsCount = 0;
  let refundsFlaggedCount = 0;

  for (const reg of allRegs) {
    if (!ACTIVE_CANCELLABLE_REG_STATUSES.has(reg.status)) continue;
    const wasPaid = reg.status === 'PAID';
    await deps.db.registrations.update(reg._id, {
      status: 'CANCELLED',
      updatedAt: nowIso,
      cancellation: {
        previousStatus: reg.status,
        cancelledAt: nowIso,
        cancelledBy: 'TOURNAMENT_CANCELLED',
        ...(reason ? { reason } : {}),
        chargePercent: 0,
        amountChf: 0,
        ...(wasPaid ? { refundRequired: true, refundProcessed: false } : {}),
        notified: true,
      },
    });
    cancelledRegistrationsCount++;
    if (wasPaid) refundsFlaggedCount++;

    const emailKey = reg.trainerEmail.trim().toLowerCase();
    const list = affectedByEmail.get(emailKey) ?? [];
    list.push({ teamName: reg.teamName, paid: wasPaid });
    affectedByEmail.set(emailKey, list);
  }

  const syncedTour = await syncTournamentFromRegistrations(deps.db, event, cancelledTour);

  const contactEmail = verifiedContact(event);
  const notifiedRecipients: string[] = [];
  for (const [to, teams] of affectedByEmail.entries()) {
    try {
      await deps.emailService.send(
        buildTournamentCancellationEmail({
          appBaseUrl: deps.config.APP_BASE_URL,
          to,
          eventName: event.name,
          clubName: event.clubName,
          contactEmail,
          tournamentName: tour.customName,
          teams,
          reason,
        }),
      );
      notifiedRecipients.push(to);
    } catch {
      // Best-effort per recipient so cancellation state stays consistent.
    }
  }

  const summaryParts = [
    `${tour.customName} abgesagt`,
    `${cancelledRegistrationsCount} Anmeldung(en) annulliert`,
  ];
  if (refundsFlaggedCount > 0) {
    summaryParts.push(`${refundsFlaggedCount} Rückzahlung(en) offen`);
  }
  if (reason) summaryParts.push(`Grund: ${reason}`);

  await logEventActivity(deps.db, {
    eventId: event._id,
    tournamentId: tour._id,
    type: 'TOURNAMENT_CANCELLED',
    detail: summaryParts.join(' · '),
    ...(notifiedRecipients.length > 0
      ? { emailSentTo: notifiedRecipients.join(', ') }
      : {}),
    actionLink: `/organizer/events/${event._id}/tournaments/${tour._id}`,
  });

  if (event.published) {
    await deps.snapshots.publishTournament(tour._id);
    await deps.snapshots.publishEvent(event._id);
    await deps.snapshots.publishDirectory();
  }

  return {
    tournament: toOrganizerTournamentDto(
      syncedTour,
      { pending: 0, waitlisted: 0 },
      event,
      deps.ruleTemplates,
    ),
    cancelledRegistrationsCount,
    refundsFlaggedCount,
    notifiedRecipientsCount: notifiedRecipients.length,
  };
}

export async function cancelEvent(
  deps: RouteDeps,
  event: EventDoc,
  rawReason?: string,
) {
  const tours = await deps.db.tournaments.listByEventId(event._id);
  if (!canCancelEvent(event, tours)) {
    throw new ApiError(
      409,
      'INVALID_STATE_TRANSITION',
      'Dieser Anlass kann im aktuellen Status nicht abgesagt werden.',
    );
  }

  const nowIso = new Date().toISOString();
  const reason = rawReason?.trim() || undefined;

  const updatedEvent = (await deps.db.events.update(event._id, {
    cancelled: true,
    cancelledAt: nowIso,
    ...(reason ? { cancellationReason: reason } : {}),
    updatedAt: nowIso,
  }))!;

  const affectedByEmail = new Map<
    string,
    Array<{ tournamentName: string; teamName: string; paid: boolean }>
  >();
  let cancelledTournamentsCount = 0;
  let cancelledRegistrationsCount = 0;
  let refundsFlaggedCount = 0;

  for (const tour of tours) {
    if (
      tour.cancelled ||
      tour.registrationStatus === 'CANCELLED' ||
      tour.registrationStatus === 'FINISHED'
    ) {
      continue;
    }
    const cancelledTour = (await deps.db.tournaments.update(tour._id, {
      cancelled: true,
      cancelledAt: nowIso,
      ...(reason ? { cancellationReason: reason } : {}),
      registrationOpen: false,
      registrationStatus: 'CANCELLED',
      updatedAt: nowIso,
    }))!;
    cancelledTournamentsCount++;

    const tourRegs = await deps.db.registrations.listByTournamentId(tour._id);
    for (const reg of tourRegs) {
      if (!ACTIVE_CANCELLABLE_REG_STATUSES.has(reg.status)) continue;
      const wasPaid = reg.status === 'PAID';
      await deps.db.registrations.update(reg._id, {
        status: 'CANCELLED',
        updatedAt: nowIso,
        cancellation: {
          previousStatus: reg.status,
          cancelledAt: nowIso,
          cancelledBy: 'EVENT_CANCELLED',
          ...(reason ? { reason } : {}),
          chargePercent: 0,
          amountChf: 0,
          ...(wasPaid ? { refundRequired: true, refundProcessed: false } : {}),
          notified: true,
        },
      });
      cancelledRegistrationsCount++;
      if (wasPaid) refundsFlaggedCount++;

      const emailKey = reg.trainerEmail.trim().toLowerCase();
      const list = affectedByEmail.get(emailKey) ?? [];
      list.push({
        tournamentName: tour.customName,
        teamName: reg.teamName,
        paid: wasPaid,
      });
      affectedByEmail.set(emailKey, list);
    }

    await syncTournamentFromRegistrations(deps.db, updatedEvent, cancelledTour);
  }

  const contactEmail = verifiedContact(updatedEvent);
  const notifiedRecipients: string[] = [];
  for (const [to, affectedTeams] of affectedByEmail.entries()) {
    try {
      await deps.emailService.send(
        buildEventCancellationEmail({
          appBaseUrl: deps.config.APP_BASE_URL,
          to,
          eventName: updatedEvent.name,
          clubName: updatedEvent.clubName,
          contactEmail,
          affectedTeams,
          reason,
        }),
      );
      notifiedRecipients.push(to);
    } catch {
      // Best-effort per recipient so cancellation state stays consistent.
    }
  }

  const summaryParts = [
    `${updatedEvent.name} abgesagt`,
    `${cancelledTournamentsCount} Turnier(e)`,
    `${cancelledRegistrationsCount} Anmeldung(en) annulliert`,
  ];
  if (refundsFlaggedCount > 0) {
    summaryParts.push(`${refundsFlaggedCount} Rückzahlung(en) offen`);
  }
  if (reason) summaryParts.push(`Grund: ${reason}`);

  await logEventActivity(deps.db, {
    eventId: updatedEvent._id,
    type: 'EVENT_CANCELLED',
    detail: summaryParts.join(' · '),
    ...(notifiedRecipients.length > 0
      ? { emailSentTo: notifiedRecipients.join(', ') }
      : {}),
    actionLink: `/organizer/events/${updatedEvent._id}`,
  });

  if (updatedEvent.published) {
    await deps.snapshots.publishEvent(updatedEvent._id);
    await deps.snapshots.publishDirectory();
  }

  return {
    event: await buildOrganizerEventDetailDto(
      deps.db,
      updatedEvent,
      deps.ruleTemplates,
    ),
    cancelledTournamentsCount,
    cancelledRegistrationsCount,
    refundsFlaggedCount,
    notifiedRecipientsCount: notifiedRecipients.length,
  };
}
