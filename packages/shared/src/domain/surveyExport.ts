import type {
  SurveyConfig,
  SurveyDebriefSummary,
  SurveyRatingAggregate,
  SurveyReturnIntent,
} from './survey.js';

export interface SurveyExportLabels {
  documentTitle: string;
  documentSubtitle: string;
  eventLabel: string;
  clubLabel: string;
  datesLabel: string;
  statusLabel: string;
  responseRateLabel: string;
  overallSectionTitle: string;
  byTournamentSectionTitle: string;
  commentsSectionTitle: string;
  customQuestionsSectionTitle: string;
  followUpSectionTitle: string;
  tournamentsColumn: string;
  overallSatisfaction: string;
  communicationAndRegistration: string;
  scheduleAndWaitingTimes: string;
  playingFormatAndFields: string;
  refereeingAndFairPlay: string;
  cateringAndHospitality: string;
  returnNextYear: string;
  whatWentWell: string;
  whatCanImprove: string;
  followUpName: string;
  followUpEmail: string;
  returnYes: string;
  returnMaybe: string;
  returnNo: string;
  noResponsesLabel: string;
  responsesUnit: string;
  footerNote: string;
}

export interface SurveyExportInput {
  eventName: string;
  clubName: string;
  dateRange: string;
  statusLabel: string;
  invitedCount: number;
  submittedCount: number;
  config: SurveyConfig;
  summary: SurveyDebriefSummary;
  tournamentLabels: Record<string, string>;
  labels: SurveyExportLabels;
}

function sanitizeFilenamePart(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40) || 'Anlass';
}

export function formatSurveyCsvFilename(eventName: string): string {
  return `Feedback_${sanitizeFilenamePart(eventName)}.csv`;
}

export function formatSurveyPdfFilename(eventName: string): string {
  return `Feedback_Auswertung_${sanitizeFilenamePart(eventName)}.pdf`;
}

/**
 * Escapes a single CSV cell per RFC 4180 and neutralizes spreadsheet formula injection
 * (cells starting with =, +, -, @, tab, or CR are prefixed with a single quote).
 */
