import { cancellationCharge, requiresCancellationPolicyConfirmation } from '@pitcheetah/shared';
import type { RegistrationDoc } from '../db/types.js';
import { ApiError } from '../lib/errors.js';
import { escapeHtml } from './email.js';
import {
  hasTournamentStarted, logEventActivity, syncTournamentFromRegistrations,
  toRegistrationDto, type RouteDeps,
} from './domainSync.js';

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
    if (hasTournamentStarted(tour) || ['LIVE', 'FINISHED', 'CANCELLED'].includes(tour.registrationStatus)) {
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
    const saved = await deps.db.registrations.update(reg._id, {
      status: 'CANCELLED',
      updatedAt: now.toISOString(),
      cancellation: {
        previousStatus: reg.status, cancelledAt: now.toISOString(), chargePercent,
        amountChf: Math.round((tour.entryFeeChf ?? 0) * chargePercent) / 100,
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
