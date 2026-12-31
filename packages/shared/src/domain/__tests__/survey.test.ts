import { describe, expect, it } from 'vitest';
import {
  aggregateSurveyDebrief,
  computeSurveyClosesAt,
  computeSurveyRecipientsAndEligibility,
  createDefaultSurveyConfig,
  escapeCsvCell,
  formatSurveyCsvFilename,
  formatSurveyPdfFilename,
  generateSurveyDebriefCsv,
  generateSurveyDebriefPdfBytes,
  getEffectiveSurveyStatus,
  submitSurveyResponseInputSchema,
  surveyConfigInputSchema,
} from '../../index.js';
import type {
  SurveyExportLabels,
  SurveyResponseRecord,
  SurveyTournamentMeta,
} from '../../index.js';

const sampleTournaments: SurveyTournamentMeta[] = [
  {
    id: 'tour-1',
    customName: 'Junioren E — 1. Stärkeklasse',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_1'],
    date: '2026-06-13',
    startTime: '09:00',
    registrationStatus: 'FINISHED',
  },
  {
    id: 'tour-2',
    customName: 'Junioren D7 — 2. Stärkeklasse',
    sfvCategory: 'JUNIOREN_D7',
    strengthLevels: ['LEVEL_2'],
    date: '2026-06-13',
    startTime: '14:00',
    registrationStatus: 'FINISHED',
  },
  {
    id: 'tour-cancelled',
    customName: 'Junioren C — Offen',
    sfvCategory: 'JUNIOREN_C',
    strengthLevels: ['OPEN'],
    date: '2026-06-14',
    startTime: '09:00',
    registrationStatus: 'CANCELLED',
  },
];

const testExportLabels: SurveyExportLabels = {
  documentTitle: 'Turnier-Feedback Auswertung',
  documentSubtitle: 'Anonyme Rückmeldungen der teilnehmenden Trainer:innen',
  eventLabel: 'Anlass',
  clubLabel: 'Verein',
  datesLabel: 'Datum',
  statusLabel: 'Status',
  responseRateLabel: 'Rücklaufquote',
  overallSectionTitle: 'Gesamtergebnis',
  byTournamentSectionTitle: 'Auswertung pro Turnier',
  commentsSectionTitle: 'Freitext-Rückmeldungen',
  customQuestionsSectionTitle: 'Eigene Fragen',
  followUpSectionTitle: 'Rückmeldewünsche (Opt-in)',
  tournamentsColumn: 'Turniere',
  overallSatisfaction: 'Gesamtzufriedenheit',
  communicationAndRegistration: 'Kommunikation & Anmeldung',
  scheduleAndWaitingTimes: 'Spielplan & Wartezeiten',
  playingFormatAndFields: 'Spielformat & Felder',
  refereeingAndFairPlay: 'Schiedsrichter & Fair Play',
  cateringAndHospitality: 'Festwirtschaft & Verpflegung',
  returnNextYear: 'Nächstes Jahr wieder dabei?',
  whatWentWell: 'Was lief besonders gut?',
  whatCanImprove: 'Was können wir verbessern?',
  followUpName: 'Kontakt Name',
  followUpEmail: 'Kontakt E-Mail',
  returnYes: 'Ja',
  returnMaybe: 'Vielleicht',
  returnNo: 'Nein',
  noResponsesLabel: 'Keine Rückmeldungen vorhanden.',
  responsesUnit: 'Antworten',
  footerNote: 'Erstellt mit Pitcheetah — Anonyme Auswertung ohne Spielerdaten.',
};

