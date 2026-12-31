import { describe, expect, it } from 'vitest';
import {
  buildShiftIcs,
  computeRemainingShiftSpots,
  computeShiftArrivalTime,
  computeShiftCoverageSummary,
  findOverlappingShiftIds,
  generateShiftsForTournaments,
  generateShiftTimeBlockSeries,
  isValidShiftTimeWindow,
  shiftTimeSlotsOverlap,
} from '../shifts.js';
import type { OrganizerEventShiftPlan } from '../shifts.js';
import {
  buildShiftPlanCsv,
  buildShiftPlanPrintableHtml,
} from '../shiftExport.js';
import type { ShiftExportLabels } from '../shiftExport.js';

const exportLabels: ShiftExportLabels = {
  documentTitle: 'Helferplan',
  eventLabel: 'Anlass',
  clubLabel: 'Verein',
  venueLabel: 'Ort',
  datesLabel: 'Daten',
  coverageLabel: 'Besetzung',
  dateColumn: 'Datum',
  arrivalColumn: 'Eintreffen',
  timeColumn: 'Schicht',
  taskColumn: 'Aufgabe',
  categoryColumn: 'Bereich',
  modeColumn: 'Modus',
  locationColumn: 'Einsatzort',
  tournamentColumn: 'Turnier',
  volunteerColumn: 'Helfer/in',
  emailColumn: 'E-Mail',
  phoneColumn: 'Telefon',
  affiliationColumn: 'Team / Kind',
  sourceColumn: 'Quelle',
  statusColumn: 'Status',
  noteColumn: 'Notiz',
  contactColumn: 'Ressortleitung',
  openSlotLabel: 'Offen',
  emptyPlanLabel: 'Keine Schichten vorhanden.',
  footerNote: 'Erstellt mit Pitcheetah',
  categories: {
    SPIELBETRIEB: 'Spielbetrieb',
    FESTWIRTSCHAFT: 'Festwirtschaft',
    LOGISTIK: 'Logistik',
    SONSTIGES: 'Sonstiges',
  },
  modes: {
    OPEN_SELF_SIGNUP: 'Offene Anmeldung',
    ORGANIZER_ASSIGNED_ONLY: 'Nur OK-Zuteilung',
  },
  sources: {
    SELF_SIGNUP: 'Selbstanmeldung',
    ORGANIZER_ASSIGNED: 'OK-Zuteilung',
  },
  statuses: {
    PENDING_VERIFICATION: 'Ausstehend (30 Min.)',
    ASSIGNED: 'Eingeteilt',
    CONFIRMED: 'Bestätigt',
  },
};

