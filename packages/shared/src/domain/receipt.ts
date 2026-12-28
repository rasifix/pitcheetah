import type {
  SfvCategory,
  TeamRegistration,
  Tournament,
  TournamentEvent,
} from './types.js';

export interface ReceiptData {
  receiptNumber: string;
  issuedDate: string;
  organizerClub: string;
  organizerEmail: string;
  eventName: string;
  venue: string;
  tournamentName: string;
  sfvCategory: SfvCategory;
  tournamentDate: string;
  teamName: string;
  clubName: string;
  trainerName: string;
  trainerEmail: string;
  amountChf: number;
}

export interface ReceiptPdfLabels {
  documentTitle: string;
  documentSubtitle: string;
  receiptNumber: string;
  issuedDate: string;
  organizerLabel: string;
  eventLabel: string;
  venueLabel: string;
  tournamentLabel: string;
  categoryLabel: string;
  categoryDisplay: string;
  dateLabel: string;
  teamLabel: string;
  clubLabel: string;
  coachLabel: string;
  paymentStatusLabel: string;
  paymentStatusValue: string;
  amountPaidLabel: string;
  confirmationText: string;
  footerNote: string;
}

/**
 * Business rule (UC-12b):
 * A payment & participation receipt (Quittung) can only be downloaded once
 * the tournament is FINISHED (not cancelled), the team registration is PAID,
 * and a positive entry fee (entryFeeChf > 0) was charged.
 */
export function canDownloadReceipt(
  tournament: Pick<Tournament, 'registrationStatus' | 'cancelled' | 'entryFeeChf'>,
  registration: Pick<TeamRegistration, 'status'>,
): boolean {
  if (tournament.cancelled) return false;
  if (tournament.registrationStatus !== 'FINISHED') return false;
  if (registration.status !== 'PAID') return false;
  return typeof tournament.entryFeeChf === 'number' && tournament.entryFeeChf > 0;
}

/**
 * True when a team has already PAID for an upcoming/live tournament,
 * so the UI can show a helpful note that the receipt unlocks after tournament completion.
 */
export function isReceiptPendingTournamentEnd(
  tournament: Pick<Tournament, 'registrationStatus' | 'cancelled' | 'entryFeeChf'>,
  registration: Pick<TeamRegistration, 'status'>,
): boolean {
  if (tournament.cancelled) return false;
  if (tournament.registrationStatus === 'FINISHED') return false;
  if (registration.status !== 'PAID') return false;
  return typeof tournament.entryFeeChf === 'number' && tournament.entryFeeChf > 0;
}

export function formatChfAmount(amountChf: number): string {
  return `CHF ${amountChf}.–`;
}

export function formatChfAscii(amountChf: number): string {
  return `CHF ${amountChf}.-`;
}

export function buildReceiptData(
  event: TournamentEvent,
  tournament: Tournament,
  registration: TeamRegistration,
): ReceiptData {
  const year = (tournament.date || event.endDate || '2027').slice(0, 4);
  const eventCode = (event.sharedDesk.eventCode || event.id)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8);
  const regShort = registration.id
    .toUpperCase()
    .replace(/^REG-/, '')
    .replace(/[^A-Z0-9]/g, '')
    .slice(-6);

  return {
    receiptNumber: `CUP-${year}-${eventCode}-${regShort}`,
    issuedDate: tournament.date || event.endDate,
    organizerClub: event.clubName,
    organizerEmail: event.contactEmail,
    eventName: event.name,
    venue: event.venue,
    tournamentName: tournament.customName,
    sfvCategory: tournament.sfvCategory,
    tournamentDate: tournament.date || event.startDate,
    teamName: registration.teamName,
    clubName: registration.clubName,
    trainerName: registration.trainerName,
    trainerEmail: registration.trainerEmail,
    amountChf: tournament.entryFeeChf ?? 0,
  };
}

export function formatReceiptFilename(data: ReceiptData): string {
  const clean = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 36);
  return `Quittung_${clean(data.teamName)}_${clean(data.eventName)}.pdf`;
}

/**
 * Maps Unicode string to WinAnsi (Windows-1252) single-byte PDF string literal,
 * properly escaping parentheses and backslashes so German/French characters
 * (ä ö ü Ä Ö Ü ß é è ê à ç –) render crisply in every PDF reader.
 */