describe('Survey domain rules & lifecycle', () => {
  it('computes closesAt exactly 14 days after sentAt and derives auto-close', () => {
    const sentAt = '2026-06-15T10:00:00.000Z';
    const closesAt = computeSurveyClosesAt(sentAt);
    expect(closesAt).toBe('2026-06-29T10:00:00.000Z');

    expect(
      getEffectiveSurveyStatus(
        { status: 'OPEN', closesAt },
        '2026-06-29T09:59:59.000Z',
      ),
    ).toEqual({ status: 'OPEN', autoClosed: false });

    expect(
      getEffectiveSurveyStatus(
        { status: 'OPEN', closesAt },
        '2026-06-29T10:00:00.000Z',
      ),
    ).toEqual({
      status: 'CLOSED',
      closedAt: '2026-06-29T10:00:00.000Z',
      autoClosed: true,
    });
  });

  it('deduplicates verified coaches across CONFIRMED/PAID registrations and excludes NO_SHOW/CANCELLED/unverified', () => {
    const result = computeSurveyRecipientsAndEligibility({
      eventPublished: true,
      surveyStatus: 'DRAFT',
      tournaments: sampleTournaments,
      registrations: [
        // Same coach across 2 finished tournaments with different casing -> 1 invitation with both tournaments
        {
          tournamentId: 'tour-1',
          status: 'PAID',
          trainerEmail: 'Coach.One@Club.ch ',
          trainerEmailVerified: true,
        },
        {
          tournamentId: 'tour-2',
          status: 'CONFIRMED',
          trainerEmail: 'coach.one@club.ch',
          trainerEmailVerified: true,
        },
        // Second verified coach in 1 tournament
        {
          tournamentId: 'tour-2',
          status: 'CONFIRMED',
          trainerEmail: 'coach.two@club.ch',
          trainerEmailVerified: true,
        },
        // Excluded statuses
        {
          tournamentId: 'tour-1',
          status: 'NO_SHOW',
          trainerEmail: 'noshow@club.ch',
          trainerEmailVerified: true,
        },
        {
          tournamentId: 'tour-1',
          status: 'CANCELLED',
          trainerEmail: 'cancelled@club.ch',
          trainerEmailVerified: true,
        },
        {
          tournamentId: 'tour-1',
          status: 'WAITLISTED',
          trainerEmail: 'waitlist@club.ch',
          trainerEmailVerified: true,
        },
        {
          tournamentId: 'tour-1',
          status: 'PENDING',
          trainerEmail: 'pending@club.ch',
          trainerEmailVerified: true,
        },
        // Excluded unverified coach
        {
          tournamentId: 'tour-1',
          status: 'CONFIRMED',
          trainerEmail: 'unverified@club.ch',
          trainerEmailVerified: false,
        },
        // Registration on cancelled tournament ignored
        {
          tournamentId: 'tour-cancelled',
          status: 'PAID',
          trainerEmail: 'other@club.ch',
          trainerEmailVerified: true,
        },
      ],
    });

    expect(result.eligibility).toEqual({
      allTournamentsFinished: true,
      activeTournamentsCount: 2,
      finishedTournamentsCount: 2,
      eligibleCoachCount: 2,
      unverifiedCoachCount: 1,
      canSend: true,
    });
    expect(result.recipients).toEqual([
      {
        email: 'coach.one@club.ch',
        eligibleTournamentIds: ['tour-1', 'tour-2'],
      },
      {
        email: 'coach.two@club.ch',
        eligibleTournamentIds: ['tour-2'],
      },
    ]);
  });

  it('blocks sending while any non-cancelled tournament is not FINISHED', () => {
    const result = computeSurveyRecipientsAndEligibility({
      eventPublished: true,
      surveyStatus: 'DRAFT',
      tournaments: [
        sampleTournaments[0],
        { ...sampleTournaments[1], registrationStatus: 'LIVE' },
      ],
      registrations: [
        {
          tournamentId: 'tour-1',
          status: 'PAID',
          trainerEmail: 'coach@club.ch',
          trainerEmailVerified: true,
        },
      ],
    });
    expect(result.eligibility.allTournamentsFinished).toBe(false);
    expect(result.eligibility.canSend).toBe(false);
  });
});

