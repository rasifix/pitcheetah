import type {
  EmailVerificationPurpose,
  ShiftContact,
} from '@pitcheetah/shared';
import { buildShiftIcs, formatShiftIcsFilename } from '@pitcheetah/shared';

export interface OutgoingEmailAttachment {
  name: string;
  contentBase64: string;
}

export interface OutgoingEmail {
  to: string;
  subject: string;
  textContent: string;
  htmlContent: string;
  attachments?: OutgoingEmailAttachment[];
  /** Captured metadata in dev/test mode to inspect links/tokens cleanly */
  meta?: Record<string, string>;
}

export interface EmailService {
  send(mail: OutgoingEmail): Promise<void>;
}

export class BrevoEmailService implements EmailService {
  private readonly apiKey: string;
  private readonly senderEmail: string;
  private readonly senderName: string;

  constructor(opts: {
    apiKey: string;
    senderEmail: string;
    senderName: string;
  }) {
    this.apiKey = opts.apiKey;
    this.senderEmail = opts.senderEmail;
    this.senderName = opts.senderName;
  }

  async send(mail: OutgoingEmail): Promise<void> {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': this.apiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: this.senderName,
          email: this.senderEmail,
        },
        to: [{ email: mail.to }],
        subject: mail.subject,
        textContent: mail.textContent,
        htmlContent: mail.htmlContent,
        ...(mail.attachments && mail.attachments.length > 0
          ? {
              attachment: mail.attachments.map((att) => ({
                name: att.name,
                content: att.contentBase64,
              })),
            }
          : {}),
      }),
    }).catch(() => {
      throw new Error('Brevo email dispatch failed (network error).');
    });

    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      throw new Error(`Brevo email dispatch failed (HTTP ${response.status}).`);
    }
  }
}

export class MemoryEmailService implements EmailService {
  readonly sent: OutgoingEmail[] = [];
  private readonly logToConsole: boolean;

  constructor(logToConsole = false) {
    this.logToConsole = logToConsole;
  }

