import { describe, expect, it } from 'vitest';
import {
  buildReceiptData,
  canDownloadReceipt,
  formatReceiptFilename,
  generateReceiptPdfBytes,
  isReceiptPendingTournamentEnd,
} from '../receipt.js';
import type { TeamRegistration, Tournament, TournamentEvent } from '../types.js';

describe('Post-tournament receipt (Quittung) domain rules & PDF generator', () => {
  it('allows receipt download strictly for FINISHED tournaments with PAID registration and entryFeeChf > 0', () => {
    expect(
      canDownloadReceipt(
        { registrationStatus: 'FINISHED', cancelled: false, entryFeeChf: 120 },
        { status: 'PAID' },
      ),
    ).toBe(true);

    expect(
      canDownloadReceipt(
        { registrationStatus: 'LIVE', cancelled: false, entryFeeChf: 120 },
        { status: 'PAID' },
      ),
    ).toBe(false);
    expect(
      isReceiptPendingTournamentEnd(
        { registrationStatus: 'LIVE', cancelled: false, entryFeeChf: 120 },
        { status: 'PAID' },
      ),
    ).toBe(true);

    expect(
      canDownloadReceipt(
        { registrationStatus: 'FINISHED', cancelled: false, entryFeeChf: 120 },
        { status: 'CONFIRMED' },
      ),
    ).toBe(false);
    expect(
      canDownloadReceipt(
        { registrationStatus: 'FINISHED', cancelled: false, entryFeeChf: 120 },
        { status: 'CANCELLED' },
      ),
    ).toBe(false);

    expect(
      canDownloadReceipt(
        { registrationStatus: 'FINISHED', cancelled: true, entryFeeChf: 120 },
        { status: 'PAID' },
      ),
    ).toBe(false);
    expect(
      canDownloadReceipt(
        { registrationStatus: 'FINISHED', cancelled: false, entryFeeChf: 0 },
        { status: 'PAID' },
      ),
    ).toBe(false);
  });

  it('builds valid single-page PDF 1.4 bytes containing receipt details and zero player DOBs/names', () => {
    const event = {
      id: 'neujahr-cup-2027',
      name: 'Neujahrs-Hallencup Burgdorf 2027',
      clubName: 'SC Burgdorf',
      venue: 'Lindenfeldhalle Burgdorf',
      contactEmail: 'ok@scburgdorf.ch',
      sharedDesk: { eventCode: 'BURGD27', password: '' },
    } as unknown as TournamentEvent;

    const tournament = {
      id: 'neujahr-e',
      customName: 'Junioren E · 1. Stärkeklasse',
      sfvCategory: 'JUNIOREN_E',
      date: '2027-01-10',
      entryFeeChf: 120,
      registrationStatus: 'FINISHED',
      cancelled: false,
    } as unknown as Tournament;

    const reg: TeamRegistration = {
      id: 'reg-belp-1',
      eventId: event.id,
      tournamentId: tournament.id,
      teamName: 'FC Belp',
      clubName: 'FC Belp',
      trainerName: 'Sandra Moser',
      trainerEmail: 'sandra.moser@fcbelp.ch',
      trainerPhone: '+41 79 111 22 33',
      status: 'PAID',
      createdAt: '2026-11-15T10:00:00Z',
      players: [
        {
          id: 'p1',
          firstName: 'Lina',
          lastName: 'Keller',
          dateOfBirth: '2016-04-12',
          jerseyNumber: 7,
        },
        {
          id: 'p2',
          firstName: 'Noah',
          lastName: 'Brunner',
          dateOfBirth: '2016-09-20',
          jerseyNumber: 10,
        },
      ],
    };

    expect(canDownloadReceipt(tournament, reg)).toBe(true);
    const data = buildReceiptData(event, tournament, reg);
    expect(data.amountChf).toBe(120);
    expect(data.receiptNumber).toMatch(/^CUP-2027-BURGD27-/);
    expect(formatReceiptFilename(data)).toBe(
      'Quittung_FC_Belp_Neujahrs_Hallencup_Burgdorf_2027.pdf',
    );

    const bytes = generateReceiptPdfBytes(data, {
      documentTitle: 'Quittung',
      documentSubtitle: 'Zahlungs- und Teilnahmequittung (Turniereinsatz)',
      receiptNumber: 'Quittungs-Nr.',
      issuedDate: 'Ausstellungsdatum',
      organizerLabel: 'Veranstalter',
      eventLabel: 'Anlass',
      venueLabel: 'Ort / Anlage',
      tournamentLabel: 'Turnier',
      categoryLabel: 'SFV-Kategorie',
      categoryDisplay: 'Junioren E',
      dateLabel: 'Turnierdatum',
      teamLabel: 'Team',
      clubLabel: 'Verein',
      coachLabel: 'Teamverantwortliche/r',
      paymentStatusLabel: 'Zahlungsstatus',
      paymentStatusValue: 'Bezahlt',
      amountPaidLabel: 'Betrag bezahlt (Turniereinsatz)',
      confirmationText:
        'Hiermit wird bestätigt, dass der Turniereinsatz für das oben genannte Team vollständig bezahlt wurde.',
      footerNote: 'Erstellt via Pitcheetah',
    });

    const text = new TextDecoder('latin1').decode(bytes);
    expect(text.startsWith('%PDF-1.4\n')).toBe(true);
    expect(text.trimEnd().endsWith('%%EOF')).toBe(true);
    expect(text).toContain('xref\n');
    expect(text).toContain(data.receiptNumber);
    expect(text).toContain('Neujahrs-Hallencup Burgdorf 2027');
    expect(text).toContain('FC Belp');
    expect(text).toContain('CHF 120.');

    for (const player of reg.players) {
      expect(text).not.toContain(player.dateOfBirth);
      expect(text).not.toContain(`${player.firstName} ${player.lastName}`);
    }
  });
});