describe('shifts domain', () => {
  it('computes arrival time and validates time windows', () => {
    expect(computeShiftArrivalTime('09:00', 15)).toBe('08:45');
    expect(computeShiftArrivalTime('00:05', 30)).toBe('00:00');
    expect(isValidShiftTimeWindow('08:45', '09:00', '12:00')).toBe(true);
    expect(isValidShiftTimeWindow('09:00', '09:00', '12:00')).toBe(true);
    expect(isValidShiftTimeWindow('09:15', '09:00', '12:00')).toBe(false);
    expect(isValidShiftTimeWindow('08:45', '12:00', '12:00')).toBe(false);
  });

  it('generates consecutive time-block series with arrival offsets', () => {
    const blocks = generateShiftTimeBlockSeries({
      date: '2026-06-13',
      fromTime: '08:00',
      toTime: '17:00',
      blockDurationMinutes: 180,
      arrivalOffsetMinutes: 15,
      headcountNeeded: 3,
      note: 'Standdienst',
    });

    expect(blocks).toEqual([
      {
        date: '2026-06-13',
        startTime: '08:00',
        endTime: '11:00',
        arrivalTime: '07:45',
        headcountNeeded: 3,
        note: 'Standdienst',
      },
      {
        date: '2026-06-13',
        startTime: '11:00',
        endTime: '14:00',
        arrivalTime: '10:45',
        headcountNeeded: 3,
        note: 'Standdienst',
      },
      {
        date: '2026-06-13',
        startTime: '14:00',
        endTime: '17:00',
        arrivalTime: '13:45',
        headcountNeeded: 3,
        note: 'Standdienst',
      },
    ]);
  });

  it('generates tournament-linked shifts using each scheduled tournament start/end time and skips unscheduled ones', () => {
    const generated = generateShiftsForTournaments({
      tournaments: [
        {
          id: 'tour-2',
          date: '2026-06-13',
          startTime: '13:00',
          maxTeams: 6,
          groupCount: 1,
          fieldCount: 2,
          playingMode: 'GROUP_ONLY',
          includeLowerPlacementGames: false,
          playTimeMinutes: 10,
          pauseMinutes: 2,
          withReferee: true,
        },
        {
          id: 'tour-1',
          date: '2026-06-13',
          startTime: '09:00',
          maxTeams: 6,
          groupCount: 1,
          fieldCount: 1,
          playingMode: 'GROUP_ONLY',
          includeLowerPlacementGames: false,
          playTimeMinutes: 10,
          pauseMinutes: 2,
          withReferee: true,
        },
        {
          id: 'tour-unscheduled',
          date: '',
          startTime: '',
          maxTeams: 6,
          groupCount: 1,
          fieldCount: 1,
          playingMode: 'GROUP_ONLY',
          includeLowerPlacementGames: false,
          playTimeMinutes: 10,
          pauseMinutes: 2,
          withReferee: true,
        },
      ],
      headcountPerTournament: 1,
      scaleByFieldCount: true,
      arrivalOffsetMinutes: 20,
      endBufferMinutes: 10,
      note: 'Pfeife mitbringen',
    });

    expect(generated).toHaveLength(2);
    // Chronologically sorted: tour-1 (09:00) before tour-2 (13:00)
    expect(generated[0]).toMatchObject({
      tournamentId: 'tour-1',
      date: '2026-06-13',
      arrivalTime: '08:40',
      startTime: '09:00',
      headcountNeeded: 1,
      note: 'Pfeife mitbringen',
    });
    expect(generated[1]).toMatchObject({
      tournamentId: 'tour-2',
      date: '2026-06-13',
      arrivalTime: '12:40',
      startTime: '13:00',
      headcountNeeded: 2, // scaled by fieldCount=2
      note: 'Pfeife mitbringen',
    });
    expect(generated[0]!.endTime > generated[0]!.startTime).toBe(true);
    expect(generated[1]!.endTime > generated[1]!.startTime).toBe(true);
  });

  it('computes coverage summary and remaining spots while ignoring expired guest holds', () => {
    const now = '2026-06-10T10:00:00.000Z';
    const assignments = [
      { status: 'CONFIRMED' as const },
      { status: 'ASSIGNED' as const },
      {
        status: 'PENDING_VERIFICATION' as const,
        expiresAt: '2026-06-10T10:25:00.000Z',
      },
      {
        status: 'PENDING_VERIFICATION' as const,
        expiresAt: '2026-06-10T09:59:00.000Z', // expired
      },
    ];

    expect(computeRemainingShiftSpots(4, assignments, now)).toBe(1);

    const summary = computeShiftCoverageSummary(
      [{ id: 't1' }, { id: 't2' }],
      [
        { headcountNeeded: 4, assignments },
        { headcountNeeded: 2, assignments: [] },
      ],
      now,
    );
    expect(summary).toEqual({
      totalSlots: 6,
      filledSlots: 3,
      confirmedSlots: 1,
      assignedSlots: 1,
      pendingVerificationSlots: 1,
      openSlots: 3,
      taskCount: 2,
      shiftCount: 2,
    });
  });

  it('detects intra-selection and existing time overlaps accurately', () => {
    const s1 = { id: 's1', date: '2026-06-13', startTime: '08:00', endTime: '11:00' };
    const s2 = { id: 's2', date: '2026-06-13', startTime: '11:00', endTime: '14:00' };
    const s3 = { id: 's3', date: '2026-06-13', startTime: '10:30', endTime: '13:00' };
    const s4 = { id: 's4', date: '2026-06-14', startTime: '08:00', endTime: '11:00' };

    expect(shiftTimeSlotsOverlap(s1, s2)).toBe(false);
    expect(shiftTimeSlotsOverlap(s1, s3)).toBe(true);
    expect(shiftTimeSlotsOverlap(s1, s4)).toBe(false);

    expect(findOverlappingShiftIds([s1, s2], [])).toEqual([]);
    expect(findOverlappingShiftIds([s1, s3], [])).toEqual(['s1', 's3']);
    expect(findOverlappingShiftIds([s2], [s3])).toEqual(['s2']);
  });

  it('generates RFC 5545 .ics calendar content with Europe/Zurich timezone and arrival alarm', () => {
    const ics = buildShiftIcs({
      eventName: 'Hallenturnier FC Muster',
      venue: 'Dreifachturnhalle Muster',
      organizerContactEmail: 'ok@fcmuster.ch',
      personalShiftUrl: 'https://pitcheetah.ch/my-shifts#token=abc123',
      nowIso: '2026-06-01T08:00:00.000Z',
      shifts: [
        {
          uid: 'sa_1',
          taskTitle: 'Festwirtschaft / Kiosk',
          date: '2026-06-13',
          arrivalTime: '08:45',
          startTime: '09:00',
          endTime: '12:00',
          location: 'Halle A',
          instructions: 'Kasse übernehmen',
          contact: { name: 'Sandra Keller', phone: '+41 79 123 45 67' },
        },
      ],
    });

    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('TZID:Europe/Zurich');
    expect(ics).toContain('DTSTART;TZID=Europe/Zurich:20260613T090000');
    expect(ics).toContain('DTEND;TZID=Europe/Zurich:20260613T120000');
    expect(ics).toContain('Eintreffen: 08:45 Uhr');
    expect(ics).toContain('TRIGGER:-PT15M');
    expect(ics).toContain('END:VCALENDAR');
  });

  it('builds formula-safe CSV and printable HTML binder exports', () => {
    const plan: OrganizerEventShiftPlan = {
      config: {
        eventId: 'ev_1',
        shiftSignupOpen: true,
        shiftSignupToken: 'secret-token-123456',
      },
      tasks: [
        {
          id: 'st_1',
          eventId: 'ev_1',
          title: 'Grill',
          category: 'FESTWIRTSCHAFT',
          location: 'Vorplatz',
          assignmentMode: 'OPEN_SELF_SIGNUP',
          defaultArrivalOffsetMinutes: 15,
          sortOrder: 0,
          createdAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-06-01T00:00:00.000Z',
        },
      ],
      shifts: [
        {
          id: 'sh_1',
          eventId: 'ev_1',
          taskId: 'st_1',
          date: '2026-06-13',
          arrivalTime: '10:45',
          startTime: '11:00',
          endTime: '14:00',
          headcountNeeded: 2,
          assignments: [
            {
              id: 'sa_1',
              eventId: 'ev_1',
              taskId: 'st_1',
              shiftId: 'sh_1',
              volunteerName: '=cmd|calc',
              volunteerEmail: 'parent@example.ch',
              clubTeamAffiliation: 'Junioren E1',
              source: 'SELF_SIGNUP',
              status: 'CONFIRMED',
              createdAt: '2026-06-01T00:00:00.000Z',
              updatedAt: '2026-06-01T00:00:00.000Z',
            },
          ],
          createdAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-06-01T00:00:00.000Z',
        },
      ],
      summary: {
        totalSlots: 2,
        filledSlots: 1,
        confirmedSlots: 1,
        assignedSlots: 0,
        pendingVerificationSlots: 0,
        openSlots: 1,
        taskCount: 1,
        shiftCount: 1,
      },
    };

    const csv = buildShiftPlanCsv({
      eventName: 'FC Muster Cup',
      clubName: 'FC Muster',
      venue: 'Sportplatz',
      dateRange: '13.06.2026',
      plan,
      tournamentLabels: {},
      labels: exportLabels,
      nowIso: '2026-06-10T10:00:00.000Z',
    });

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain("'=cmd|calc");
    expect(csv).toContain('Offen');

    const html = buildShiftPlanPrintableHtml({
      eventName: 'FC Muster Cup',
      clubName: 'FC Muster',
      venue: 'Sportplatz',
      dateRange: '13.06.2026',
      plan,
      tournamentLabels: {},
      labels: exportLabels,
      nowIso: '2026-06-10T10:00:00.000Z',
    });

    expect(html).toContain('Helferplan — FC Muster Cup');
    expect(html).toContain('10:45');
    expect(html).toContain('Offen');
  });
});
