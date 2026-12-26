import { describe, expect, it } from 'vitest';
import {
  buildAccountDeletionHandoverEmail,
  buildCoOrganizerInvitationEmail,
  buildPasswordResetEmail,
  buildPilotInvitationEmail,
  buildRegistrationReceivedEmail,
  buildRegistrationStatusEmail,
  buildVerificationEmail,
  escapeHtml,
} from '../services/email.js';

const HOSTILE = `<img src=x onerror="alert('xss')"> & O'Connor`;

describe('Brevo transactional email HTML escaping (B-9)', () => {
  it('escapes all HTML special characters', () => {
    expect(escapeHtml(HOSTILE)).toBe(
      '&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt; &amp; O&#39;Connor',
    );
  });

  it('escapes user-controlled values in htmlContent across all email builders and strips CR/LF from subjects', () => {
    const mails = [
      buildVerificationEmail({
        appBaseUrl: 'https://pitcheetah.ch',
        to: 'user@example.ch',
        token: 'tok_"<script>',
        purpose: 'ACCOUNT',
        recipientName: HOSTILE,
      }),
      buildVerificationEmail({
        appBaseUrl: 'https://pitcheetah.ch',
        to: 'ok@example.ch',
        token: 'tok_1234567890123456',
        purpose: 'EVENT_CONTACT',
        contextName: `${HOSTILE}\r\nBcc: evil@example.ch`,
      }),
      buildVerificationEmail({
        appBaseUrl: 'https://pitcheetah.ch',
        to: 'coach@example.ch',
        token: 'tok_1234567890123456',
        purpose: 'TEAM_COACH',
        contextName: HOSTILE,
      }),
      buildPilotInvitationEmail({
        appBaseUrl: 'https://pitcheetah.ch',
        to: 'pilot@example.ch',
        token: 'tok_1234567890123456',
        expiresAt: '2027-06-12T10:00:00.000Z',
      }),
      buildPasswordResetEmail({
        appBaseUrl: 'https://pitcheetah.ch',
        to: 'user@example.ch',
        token: 'tok_1234567890123456',
        recipientName: HOSTILE,
      }),
      buildCoOrganizerInvitationEmail({
        appBaseUrl: 'https://pitcheetah.ch',
        to: 'co@example.ch',
        token: 'tok_1234567890123456',
        eventName: `${HOSTILE}\nInjected`,
        clubName: HOSTILE,
        inviterName: HOSTILE,
      }),
      buildAccountDeletionHandoverEmail({
        appBaseUrl: 'https://pitcheetah.ch',
        to: 'succ@example.ch',
        requesterName: HOSTILE,
        eventName: HOSTILE,
        role: 'ORGANIZER',
        requestId: 'req-1',
        handoverId: 'h-1',
      }),
      buildRegistrationReceivedEmail({
        appBaseUrl: 'https://pitcheetah.ch',
        to: 'coach@example.ch',
        teamName: HOSTILE,
        eventName: HOSTILE,
        tournamentName: HOSTILE,
        status: 'PENDING',
      }),
      buildRegistrationStatusEmail({
        appBaseUrl: 'https://pitcheetah.ch',
        to: 'coach@example.ch',
        teamName: HOSTILE,
        eventName: HOSTILE,
        tournamentName: HOSTILE,
        status: 'CONFIRMED',
      }),
    ];

    for (const mail of mails) {
      expect(mail.htmlContent).not.toContain('<img');
      expect(mail.htmlContent).not.toContain('<script');
      expect(mail.subject).not.toMatch(/[\r\n]/);
    }
  });
});
