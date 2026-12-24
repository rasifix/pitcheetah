import { describe, expect, it } from 'vitest';
import { createSeedEvents } from '../seed';
import {
  buildReceiptData,
  canDownloadReceipt,
  formatReceiptFilename,
  generateReceiptPdfBytes,
  isReceiptPendingTournamentEnd,
} from '@pitcheetah/shared/domain/receipt';

describe('Post-tournament receipt (Quittung) domain rules & PDF generator', () => {
  it('allows receipt download strictly for FINISHED tournaments with PAID registration and entryFeeChf > 0', () => {
    expect(
      canDownloadReceipt(
        { registrationStatus: 'FINISHED', cancelled: false, entryFeeChf: 120 },
        { status: 'PAID' },
      ),
    ).toBe(true);

    // Not finished yet (LIVE / OPEN) -> blocked, but flagged as pending tournament end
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

    // Unpaid (CONFIRMED / PENDING / CANCELLED / NO_SHOW) -> never eligible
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

    // Cancelled tournament or 0 CHF fee -> blocked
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
    const events = createSeedEvents();
    const neujahr = events.find((e) => e.id === 'neujahr-cup-2027')!;
    const tourE = neujahr.tournaments.find((t) => t.id === 'neujahr-e')!;
    const reg = tourE.registrations.find((r) => r.clubName === 'FC Belp')!;

    expect(canDownloadReceipt(tourE, reg)).toBe(true);
    const data = buildReceiptData(neujahr, tourE, reg);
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

    // Child privacy guarantee: zero player DOBs or player names on the receipt
    for (const player of reg.players) {
      expect(text).not.toContain(player.dateOfBirth);
      expect(text).not.toContain(`${player.firstName} ${player.lastName}`);
    }
  });
});