function encodePdfText(input: string): string {
  const winAnsiMap: Record<number, number> = {
    0x2013: 0x96, // en-dash –
    0x2014: 0x97, // em-dash —
    0x2018: 0x91, // ‘
    0x2019: 0x92, // ’
    0x201c: 0x93, // “
    0x201d: 0x94, // ”
    0x20ac: 0x80, // €
  };

  let out = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    let byte: number;
    if (code >= 0x20 && code <= 0x7e) {
      byte = code;
    } else if (code >= 0xa0 && code <= 0xff) {
      byte = code;
    } else if (winAnsiMap[code] !== undefined) {
      byte = winAnsiMap[code];
    } else {
      byte = 0x3f; // '?'
    }

    if (byte === 0x28 || byte === 0x29 || byte === 0x5c) {
      out += '\\' + String.fromCharCode(byte);
    } else if (byte < 0x20 || byte > 0x7e) {
      out += '\\' + byte.toString(8).padStart(3, '0');
    } else {
      out += String.fromCharCode(byte);
    }
  }
  return out;
}

function wrapLine(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) return [text];
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a valid, self-contained single-page A4 PDF 1.4 payment receipt (Quittung)
 * with zero external dependencies. Never contains any player data or dates of birth.
 */
export function generateReceiptPdfBytes(
  data: ReceiptData,
  labels: ReceiptPdfLabels,
): Uint8Array {
  const cmds: string[] = [];
  const text = (
    x: number,
    y: number,
    font: 'F1' | 'F2',
    size: number,
    value: string,
    rgb: [number, number, number] = [0.07, 0.09, 0.08],
  ) => {
    cmds.push(
      `BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x} ${y} Tm (${encodePdfText(value)}) Tj ET`,
    );
  };

  // Top editorial dark ink banner (Swiss Matchday Programme header)
  cmds.push('0.07 0.09 0.08 rg 48 726 499 68 re f');
  text(68, 766, 'F2', 11, 'PITCHEETAH', [0.95, 0.75, 0.13]);
  text(68, 742, 'F2', 20, labels.documentTitle.toUpperCase(), [0.98, 0.97, 0.95]);
  text(355, 764, 'F1', 9, labels.receiptNumber, [0.75, 0.78, 0.76]);
  text(355, 747, 'F2', 11, data.receiptNumber, [0.98, 0.97, 0.95]);

  // Subtitle + Issued Date
  text(48, 704, 'F1', 10, labels.documentSubtitle, [0.27, 0.31, 0.28]);
  text(
    48,
    688,
    'F1',
    9.5,
    `${labels.issuedDate}: ${data.issuedDate}`,
    [0.41, 0.45, 0.42],
  );

  // Structural divider
  cmds.push('0.07 0.09 0.08 RG 1.2 w 48 674 m 547 674 l S');

  // Key-value detail rows
  const rows: Array<[string, string]> = [
    [labels.organizerLabel, `${data.organizerClub} (${data.organizerEmail})`],
    [labels.eventLabel, data.eventName],
    [labels.venueLabel, data.venue],
    ...(data.tournamentName.trim()
      ? [[labels.tournamentLabel, data.tournamentName] as [string, string]]
      : []),
    [labels.categoryLabel, labels.categoryDisplay],
    [labels.dateLabel, data.tournamentDate],
    [labels.teamLabel, data.teamName],
    [labels.clubLabel, data.clubName],
    [labels.coachLabel, `${data.trainerName} (${data.trainerEmail})`],
    [labels.paymentStatusLabel, labels.paymentStatusValue],
  ];

  let y = 646;
  for (const [label, value] of rows) {
    text(48, y, 'F2', 10, label, [0.27, 0.31, 0.28]);
    text(215, y, 'F1', 10, value, [0.07, 0.09, 0.08]);
    cmds.push(`0.80 0.77 0.71 RG 0.5 w 48 ${y - 10} m 547 ${y - 10} l S`);
    y -= 28;
  }

  // Highlighted CHF Total Paid Box (Swiss Turf Green accent)
  const boxY = y - 58;
  cmds.push(`0.89 0.94 0.91 rg 48 ${boxY} 499 54 re f`);
  cmds.push(`0.04 0.31 0.20 RG 1.5 w 48 ${boxY} 499 54 re S`);
  text(68, boxY + 23, 'F2', 12, labels.amountPaidLabel, [0.04, 0.31, 0.2]);
  text(
    410,
    boxY + 21,
    'F2',
    18,
    formatChfAmount(data.amountChf),
    [0.04, 0.31, 0.2],
  );

  // Confirmation text (wrapped cleanly)
  const confLines = wrapLine(labels.confirmationText, 82);
  let confY = boxY - 30;
  for (const line of confLines) {
    text(48, confY, 'F1', 10, line, [0.27, 0.31, 0.28]);
    confY -= 15;
  }

  // Footer
  cmds.push('0.80 0.77 0.71 RG 0.6 w 48 82 m 547 82 l S');
  text(48, 64, 'F1', 8.5, labels.footerNote, [0.41, 0.45, 0.42]);

  const contentStream = cmds.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
    `6 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i++) {
    bytes[i] = pdf.charCodeAt(i) & 0xff;
  }
  return bytes;
}