  async send(mail: OutgoingEmail): Promise<void> {
    this.sent.push(mail);
    if (this.logToConsole) {
      console.info(
        `[pitcheetah-email] To: ${mail.to} | Subject: ${mail.subject} | ${mail.textContent}`,
      );
    }
  }
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sanitizeSubject(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export function buildVerificationEmail(opts: {
  appBaseUrl: string;
  to: string;
  token: string;
  purpose: EmailVerificationPurpose;
  recipientName?: string;
  contextName?: string;
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/verify-email#token=${encodeURIComponent(opts.token)}`;
  const safeLink = escapeHtml(link);
  const safeToken = escapeHtml(opts.token);

  if (opts.purpose === 'EVENT_CONTACT') {
    const eventLabel = opts.contextName ?? 'deinen Anlass';
    return {
      to: opts.to,
      subject: sanitizeSubject(
        `Pitcheetah — Kontakt-E-Mail für ${eventLabel} bestätigen`,
      ),
      textContent: `Bitte bestätige diese E-Mail-Adresse als offizielle OK-Kontaktadresse für ${eventLabel}.\nLink: ${link}\nBestätigungscode: ${opts.token}`,
      htmlContent: `<p>Bitte bestätige diese E-Mail-Adresse als offizielle OK-Kontaktadresse für <strong>${escapeHtml(eventLabel)}</strong>:</p><p><a href="${safeLink}">E-Mail-Adresse bestätigen</a></p><p>Oder gib diesen Bestätigungscode direkt in Pitcheetah ein: <code>${safeToken}</code></p>`,
      meta: { token: opts.token, purpose: opts.purpose, link },
    };
  }

  if (opts.purpose === 'TEAM_COACH') {
    const teamLabel = opts.contextName ?? 'ein Team';
    return {
      to: opts.to,
      subject: sanitizeSubject(
        `Pitcheetah — Bestätigung als Teamverantwortliche/r (${teamLabel})`,
      ),
      textContent: `Du wurdest bei Pitcheetah als Teamverantwortliche/r für ${teamLabel} eingetragen. Bitte bestätige deine E-Mail-Adresse.\nLink: ${link}\nBestätigungscode: ${opts.token}`,
      htmlContent: `<p>Du wurdest bei Pitcheetah als Teamverantwortliche/r für <strong>${escapeHtml(teamLabel)}</strong> eingetragen.</p><p><a href="${safeLink}">E-Mail-Adresse bestätigen</a></p><p>Oder gib diesen Bestätigungscode direkt in Pitcheetah ein: <code>${safeToken}</code></p>`,
      meta: { token: opts.token, purpose: opts.purpose, link },
    };
  }

  const greeting = opts.recipientName ? `Hallo ${opts.recipientName},` : 'Hallo,';
  return {
    to: opts.to,
    subject: 'Pitcheetah — Bitte bestätige deine E-Mail-Adresse',
    textContent: `${greeting}\n\nWillkommen bei Pitcheetah! Bitte bestätige deine E-Mail-Adresse über folgenden Link (24h gültig):\n${link}\n\nOder gib diesen Bestätigungscode direkt in Pitcheetah ein:\nBestätigungscode: ${opts.token}`,
    htmlContent: `<p>${escapeHtml(greeting)}</p><p>Willkommen bei Pitcheetah! Bitte bestätige deine E-Mail-Adresse (24h gültig):</p><p><a href="${safeLink}">E-Mail-Adresse bestätigen</a></p><p>Oder gib diesen Bestätigungscode direkt in Pitcheetah ein: <code>${safeToken}</code></p>`,
    meta: { token: opts.token, purpose: opts.purpose, link },
  };
}

export function buildPilotInvitationEmail(opts: {
  appBaseUrl: string;
  to: string;
  token: string;
  expiresAt: string;
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/pilot-invitations#token=${encodeURIComponent(opts.token)}`;
  const expiry = new Date(opts.expiresAt).toLocaleString('de-CH', { timeZone: 'Europe/Zurich' });
  return {
    to: opts.to,
    subject: 'Pitcheetah — Einladung zum Pilotzugang',
    textContent: `Du wurdest zum Pitcheetah-Pilot eingeladen. Mit dieser Einladung kannst du ein Konto erstellen oder dich anmelden und anschliessend eigene Turniere organisieren. Sie gibt dir keinen Zugriff auf bestehende Anlässe oder Platform-Admin-Funktionen. Die Einladung läuft ab am ${expiry}.\n\nEinladung öffnen: ${link}`,
    htmlContent: `<p>Du wurdest zum Pitcheetah-Pilot eingeladen.</p><p>Mit dieser Einladung kannst du ein Konto erstellen oder dich anmelden und anschliessend eigene Turniere organisieren. Sie gibt dir keinen Zugriff auf bestehende Anlässe oder Platform-Admin-Funktionen.</p><p>Gültig bis ${escapeHtml(expiry)}.</p><p><a href="${escapeHtml(link)}">Pilotzugang öffnen</a></p>`,
    meta: { token: opts.token, link },
  };
}

export function buildPasswordResetEmail(opts: {
  appBaseUrl: string;
  to: string;
  token: string;
  recipientName: string;
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/reset-password#token=${encodeURIComponent(opts.token)}`;
  return {
    to: opts.to,
    subject: 'Pitcheetah — Passwort zurücksetzen',
    textContent: `Hallo ${opts.recipientName},\n\nDu kannst dein Pitcheetah-Passwort über folgenden Link zurücksetzen (1h gültig):\n${link}\n\nFalls du dies nicht angefordert hast, kannst du diese E-Mail ignorieren.`,
    htmlContent: `<p>Hallo ${escapeHtml(opts.recipientName)},</p><p>Du kannst dein Pitcheetah-Passwort über folgenden Link zurücksetzen (1h gültig):</p><p><a href="${escapeHtml(link)}">Neues Passwort festlegen</a></p>`,
    meta: { token: opts.token, link },
  };
}

export function buildCoOrganizerInvitationEmail(opts: {
  appBaseUrl: string;
  to: string;
  token: string;
  eventName: string;
  clubName: string;
  inviterName: string;
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/invitations#token=${encodeURIComponent(opts.token)}`;
  return {
    to: opts.to,
    subject: sanitizeSubject(
      `Pitcheetah — Einladung als Co-Organisator (${opts.eventName})`,
    ),
    textContent: `Hallo,\n\n${opts.inviterName} hat dich als Co-Organisator für den Anlass «${opts.eventName}» (${opts.clubName}) eingeladen.\n\nÖffne diesen Link, um deine E-Mail-Adresse zu bestätigen und die Einladung anzunehmen (7 Tage gültig):\n${link}`,
    htmlContent: `<p>Hallo,</p><p><strong>${escapeHtml(opts.inviterName)}</strong> hat dich als Co-Organisator für <strong>${escapeHtml(opts.eventName)}</strong> (${escapeHtml(opts.clubName)}) eingeladen.</p><p><a href="${escapeHtml(link)}">Einladung annehmen</a> (7 Tage gültig)</p>`,
    meta: { token: opts.token, link, eventName: opts.eventName },
  };
}

export function buildAccountDeletionHandoverEmail(opts: {
  appBaseUrl: string;
  to: string;
  requesterName: string;
  eventName: string;
  role: 'ORGANIZER' | 'TRAINER';
  requestId: string;
  handoverId: string;
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/account/deletion?requestId=${encodeURIComponent(opts.requestId)}&handoverId=${encodeURIComponent(opts.handoverId)}`;
  const roleLabel = opts.role === 'ORGANIZER' ? 'Organisator' : 'Trainer';
  return {
    to: opts.to,
    subject: sanitizeSubject(
      `Pitcheetah — Rollenübergabe für ${opts.eventName}`,
    ),
    textContent: `${opts.requesterName} hat dich gebeten, die Rolle ${roleLabel} für «${opts.eventName}» zu übernehmen. Melde dich mit dem Pitcheetah-Konto für ${opts.to} an und bestätige die Übernahme: ${link}\n\nOhne deine Bestätigung wird das Konto nicht gelöscht.`,
    htmlContent: `<p><strong>${escapeHtml(opts.requesterName)}</strong> hat dich gebeten, die Rolle <strong>${escapeHtml(roleLabel)}</strong> für <strong>${escapeHtml(opts.eventName)}</strong> zu übernehmen.</p><p>Melde dich mit dem Pitcheetah-Konto für <strong>${escapeHtml(opts.to)}</strong> an und bestätige die Übernahme:</p><p><a href="${escapeHtml(link)}">Rollenübergabe prüfen</a></p><p>Ohne deine Bestätigung wird das Konto nicht gelöscht.</p>`,
    meta: { role: opts.role, eventName: opts.eventName, requestId: opts.requestId, handoverId: opts.handoverId, link },
  };
}

export function buildRegistrationReceivedEmail(opts: {
  appBaseUrl: string;
  to: string;
  teamName: string;
  eventName: string;
  tournamentName: string;
  status: 'PENDING' | 'WAITLISTED';
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/trainer/registrations`;
  const statusLabel =
    opts.status === 'WAITLISTED'
      ? 'auf der Warteliste eingetragen'
      : 'eingegangen (Bestätigung durch OK ausstehend)';
  return {
    to: opts.to,
    subject: sanitizeSubject(
      `Pitcheetah — Anmeldung ${opts.status === 'WAITLISTED' ? 'Warteliste' : 'eingegangen'}: ${opts.teamName}`,
    ),
    textContent: `Die Anmeldung von ${opts.teamName} für ${opts.tournamentName} (${opts.eventName}) ist ${statusLabel}.\n\nVerwalte dein Team jederzeit in deinem Pitcheetah-Trainerbereich:\n${link}`,
    htmlContent: `<p>Die Anmeldung von <strong>${escapeHtml(opts.teamName)}</strong> für <strong>${escapeHtml(opts.tournamentName)}</strong> (${escapeHtml(opts.eventName)}) ist ${escapeHtml(statusLabel)}.</p><p><a href="${escapeHtml(link)}">Zum Trainerbereich</a></p>`,
    meta: { status: opts.status, teamName: opts.teamName, link },
  };
}

export function buildRegistrationStatusEmail(opts: {
  appBaseUrl: string;
  to: string;
  teamName: string;
  eventName: string;
  tournamentName: string;
  status: string;
  refundRequired?: boolean;
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/trainer/registrations`;
  const labels: Record<string, string> = {
    CONFIRMED: 'Bestätigt',
    PAID: 'Bezahlt',
    WAITLISTED: 'Warteliste',
    CANCELLED: 'Annulliert',
    NO_SHOW: 'Nicht erschienen (Forfait)',
    PENDING: 'Ausstehend',
  };
  const label = labels[opts.status] ?? opts.status;
  const refundText = opts.refundRequired
    ? '\n\nDa das Startgeld bereits bezahlt wurde, ist eine Rückzahlung durch den Veranstalter vorgemerkt.'
    : '';
  const refundHtml = opts.refundRequired
    ? '<p>Da das Startgeld bereits bezahlt wurde, ist eine <strong>Rückzahlung durch den Veranstalter</strong> vorgemerkt.</p>'
    : '';
  return {
    to: opts.to,
    subject: sanitizeSubject(
      `Pitcheetah — Status aktualisiert (${label}): ${opts.teamName}`,
    ),
    textContent: `Der Anmeldestatus von ${opts.teamName} für ${opts.tournamentName} (${opts.eventName}) wurde auf «${label}» aktualisiert.${refundText}\n\nDetails im Trainerbereich:\n${link}`,
    htmlContent: `<p>Der Anmeldestatus von <strong>${escapeHtml(opts.teamName)}</strong> für <strong>${escapeHtml(opts.tournamentName)}</strong> (${escapeHtml(opts.eventName)}) wurde auf <strong>${escapeHtml(label)}</strong> aktualisiert.</p>${refundHtml}<p><a href="${escapeHtml(link)}">Zum Trainerbereich</a></p>`,
    meta: { status: opts.status, teamName: opts.teamName, link },
  };
}

export function buildTournamentCancellationEmail(opts: {
  appBaseUrl: string;
  to: string;
  eventName: string;
  clubName: string;
  contactEmail?: string;
  tournamentName: string;
  teams: Array<{ teamName: string; paid: boolean }>;
  reason?: string;
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/trainer/registrations`;
  const hasPaid = opts.teams.some((t) => t.paid);
  const teamListText = opts.teams
    .map((t) => `• ${t.teamName}${t.paid ? ' (bereits bezahlt — Rückzahlung vorgemerkt)' : ''}`)
    .join('\n');
  const teamListHtml = `<ul>${opts.teams
    .map(
      (t) =>
        `<li><strong>${escapeHtml(t.teamName)}</strong>${t.paid ? ' — bereits bezahlt (Rückzahlung vorgemerkt)' : ''}</li>`,
    )
    .join('')}</ul>`;
  const reasonText = opts.reason ? `\nBegründung des Veranstalters: ${opts.reason}\n` : '';
  const reasonHtml = opts.reason
    ? `<p><strong>Begründung des Veranstalters:</strong> ${escapeHtml(opts.reason)}</p>`
    : '';
  const refundText = hasPaid
    ? `\nHinweis zur Rückzahlung: Bereits bezahlte Startgelder werden vom Veranstalter (${opts.clubName}) zurückerstattet.${opts.contactEmail ? ` Bei Fragen erreichst du das OK unter ${opts.contactEmail}.` : ''}\n`
    : opts.contactEmail
      ? `\nBei Fragen erreichst du das OK unter ${opts.contactEmail}.\n`
      : '';
  const refundHtml = hasPaid
    ? `<p><strong>Rückzahlung:</strong> Bereits bezahlte Startgelder werden vom Veranstalter (${escapeHtml(opts.clubName)}) zurückerstattet.${opts.contactEmail ? ` Bei Fragen erreichst du das OK unter <a href="mailto:${escapeHtml(opts.contactEmail)}">${escapeHtml(opts.contactEmail)}</a>.` : ''}</p>`
    : opts.contactEmail
      ? `<p>Bei Fragen erreichst du das OK unter <a href="mailto:${escapeHtml(opts.contactEmail)}">${escapeHtml(opts.contactEmail)}</a>.</p>`
      : '';

  return {
    to: opts.to,
    subject: sanitizeSubject(
      `Pitcheetah — Turnier abgesagt: ${opts.tournamentName} (${opts.eventName})`,
    ),
    textContent: `Das Turnier «${opts.tournamentName}» im Rahmen von «${opts.eventName}» (${opts.clubName}) wurde vom Veranstalter abgesagt.\n${reasonText}\nBetroffene Anmeldung(en):\n${teamListText}\n${refundText}\nÜbersicht im Trainerbereich:\n${link}`,
    htmlContent: `<p>Das Turnier <strong>${escapeHtml(opts.tournamentName)}</strong> im Rahmen von <strong>${escapeHtml(opts.eventName)}</strong> (${escapeHtml(opts.clubName)}) wurde vom Veranstalter abgesagt.</p>${reasonHtml}<p>Betroffene Anmeldung(en):</p>${teamListHtml}${refundHtml}<p><a href="${escapeHtml(link)}">Zum Trainerbereich</a></p>`,
    meta: { type: 'TOURNAMENT_CANCELLED', eventName: opts.eventName, tournamentName: opts.tournamentName, link },
  };
}

export function buildEventCancellationEmail(opts: {
  appBaseUrl: string;
  to: string;
  eventName: string;
  clubName: string;
  contactEmail?: string;
  affectedTeams: Array<{ tournamentName: string; teamName: string; paid: boolean }>;
  reason?: string;
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/trainer/registrations`;
  const hasPaid = opts.affectedTeams.some((t) => t.paid);
  const teamListText = opts.affectedTeams
    .map(
      (t) =>
        `• ${t.teamName} (${t.tournamentName})${t.paid ? ' — bereits bezahlt (Rückzahlung vorgemerkt)' : ''}`,
    )
    .join('\n');
  const teamListHtml = `<ul>${opts.affectedTeams
    .map(
      (t) =>
        `<li><strong>${escapeHtml(t.teamName)}</strong> (${escapeHtml(t.tournamentName)})${t.paid ? ' — bereits bezahlt (Rückzahlung vorgemerkt)' : ''}</li>`,
    )
    .join('')}</ul>`;
  const reasonText = opts.reason ? `\nBegründung des Veranstalters: ${opts.reason}\n` : '';
  const reasonHtml = opts.reason
    ? `<p><strong>Begründung des Veranstalters:</strong> ${escapeHtml(opts.reason)}</p>`
    : '';
  const refundText = hasPaid
    ? `\nHinweis zur Rückzahlung: Bereits bezahlte Startgelder werden vom Veranstalter (${opts.clubName}) zurückerstattet.${opts.contactEmail ? ` Bei Fragen erreichst du das OK unter ${opts.contactEmail}.` : ''}\n`
    : opts.contactEmail
      ? `\nBei Fragen erreichst du das OK unter ${opts.contactEmail}.\n`
      : '';
  const refundHtml = hasPaid
    ? `<p><strong>Rückzahlung:</strong> Bereits bezahlte Startgelder werden vom Veranstalter (${escapeHtml(opts.clubName)}) zurückerstattet.${opts.contactEmail ? ` Bei Fragen erreichst du das OK unter <a href="mailto:${escapeHtml(opts.contactEmail)}">${escapeHtml(opts.contactEmail)}</a>.` : ''}</p>`
    : opts.contactEmail
      ? `<p>Bei Fragen erreichst du das OK unter <a href="mailto:${escapeHtml(opts.contactEmail)}">${escapeHtml(opts.contactEmail)}</a>.</p>`
      : '';

  return {
    to: opts.to,
    subject: sanitizeSubject(`Pitcheetah — Anlass abgesagt: ${opts.eventName}`),
    textContent: `Der Anlass «${opts.eventName}» (${opts.clubName}) wurde vom Veranstalter abgesagt.\n${reasonText}\nBetroffene Anmeldung(en):\n${teamListText}\n${refundText}\nÜbersicht im Trainerbereich:\n${link}`,
    htmlContent: `<p>Der Anlass <strong>${escapeHtml(opts.eventName)}</strong> (${escapeHtml(opts.clubName)}) wurde vom Veranstalter abgesagt.</p>${reasonHtml}<p>Betroffene Anmeldung(en):</p>${teamListHtml}${refundHtml}<p><a href="${escapeHtml(link)}">Zum Trainerbereich</a></p>`,
    meta: { type: 'EVENT_CANCELLED', eventName: opts.eventName, link },
  };
}

export function buildSurveyInvitationEmail(opts: {
  appBaseUrl: string;
  to: string;
  token: string;
  eventName: string;
  clubName: string;
  closesAt: string;
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/survey#token=${encodeURIComponent(opts.token)}`;
  const closeLabel = new Date(opts.closesAt).toLocaleDateString('de-CH', {
    timeZone: 'Europe/Zurich',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  return {
    to: opts.to,
    subject: sanitizeSubject(
      `Pitcheetah — Kurzes Feedback zu «${opts.eventName}»`,
    ),
    textContent: `Hallo,\n\nvielen Dank für deine Teilnahme an «${opts.eventName}» (${opts.clubName})!\n\nHilf dem OK mit einer kurzen, anonymen Rückmeldung (~30 Sekunden, kein Login nötig). Dein persönlicher Link ist einmalig gültig bis ${closeLabel} und wird technisch von deiner Antwort getrennt:\n${link}`,
    htmlContent: `<p>Hallo,</p><p>vielen Dank für deine Teilnahme an <strong>${escapeHtml(opts.eventName)}</strong> (${escapeHtml(opts.clubName)})!</p><p>Hilf dem OK mit einer kurzen, <strong>anonymen Rückmeldung</strong> (~30 Sekunden, kein Login nötig). Dein persönlicher Link ist einmalig gültig bis <strong>${escapeHtml(closeLabel)}</strong> und wird technisch von deiner Antwort getrennt.</p><p><a href="${escapeHtml(link)}">Feedback geben (ca. 30 Sek.)</a></p>`,
    meta: { token: opts.token, link, eventName: opts.eventName },
  };
}

export interface VolunteerEmailShiftDetail {
  uid: string;
  taskTitle: string;
  date: string;
  arrivalTime: string;
  startTime: string;
  endTime: string;
  location?: string;
  instructions?: string;
  note?: string;
  contact?: ShiftContact;
  linkedTournamentLabel?: string;
}

function formatDateCH(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

function formatShiftBulletText(s: VolunteerEmailShiftDetail): string {
  const lines = [
    `• ${s.taskTitle} — ${formatDateCH(s.date)}, Eintreffen ${s.arrivalTime} Uhr, Schicht ${s.startTime}–${s.endTime} Uhr`,
  ];
  if (s.location) lines.push(`  Einsatzort: ${s.location}`);
  if (s.linkedTournamentLabel) lines.push(`  Turnier: ${s.linkedTournamentLabel}`);
  if (s.instructions) lines.push(`  Hinweise: ${s.instructions}`);
  if (s.note) lines.push(`  Notiz: ${s.note}`);
  if (s.contact) {
    const bits = [s.contact.name, s.contact.phone, s.contact.email].filter(Boolean);
    lines.push(`  Ressortleitung: ${bits.join(' · ')}`);
  }
  return lines.join('\n');
}

function formatShiftBulletHtml(s: VolunteerEmailShiftDetail): string {
  const extras: string[] = [];
  if (s.location) extras.push(`Einsatzort: ${escapeHtml(s.location)}`);
  if (s.linkedTournamentLabel) {
    extras.push(`Turnier: ${escapeHtml(s.linkedTournamentLabel)}`);
  }
  if (s.instructions) extras.push(`Hinweise: ${escapeHtml(s.instructions)}`);
  if (s.note) extras.push(`Notiz: ${escapeHtml(s.note)}`);
  if (s.contact) {
    const bits = [s.contact.name, s.contact.phone, s.contact.email].filter(Boolean);
    extras.push(`Ressortleitung: ${escapeHtml(bits.join(' · '))}`);
  }
  return `<li><strong>${escapeHtml(s.taskTitle)}</strong> — ${escapeHtml(formatDateCH(s.date))}, <strong>Eintreffen ${escapeHtml(s.arrivalTime)} Uhr</strong>, Schicht ${escapeHtml(s.startTime)}–${escapeHtml(s.endTime)} Uhr${
    extras.length > 0 ? `<br/><span>${extras.join(' · ')}</span>` : ''
  }</li>`;
}

export function buildVolunteerAssignedEmail(opts: {
  appBaseUrl: string;
  to: string;
  volunteerName: string;
  eventName: string;
  venue: string;
  organizerContactEmail?: string;
  personalAccessToken: string;
  shift: VolunteerEmailShiftDetail;
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/my-shifts#token=${encodeURIComponent(opts.personalAccessToken)}`;
  const ics = buildShiftIcs({
    eventName: opts.eventName,
    venue: opts.venue,
    organizerContactEmail: opts.organizerContactEmail,
    personalShiftUrl: link,
    shifts: [opts.shift],
  });
  return {
    to: opts.to,
    subject: sanitizeSubject(
      `Pitcheetah — Dein Helfereinsatz bei «${opts.eventName}» (${opts.shift.taskTitle})`,
    ),
    textContent: `Hallo ${opts.volunteerName},\n\ndu wurdest für folgenden Helfereinsatz bei «${opts.eventName}» (${opts.venue}) eingeteilt:\n\n${formatShiftBulletText(opts.shift)}\n\nBitte bestätige deinen Einsatz über deinen persönlichen Einsatzplan (kein Login nötig):\n${link}\n\nIm Anhang findest du die Kalendereinladung (.ics).`,
    htmlContent: `<p>Hallo ${escapeHtml(opts.volunteerName)},</p><p>du wurdest für folgenden Helfereinsatz bei <strong>${escapeHtml(opts.eventName)}</strong> (${escapeHtml(opts.venue)}) eingeteilt:</p><ul>${formatShiftBulletHtml(opts.shift)}</ul><p><a href="${escapeHtml(link)}">Persönlichen Einsatzplan öffnen &amp; bestätigen</a> (kein Login nötig)</p><p>Im Anhang findest du die Kalendereinladung (.ics).</p>`,
    attachments: [
      {
        name: formatShiftIcsFilename(opts.eventName),
        contentBase64: Buffer.from(ics, 'utf8').toString('base64'),
      },
    ],
    meta: {
      personalAccessToken: opts.personalAccessToken,
      link,
      eventName: opts.eventName,
      kind: 'SHIFT_ASSIGNED',
    },
  };
}

export function buildVolunteerVerificationEmail(opts: {
  appBaseUrl: string;
  to: string;
  volunteerName: string;
  eventName: string;
  venue: string;
  verificationToken: string;
  expiresAt: string;
  shifts: VolunteerEmailShiftDetail[];
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/shifts/verify#token=${encodeURIComponent(opts.verificationToken)}`;
  const expiryTime = new Date(opts.expiresAt).toLocaleTimeString('de-CH', {
    timeZone: 'Europe/Zurich',
    hour: '2-digit',
    minute: '2-digit',
  });
  return {
    to: opts.to,
    subject: sanitizeSubject(
      `Pitcheetah — Helfereinsatz bei «${opts.eventName}» bestätigen (30 Min. reserviert)`,
    ),
    textContent: `Hallo ${opts.volunteerName},\n\nvielen Dank für deine Anmeldung bei «${opts.eventName}» (${opts.venue})! Deine ausgewählten Schichten sind bis ${expiryTime} Uhr (30 Minuten) für dich reserviert:\n\n${opts.shifts.map(formatShiftBulletText).join('\n\n')}\n\nBitte klicke innerhalb von 30 Minuten auf diesen Link, um deine Anmeldung definitiv zu bestätigen:\n${link}`,
    htmlContent: `<p>Hallo ${escapeHtml(opts.volunteerName)},</p><p>vielen Dank für deine Anmeldung bei <strong>${escapeHtml(opts.eventName)}</strong> (${escapeHtml(opts.venue)})! Deine ausgewählten Schichten sind bis <strong>${escapeHtml(expiryTime)} Uhr</strong> (30 Minuten) für dich reserviert:</p><ul>${opts.shifts.map(formatShiftBulletHtml).join('')}</ul><p><a href="${escapeHtml(link)}">Anmeldung jetzt definitiv bestätigen</a></p>`,
    meta: {
      token: opts.verificationToken,
      link,
      eventName: opts.eventName,
      kind: 'SHIFT_VERIFICATION',
    },
  };
}

export function buildVolunteerConfirmedEmail(opts: {
  appBaseUrl: string;
  to: string;
  volunteerName: string;
  eventName: string;
  venue: string;
  organizerContactEmail?: string;
  personalAccessToken: string;
  shifts: VolunteerEmailShiftDetail[];
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/my-shifts#token=${encodeURIComponent(opts.personalAccessToken)}`;
  const ics = buildShiftIcs({
    eventName: opts.eventName,
    venue: opts.venue,
    organizerContactEmail: opts.organizerContactEmail,
    personalShiftUrl: link,
    shifts: opts.shifts,
  });
  return {
    to: opts.to,
    subject: sanitizeSubject(
      `Pitcheetah — Bestätigung deiner Helfereinsätze bei «${opts.eventName}»`,
    ),
    textContent: `Hallo ${opts.volunteerName},\n\ndeine Helfereinsätze bei «${opts.eventName}» (${opts.venue}) sind definitiv bestätigt:\n\n${opts.shifts.map(formatShiftBulletText).join('\n\n')}\n\nDeinen persönlichen Einsatzplan kannst du jederzeit hier abrufen (als Lesezeichen speichern, kein Login nötig):\n${link}\n\nIm Anhang findest du die Kalendereinladung (.ics). Falls du verhindert bist, melde dich bitte direkt beim OK oder der Ressortleitung.`,
    htmlContent: `<p>Hallo ${escapeHtml(opts.volunteerName)},</p><p>deine Helfereinsätze bei <strong>${escapeHtml(opts.eventName)}</strong> (${escapeHtml(opts.venue)}) sind definitiv bestätigt:</p><ul>${opts.shifts.map(formatShiftBulletHtml).join('')}</ul><p><a href="${escapeHtml(link)}">Persönlichen Einsatzplan öffnen</a> (als Lesezeichen speichern, kein Login nötig)</p><p>Im Anhang findest du die Kalendereinladung (.ics). Falls du verhindert bist, melde dich bitte direkt beim OK oder der Ressortleitung.</p>`,
    attachments: [
      {
        name: formatShiftIcsFilename(opts.eventName),
        contentBase64: Buffer.from(ics, 'utf8').toString('base64'),
      },
    ],
    meta: {
      personalAccessToken: opts.personalAccessToken,
      link,
      eventName: opts.eventName,
      kind: 'SHIFT_CONFIRMED',
    },
  };
}

export function buildVolunteerShiftUpdatedEmail(opts: {
  appBaseUrl: string;
  to: string;
  volunteerName: string;
  eventName: string;
  venue: string;
  organizerContactEmail?: string;
  personalAccessToken: string;
  shifts: VolunteerEmailShiftDetail[];
}): OutgoingEmail {
  const link = `${opts.appBaseUrl.replace(/\/$/, '')}/my-shifts#token=${encodeURIComponent(opts.personalAccessToken)}`;
  const ics = buildShiftIcs({
    eventName: opts.eventName,
    venue: opts.venue,
    organizerContactEmail: opts.organizerContactEmail,
    personalShiftUrl: link,
    shifts: opts.shifts,
  });
  return {
    to: opts.to,
    subject: sanitizeSubject(
      `Pitcheetah — Aktualisierte Schichtdetails für «${opts.eventName}»`,
    ),
    textContent: `Hallo ${opts.volunteerName},\n\ndas OK hat Details zu deinem Helfereinsatz bei «${opts.eventName}» (${opts.venue}) aktualisiert:\n\n${opts.shifts.map(formatShiftBulletText).join('\n\n')}\n\nDein aktueller Einsatzplan:\n${link}\n\nIm Anhang findest du die aktualisierte Kalendereinladung (.ics).`,
    htmlContent: `<p>Hallo ${escapeHtml(opts.volunteerName)},</p><p>das OK hat Details zu deinem Helfereinsatz bei <strong>${escapeHtml(opts.eventName)}</strong> (${escapeHtml(opts.venue)}) aktualisiert:</p><ul>${opts.shifts.map(formatShiftBulletHtml).join('')}</ul><p><a href="${escapeHtml(link)}">Aktuellen Einsatzplan öffnen</a></p><p>Im Anhang findest du die aktualisierte Kalendereinladung (.ics).</p>`,
    attachments: [
      {
        name: formatShiftIcsFilename(opts.eventName),
        contentBase64: Buffer.from(ics, 'utf8').toString('base64'),
      },
    ],
    meta: {
      personalAccessToken: opts.personalAccessToken,
      link,
      eventName: opts.eventName,
      kind: 'SHIFT_UPDATED',
    },
  };
}

export function buildVolunteerShiftRemovedEmail(opts: {
  to: string;
  volunteerName: string;
  eventName: string;
  taskTitle: string;
  date: string;
  startTime: string;
  endTime: string;
  reason: 'REMOVED' | 'SHIFT_DELETED';
  organizerContactEmail?: string;
}): OutgoingEmail {
  const detail =
    opts.reason === 'SHIFT_DELETED'
      ? `Die Schicht «${opts.taskTitle}» am ${formatDateCH(opts.date)} (${opts.startTime}–${opts.endTime} Uhr) bei «${opts.eventName}» wurde vom OK entfernt.`
      : `Deine Einteilung für «${opts.taskTitle}» am ${formatDateCH(opts.date)} (${opts.startTime}–${opts.endTime} Uhr) bei «${opts.eventName}» wurde vom OK aufgehoben.`;
  const contactLine = opts.organizerContactEmail
    ? `\n\nBei Fragen melde dich bitte bei ${opts.organizerContactEmail}.`
    : '';
  return {
    to: opts.to,
    subject: sanitizeSubject(
      `Pitcheetah — Helfereinsatz aufgehoben (${opts.taskTitle} · ${opts.eventName})`,
    ),
    textContent: `Hallo ${opts.volunteerName},\n\n${detail}${contactLine}`,
    htmlContent: `<p>Hallo ${escapeHtml(opts.volunteerName)},</p><p>${escapeHtml(detail)}</p>${
      opts.organizerContactEmail
        ? `<p>Bei Fragen melde dich bitte bei ${escapeHtml(opts.organizerContactEmail)}.</p>`
        : ''
    }`,
    meta: {
      eventName: opts.eventName,
      kind: opts.reason === 'SHIFT_DELETED' ? 'SHIFT_DELETED' : 'SHIFT_REMOVED',
    },
  };
}