describe('Survey aggregation & exports', () => {
  it('aggregates overall and per-tournament stats, custom questions, and neutral UUID ordering', () => {
    const config = {
      ...createDefaultSurveyConfig(),
      customQuestions: [
        { id: 'q-park', type: 'RATING_1_5' as const, prompt: 'Parkplatzsituation' },
        { id: 'q-wish', type: 'TEXT' as const, prompt: 'Wunsch für nächste Ausgabe' },
      ],
    };

    const responses: SurveyResponseRecord[] = [
      {
        id: 'resp-b',
        eventId: 'ev-1',
        tournamentIds: ['tour-1'],
        overallSatisfaction: 5,
        communicationAndRegistration: 4,
        returnNextYear: 'YES',
        whatWentWell: 'Super Organisation!',
        customAnswers: [
          { questionId: 'q-park', rating: 4 },
          { questionId: 'q-wish', text: 'Mehr Schattenplätze' },
        ],
      },
      {
        id: 'resp-a',
        eventId: 'ev-1',
        tournamentIds: ['tour-1', 'tour-2'],
        overallSatisfaction: 3,
        communicationAndRegistration: 5,
        returnNextYear: 'MAYBE',
        whatCanImprove: '=SUM(A1:A2) kürzere Pausen',
        customAnswers: [{ questionId: 'q-park', rating: 2 }],
        followUpContact: { name: 'Marco Keller', email: 'marco@fc.ch' },
      },
    ];

    const summary = aggregateSurveyDebrief({
      config,
      tournaments: sampleTournaments,
      responses,
      invitedCount: 4,
      submittedCount: 2,
    });

    expect(summary.responseCount).toBe(2);
    expect(summary.responseRate).toBe(0.5);
    expect(summary.overall.overallSatisfaction).toEqual({
      count: 2,
      average: 4,
      distribution: [0, 0, 1, 0, 1],
    });
    expect(summary.overall.communicationAndRegistration?.average).toBe(4.5);
    expect(summary.overall.returnNextYear).toEqual({
      yes: 1,
      maybe: 1,
      no: 0,
      total: 2,
    });
    // Neutral UUID order: resp-a before resp-b (opposite of input insertion order)
    expect(summary.responses[0].overallSatisfaction).toBe(3);
    expect(summary.responses[1].overallSatisfaction).toBe(5);

    // Per-tournament breakdown includes both finished tournaments (excludes cancelled)
    expect(summary.byTournament).toHaveLength(2);
    expect(summary.byTournament[0].tournamentId).toBe('tour-1');
    expect(summary.byTournament[0].aggregate.responseCount).toBe(2);
    expect(summary.byTournament[1].tournamentId).toBe('tour-2');
    expect(summary.byTournament[1].aggregate.responseCount).toBe(1);
    expect(summary.byTournament[1].aggregate.overallSatisfaction.average).toBe(3);

    expect(summary.followUpContacts).toEqual([
      {
        name: 'Marco Keller',
        email: 'marco@fc.ch',
        tournamentIds: ['tour-1', 'tour-2'],
      },
    ]);

    // CSV export with formula injection protection
    expect(escapeCsvCell('=1+1')).toBe("'=1+1");
    expect(escapeCsvCell('+cmd')).toBe("'+cmd");
    expect(escapeCsvCell('-danger')).toBe("'-danger");
    expect(escapeCsvCell('@evil')).toBe("'@evil");

    const exportInput = {
      eventName: 'Hallenturnier FC Beispiel',
      clubName: 'FC Beispiel',
      dateRange: '13.06.2026',
      statusLabel: 'Offen',
      invitedCount: 4,
      submittedCount: 2,
      config,
      summary,
      tournamentLabels: {
        'tour-1': 'Junioren E',
        'tour-2': 'Junioren D7',
      },
      labels: testExportLabels,
    };

    const csv = generateSurveyDebriefCsv(exportInput);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain("'=SUM(A1:A2) kürzere Pausen");
    expect(csv).toContain('Marco Keller');
    expect(formatSurveyCsvFilename('Hallenturnier FC Beispiel')).toBe(
      'Feedback_Hallenturnier_FC_Beispiel.csv',
    );
    expect(formatSurveyPdfFilename('Hallenturnier FC Beispiel')).toBe(
      'Feedback_Auswertung_Hallenturnier_FC_Beispiel.pdf',
    );

    const pdfBytes = generateSurveyDebriefPdfBytes(exportInput);
    const pdfText = new TextDecoder('latin1').decode(pdfBytes);
    expect(pdfText.startsWith('%PDF-1.4\n')).toBe(true);
    expect(pdfText.endsWith('%%EOF\n')).toBe(true);
    expect(pdfText).toContain('Hallenturnier FC Beispiel');
    expect(pdfText).toContain('4.00 / 5.00');
  });

  it('validates survey config and submission schemas strictly', () => {
    expect(
      surveyConfigInputSchema.safeParse({
        defaultQuestions: {
          ...createDefaultSurveyConfig().defaultQuestions,
          overallSatisfaction: false,
        },
        customQuestions: [],
      }).success,
    ).toBe(false);

    expect(
      surveyConfigInputSchema.safeParse({
        defaultQuestions: createDefaultSurveyConfig().defaultQuestions,
        customQuestions: [
          { type: 'TEXT', prompt: 'Q1' },
          { type: 'TEXT', prompt: 'Q2' },
          { type: 'TEXT', prompt: 'Q3' },
          { type: 'TEXT', prompt: 'Q4' },
        ],
      }).success,
    ).toBe(false);

    expect(
      submitSurveyResponseInputSchema.safeParse({
        token: 'a'.repeat(32),
        overallSatisfaction: 5,
      }).success,
    ).toBe(true);

    expect(
      submitSurveyResponseInputSchema.safeParse({
        token: 'a'.repeat(32),
        overallSatisfaction: 6,
      }).success,
    ).toBe(false);
  });
});
