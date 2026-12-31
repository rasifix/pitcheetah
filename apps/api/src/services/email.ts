import type { EmailVerificationPurpose } from '@pitcheetah/shared';

export interface OutgoingEmail {
  to: string;
  subject: string;
  textContent: string;
  htmlContent: string;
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
  return {
    to: opts.to,
    subject: sanitizeSubject(
      `Pitcheetah — Status aktualisiert (${label}): ${opts.teamName}`,
    ),
    textContent: `Der Anmeldestatus von ${opts.teamName} für ${opts.tournamentName} (${opts.eventName}) wurde auf «${label}» aktualisiert.\n\nDetails im Trainerbereich:\n${link}`,
    htmlContent: `<p>Der Anmeldestatus von <strong>${escapeHtml(opts.teamName)}</strong> für <strong>${escapeHtml(opts.tournamentName)}</strong> (${escapeHtml(opts.eventName)}) wurde auf <strong>${escapeHtml(label)}</strong> aktualisiert.</p><p><a href="${escapeHtml(link)}">Zum Trainerbereich</a></p>`,
    meta: { status: opts.status, teamName: opts.teamName, link },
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