export function escapeCsvCell(raw: string | number | undefined | null): string {
  if (raw === undefined || raw === null) return '';
  let text = String(raw);
  if (text.length > 0 && /^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  const needsQuotes = /[;"\r\n,]/.test(text);
  if (!needsQuotes) return text;
  return `"${text.replaceAll('"', '""')}"`;
}

function formatReturnIntent(
  value: SurveyReturnIntent | undefined,
  labels: SurveyExportLabels,
): string {
  if (value === 'YES') return labels.returnYes;
  if (value === 'MAYBE') return labels.returnMaybe;
  if (value === 'NO') return labels.returnNo;
  return '';
}

/**
 * Generates a UTF-8 (with BOM) semicolon-delimited CSV containing one row per
 * decoupled anonymous response for Swiss Excel / Numbers / LibreOffice import.
 */
export function generateSurveyDebriefCsv(input: SurveyExportInput): string {
  const { config, summary, tournamentLabels, labels } = input;
  const dq = config.defaultQuestions;
  const headers: string[] = [labels.tournamentsColumn, labels.overallSatisfaction];

  if (dq.communicationAndRegistration) headers.push(labels.communicationAndRegistration);
  if (dq.scheduleAndWaitingTimes) headers.push(labels.scheduleAndWaitingTimes);
  if (dq.playingFormatAndFields) headers.push(labels.playingFormatAndFields);
  if (dq.refereeingAndFairPlay) headers.push(labels.refereeingAndFairPlay);
  if (dq.cateringAndHospitality) headers.push(labels.cateringAndHospitality);
  if (dq.returnNextYear) headers.push(labels.returnNextYear);
  if (dq.whatWentWell) headers.push(labels.whatWentWell);
  if (dq.whatCanImprove) headers.push(labels.whatCanImprove);

  for (const custom of config.customQuestions) {
    headers.push(custom.prompt);
  }
  headers.push(labels.followUpName, labels.followUpEmail);

  const lines: string[] = [headers.map(escapeCsvCell).join(';')];

  for (const response of summary.responses) {
    const tourNames = response.tournamentIds
      .map((id) => tournamentLabels[id] ?? id)
      .join(' | ');
    const row: Array<string | number | undefined> = [
      tourNames,
      response.overallSatisfaction,
    ];
    if (dq.communicationAndRegistration) row.push(response.communicationAndRegistration);
    if (dq.scheduleAndWaitingTimes) row.push(response.scheduleAndWaitingTimes);
    if (dq.playingFormatAndFields) row.push(response.playingFormatAndFields);
    if (dq.refereeingAndFairPlay) row.push(response.refereeingAndFairPlay);
    if (dq.cateringAndHospitality) row.push(response.cateringAndHospitality);
    if (dq.returnNextYear) row.push(formatReturnIntent(response.returnNextYear, labels));
    if (dq.whatWentWell) row.push(response.whatWentWell);
    if (dq.whatCanImprove) row.push(response.whatCanImprove);

    for (const custom of config.customQuestions) {
      const answer = response.customAnswers.find((a) => a.questionId === custom.id);
      row.push(custom.type === 'RATING_1_5' ? answer?.rating : answer?.text);
    }
    row.push(response.followUpContact?.name, response.followUpContact?.email);
    lines.push(row.map(escapeCsvCell).join(';'));
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

function encodePdfText(input: string): string {
  const winAnsiMap: Record<number, number> = {
    0x2013: 0x96,
    0x2014: 0x97,
    0x2018: 0x91,
    0x2019: 0x92,
    0x201c: 0x93,
    0x201d: 0x94,
    0x20ac: 0x80,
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
      byte = 0x3f;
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

function wrapText(text: string, maxChars: number): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const result: string[] = [];
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= maxChars) {
        current += ` ${word}`;
      } else {
        result.push(current);
        current = word;
      }
    }
    if (current) result.push(current);
  }
  return result.length > 0 ? result : [''];
}

function formatScore(agg: SurveyRatingAggregate | undefined): string {
  if (!agg || agg.count === 0 || agg.average === null) return '-';
  return `${agg.average.toFixed(2)} / 5.00 (n=${agg.count})`;
}

/**
 * Generates a valid, self-contained multi-page A4 PDF 1.4 debrief report with zero external dependencies.
 * Never includes player data or respondent invitation identifiers.
 */
export function generateSurveyDebriefPdfBytes(input: SurveyExportInput): Uint8Array {
  const { config, summary, tournamentLabels, labels } = input;
  const dq = config.defaultQuestions;
  const pages: string[][] = [];
  let cmds: string[] = [];
  let y = 780;

  const pushText = (
    x: number,
    yPos: number,
    font: 'F1' | 'F2',
    size: number,
    value: string,
    rgb: [number, number, number] = [0.07, 0.09, 0.08],
  ) => {
    cmds.push(
      `BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x} ${yPos} Tm (${encodePdfText(value)}) Tj ET`,
    );
  };

  const startNewPage = (firstPage: boolean) => {
    if (cmds.length > 0) {
      pages.push(cmds);
    }
    cmds = [];
    if (firstPage) {
      cmds.push('0.07 0.09 0.08 rg 48 726 499 68 re f');
      pushText(68, 766, 'F2', 11, 'PITCHEETAH', [0.95, 0.75, 0.13]);
      pushText(68, 742, 'F2', 18, labels.documentTitle.toUpperCase(), [0.98, 0.97, 0.95]);
      const pct = Math.round(summary.responseRate * 100);
      pushText(380, 764, 'F1', 9, labels.responseRateLabel, [0.75, 0.78, 0.76]);
      pushText(
        380,
        746,
        'F2',
        12,
        `${input.submittedCount} / ${input.invitedCount} (${pct}%)`,
        [0.98, 0.97, 0.95],
      );
      pushText(48, 706, 'F1', 10, labels.documentSubtitle, [0.27, 0.31, 0.28]);
      pushText(
        48,
        690,
        'F1',
        9.5,
        `${labels.eventLabel}: ${input.eventName}  |  ${labels.clubLabel}: ${input.clubName}  |  ${labels.datesLabel}: ${input.dateRange}`,
        [0.27, 0.31, 0.28],
      );
      pushText(48, 675, 'F1', 9, `${labels.statusLabel}: ${input.statusLabel}`, [0.41, 0.45, 0.42]);
      cmds.push('0.07 0.09 0.08 RG 1.1 w 48 665 m 547 665 l S');
      y = 644;
    } else {
      pushText(48, 792, 'F2', 9.5, `PITCHEETAH — ${input.eventName}`, [0.41, 0.45, 0.42]);
      cmds.push('0.80 0.77 0.71 RG 0.6 w 48 782 m 547 782 l S');
      y = 760;
    }
  };

  const ensureSpace = (needed: number) => {
    if (y - needed < 76) {
      startNewPage(false);
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(34);
    y -= 6;
    pushText(48, y, 'F2', 12, title.toUpperCase(), [0.04, 0.31, 0.2]);
    cmds.push(`0.04 0.31 0.20 RG 0.8 w 48 ${y - 6} m 547 ${y - 6} l S`);
    y -= 22;
  };

  const drawKeyValue = (label: string, value: string) => {
    ensureSpace(20);
    pushText(48, y, 'F2', 9.5, label, [0.27, 0.31, 0.28]);
    pushText(310, y, 'F1', 9.5, value, [0.07, 0.09, 0.08]);
    cmds.push(`0.88 0.86 0.82 RG 0.4 w 48 ${y - 6} m 547 ${y - 6} l S`);
    y -= 18;
  };

  const drawBulletLines = (prefix: string, body: string) => {
    const lines = wrapText(body, 82);
    ensureSpace(lines.length * 14 + 8);
    lines.forEach((line, idx) => {
      pushText(54, y, idx === 0 ? 'F1' : 'F1', 9.5, idx === 0 ? `${prefix}${line}` : `  ${line}`);
      y -= 13.5;
    });
    y -= 3;
  };

  startNewPage(true);

  // 1. Overall summary
  drawSectionHeading(labels.overallSectionTitle);
  if (summary.responseCount === 0) {
    pushText(48, y, 'F1', 10, labels.noResponsesLabel, [0.41, 0.45, 0.42]);
    y -= 20;
  } else {
    drawKeyValue(labels.overallSatisfaction, formatScore(summary.overall.overallSatisfaction));
    if (dq.communicationAndRegistration) {
      drawKeyValue(
        labels.communicationAndRegistration,
        formatScore(summary.overall.communicationAndRegistration),
      );
    }
    if (dq.scheduleAndWaitingTimes) {
      drawKeyValue(
        labels.scheduleAndWaitingTimes,
        formatScore(summary.overall.scheduleAndWaitingTimes),
      );
    }
    if (dq.playingFormatAndFields) {
      drawKeyValue(
        labels.playingFormatAndFields,
        formatScore(summary.overall.playingFormatAndFields),
      );
    }
    if (dq.refereeingAndFairPlay) {
      drawKeyValue(
        labels.refereeingAndFairPlay,
        formatScore(summary.overall.refereeingAndFairPlay),
      );
    }
    if (dq.cateringAndHospitality) {
      drawKeyValue(
        labels.cateringAndHospitality,
        formatScore(summary.overall.cateringAndHospitality),
      );
    }
    if (dq.returnNextYear && summary.overall.returnNextYear) {
      const r = summary.overall.returnNextYear;
      drawKeyValue(
        labels.returnNextYear,
        `${labels.returnYes}: ${r.yes}  |  ${labels.returnMaybe}: ${r.maybe}  |  ${labels.returnNo}: ${r.no}`,
      );
    }
  }

  // 2. Custom questions
  if (summary.overall.customQuestions.length > 0 && summary.responseCount > 0) {
    drawSectionHeading(labels.customQuestionsSectionTitle);
    for (const q of summary.overall.customQuestions) {
      if (q.type === 'RATING_1_5') {
        drawKeyValue(q.prompt, formatScore(q.rating));
      } else {
        ensureSpace(22);
        pushText(48, y, 'F2', 9.5, q.prompt, [0.27, 0.31, 0.28]);
        y -= 15;
        if (!q.answers || q.answers.length === 0) {
          pushText(54, y, 'F1', 9, '-', [0.41, 0.45, 0.42]);
          y -= 14;
        } else {
          for (const answer of q.answers) {
            drawBulletLines('- ', answer.text);
          }
        }
      }
    }
  }

  // 3. Per-tournament breakdown
  if (summary.byTournament.length > 0) {
    drawSectionHeading(labels.byTournamentSectionTitle);
    for (const item of summary.byTournament) {
      ensureSpace(44);
      const tLabel = tournamentLabels[item.tournamentId] ?? item.customName;
      pushText(
        48,
        y,
        'F2',
        10.5,
        `${tLabel} (${item.aggregate.responseCount} ${labels.responsesUnit})`,
        [0.07, 0.09, 0.08],
      );
      y -= 15;
      if (item.aggregate.responseCount === 0) {
        pushText(54, y, 'F1', 9, labels.noResponsesLabel, [0.41, 0.45, 0.42]);
        y -= 16;
      } else {
        const parts: string[] = [
          `${labels.overallSatisfaction}: ${formatScore(item.aggregate.overallSatisfaction)}`,
        ];
        if (dq.returnNextYear && item.aggregate.returnNextYear) {
          const r = item.aggregate.returnNextYear;
          parts.push(
            `${labels.returnNextYear}: ${labels.returnYes} ${r.yes} / ${labels.returnMaybe} ${r.maybe} / ${labels.returnNo} ${r.no}`,
          );
        }
        drawBulletLines('', parts.join('  |  '));
      }
    }
  }

  // 4. Free-text comments
  if (
    summary.overall.whatWentWell.length > 0 ||
    summary.overall.whatCanImprove.length > 0
  ) {
    drawSectionHeading(labels.commentsSectionTitle);
    if (summary.overall.whatWentWell.length > 0) {
      ensureSpace(22);
      pushText(48, y, 'F2', 10, labels.whatWentWell, [0.04, 0.31, 0.2]);
      y -= 15;
      for (const c of summary.overall.whatWentWell) {
        const scope = c.tournamentIds.map((id) => tournamentLabels[id] ?? id).join(', ');
        drawBulletLines('- ', scope ? `[${scope}] ${c.text}` : c.text);
      }
    }
    if (summary.overall.whatCanImprove.length > 0) {
      ensureSpace(22);
      pushText(48, y, 'F2', 10, labels.whatCanImprove, [0.55, 0.22, 0.1]);
      y -= 15;
      for (const c of summary.overall.whatCanImprove) {
        const scope = c.tournamentIds.map((id) => tournamentLabels[id] ?? id).join(', ');
        drawBulletLines('- ', scope ? `[${scope}] ${c.text}` : c.text);
      }
    }
  }

  // 5. Opt-in follow-up contacts
  if (summary.followUpContacts.length > 0) {
    drawSectionHeading(labels.followUpSectionTitle);
    for (const contact of summary.followUpContacts) {
      const scope = contact.tournamentIds
        .map((id) => tournamentLabels[id] ?? id)
        .join(', ');
      const info = [contact.name, contact.email].filter(Boolean).join(' — ');
      drawBulletLines('- ', scope ? `${info} (${scope})` : info);
    }
  }

  pages.push(cmds);

  // Add footer with page number on every page
  const totalPages = pages.length;
  pages.forEach((pageCmds, index) => {
    pageCmds.push('0.80 0.77 0.71 RG 0.6 w 48 56 m 547 56 l S');
    pageCmds.push(
      `BT /F1 8.5 Tf 0.41 0.45 0.42 rg 1 0 0 1 48 42 Tm (${encodePdfText(labels.footerNote)}) Tj ET`,
    );
    pageCmds.push(
      `BT /F1 8.5 Tf 0.41 0.45 0.42 rg 1 0 0 1 495 42 Tm (${encodePdfText(`${index + 1} / ${totalPages}`)}) Tj ET`,
    );
  });

  // Build PDF 1.4 objects
  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold,
  // then pairs of (Page, Content) starting at object 5
  const pageObjIds: number[] = [];
  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(''); // placeholder for object 2 (Pages)
  objects.push(
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
  );
  objects.push(
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
  );

  let nextId = 5;
  for (const pageCmds of pages) {
    const pageId = nextId++;
    const contentId = nextId++;
    pageObjIds.push(pageId);
    const stream = pageCmds.join('\n');
    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`,
    );
    objects.push(
      `${contentId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    );
  }

  objects[1] = `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>\nendobj\n`;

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
