import { describe, expect, it } from 'vitest';
import {
  PROTOTYPE_NOW_DATE,
  PROTOTYPE_NOW_TIME,
} from '@pitcheetah/shared/domain/clock';
import {
  calculateTournamentDurationMinutes,
  isTournamentScheduled,
  parseTimeMinutes,
} from '@pitcheetah/shared/domain/planner';
import {
  canTrainerCancelRegistration,
  canTransitionRegistrationStatus,
  canUnpublishEvent,
  checkSfvPlayerAge,
  countConfirmedTeams,
  formatFullTeamName,
  getInitialRegistrationStatus,
  getSfvAllowedBirthYears,
  getValidGroupCounts,
  getValidPlayingModes,
  isActiveConfirmedRegistration,
  isRegistrationWindowOpen,
  isSfvPlayerBirthYearValid,
  isTournamentFull,
  requiresCancellationPolicyConfirmation,
  toggleStrengthLevel,
} from '@pitcheetah/shared/domain/sfv';
import { getEventDataPurgeDate } from '@pitcheetah/shared/domain/retention';
import {
  generateScheduleForGroups,
  moveTeamBetweenGroups,
  swapTeamsInGroups,
} from '@pitcheetah/shared/domain/schedule';
import {
  getRulePresetForCategory,
  PLAYING_FORMATS,
  RULE_PRESETS,
} from '@pitcheetah/shared/domain/regulations';
import { createSeedEvents } from '../seed';
import type { Group } from '@pitcheetah/shared/domain/types';

describe('SFV categories, visibility lifecycle, and group editing rules', () => {
  it('verifies official SFV 2026/27 categories and birth-year eligibility (D7=2014-2015 + 2016, D9, FF-7/9/11/14)', () => {
    // Season 2026/27 (date 2027-01-30 -> seasonStartYear = 2026)
    const d7 = getSfvAllowedBirthYears('JUNIOREN_D7', '2027-01-30');
    expect(d7.seasonLabel).toBe('2026/27');
    expect(d7.minBirthYear).toBe(2014);
    expect(d7.maxBirthYear).toBe(2015);
    expect(d7.allowedLowerBirthYear).toBe(2016);
    expect(d7.allowedSummary).toBe('2014–2015 (+2016)');

    const d9 = getSfvAllowedBirthYears('JUNIOREN_D9', '2027-01-30');
    expect(d9.allowedSummary).toBe('2013–2015 (+2016)');

    const ff7 = getSfvAllowedBirthYears('JUNIORINNEN_FF7', '2027-01-30');
    expect(ff7.allowedSummary).toBe('2020–2021 (+2022)');
    const ff9 = getSfvAllowedBirthYears('JUNIORINNEN_FF9', '2027-01-30');
    expect(ff9.allowedSummary).toBe('2018–2019 (+2020)');
    const ff11 = getSfvAllowedBirthYears('JUNIORINNEN_FF11', '2027-01-30');
    expect(ff11.allowedSummary).toBe('2016–2017 (+2018)');
    const ff14 = getSfvAllowedBirthYears('JUNIORINNEN_FF14', '2027-01-30');
    expect(ff14.allowedSummary).toBe('2013–2015 (+2016)');

    // D7 player age checks in 2026/27: 2014 & 2015 regular, 2016 oldest lower year (allowed), 2013 over-age, 2017 under-age
    expect(checkSfvPlayerAge('JUNIOREN_D7', '2014-01-15', '2027-01-30')).toBe('ELIGIBLE');
    expect(checkSfvPlayerAge('JUNIOREN_D7', '2015-06-01', '2027-01-30')).toBe('ELIGIBLE');
    expect(checkSfvPlayerAge('JUNIOREN_D7', '2016-03-10', '2027-01-30')).toBe('YOUNGER_PLAYING_UP');
    expect(isSfvPlayerBirthYearValid('YOUNGER_PLAYING_UP')).toBe(true);
    expect(checkSfvPlayerAge('JUNIOREN_D7', '2013-12-31', '2027-01-30')).toBe('OVER_AGE');
    expect(isSfvPlayerBirthYearValid('OVER_AGE')).toBe(false);
    expect(checkSfvPlayerAge('JUNIOREN_D7', '2017-02-01', '2027-01-30')).toBe('UNDER_AGE');
    expect(isSfvPlayerBirthYearValid('UNDER_AGE')).toBe(false);

    // FF-11 player age checks in 2026/27: 2016-2017 regular, 2018 lower year allowed, 2015 over-age, 2019 under-age
    expect(checkSfvPlayerAge('JUNIORINNEN_FF11', '2015-05-01', '2027-01-30')).toBe('OVER_AGE');
    expect(checkSfvPlayerAge('JUNIORINNEN_FF11', '2016-05-01', '2027-01-30')).toBe('ELIGIBLE');
    expect(checkSfvPlayerAge('JUNIORINNEN_FF11', '2018-05-01', '2027-01-30')).toBe('YOUNGER_PLAYING_UP');
    expect(checkSfvPlayerAge('JUNIORINNEN_FF11', '2019-05-01', '2027-01-30')).toBe('UNDER_AGE');
  });

  it('computes automatic 3-month event data purge date after event end date', () => {
    expect(getEventDataPurgeDate('2027-01-31')).toBe('2027-04-30');
  });

  it('enforces private-by-default and scheduled registration opening window', () => {
    const now = new Date('2026-12-19T12:00:00Z');
    expect(isRegistrationWindowOpen({ published: false }, now)).toBe(false);
    expect(
      isRegistrationWindowOpen(
        {
          published: true,
          registrationOpensAt: '2026-12-20T08:00:00Z',
          registrationClosesAt: '2026-12-21T08:00:00Z',
        },
        now,
      ),
    ).toBe(false);
    expect(
      isRegistrationWindowOpen(
        {
          published: true,
          registrationOpensAt: '2026-12-19T08:00:00Z',
          registrationClosesAt: '2026-12-20T08:00:00Z',
        },
        now,
      ),
    ).toBe(true);
    expect(
      isRegistrationWindowOpen(
        {
          published: true,
          registrationOpensAt: '2026-12-19T08:00:00Z',
          registrationClosesAt: '2026-12-19T12:00:00Z',
        },
        now,
      ),
    ).toBe(false);
    expect(
      isRegistrationWindowOpen(
        { published: true, registrationOpensAt: '2026-12-19T08:00:00Z' },
        now,
      ),
    ).toBe(false);
  });

  it('constrains valid group counts (min 3 teams per group) and playing modes', () => {
    expect(getValidGroupCounts(5)).toEqual([1]);
    expect(getValidGroupCounts(6)).toEqual([1, 2]);
    expect(getValidGroupCounts(8)).toEqual([1, 2]);
    expect(getValidGroupCounts(9)).toEqual([1, 2, 3]);
    expect(getValidGroupCounts(11)).toEqual([1, 2, 3]);
    expect(getValidGroupCounts(12)).toEqual([1, 2, 3, 4]);

    expect(getValidPlayingModes(1)).toEqual(['GROUP_ONLY', 'GROUP_AND_PLACEMENT']);
    expect(getValidPlayingModes(2)).toContain('GROUP_AND_PLACEMENT');
    expect(getValidPlayingModes(2)).toContain('GROUP_AND_KNOCKOUT');
    expect(getValidPlayingModes(3)).not.toContain('GROUP_AND_PLACEMENT');
    expect(getValidPlayingModes(4)).not.toContain('GROUP_AND_PLACEMENT');
  });

  it('moves teams between groups and cleanly regenerates group matchups (UC-14)', () => {
    const groups: Group[] = [
      { id: 'gA', name: 'A', teamIds: ['t1', 't2', 't3'] },
      { id: 'gB', name: 'B', teamIds: ['t4', 't5', 't6'] },
    ];
    const moved = moveTeamBetweenGroups(groups, 't1', 'gB');
    expect(moved[0].teamIds).toEqual(['t2', 't3']);
    expect(moved[1].teamIds).toEqual(['t4', 't5', 't6', 't1']);

    const regen = generateScheduleForGroups(
      {
        tournamentId: 't1',
        startTime: '09:00',
        playTimeMinutes: 10,
        pauseMinutes: 2,
        fieldCount: 2,
        playingMode: 'GROUP_ONLY',
        includeLowerPlacementGames: false,
      },
      moved,
    );
    // Group A (2 teams) = 1 match; Group B (4 teams) = 6 matches -> 7 total
    expect(regen.matches).toHaveLength(7);
  });

  it('reorders teams within the same group and swaps teams directly across groups (UC-14)', () => {
    const groups: Group[] = [
      { id: 'gA', name: 'A', teamIds: ['t1', 't2', 't3'] },
      { id: 'gB', name: 'B', teamIds: ['t4', 't5', 't6'] },
    ];

    // Reorder within Group A: move t3 up to index 0 -> [t3, t1, t2]
    const movedUp = moveTeamBetweenGroups(groups, 't3', 'gA', 0);
    expect(movedUp[0].teamIds).toEqual(['t3', 't1', 't2']);

    // Reorder within Group A: move t3 down to index 2 -> [t1, t2, t3]
    const movedDown = moveTeamBetweenGroups(movedUp, 't3', 'gA', 2);
    expect(movedDown[0].teamIds).toEqual(['t1', 't2', 't3']);

    // Swap across groups: t2 (A[1]) <-> t5 (B[1])
    const swapped = swapTeamsInGroups(groups, 't2', 't5');
    expect(swapped[0].teamIds).toEqual(['t1', 't5', 't3']);
    expect(swapped[1].teamIds).toEqual(['t4', 't2', 't6']);

    // Swap unassigned team t9 into t4's slot in Group B
    const swappedUnassigned = swapTeamsInGroups(groups, 't9', 't4');
    expect(swappedUnassigned[1].teamIds).toEqual(['t9', 't5', 't6']);
  });

  it('ensures at most one tournament is actively LIVE per seeded event and aligns all statuses strictly to prototype now (2027-01-16 09:00)', () => {
    const events = createSeedEvents();
    const nowMinutes = parseTimeMinutes(PROTOTYPE_NOW_TIME);

    for (const ev of events) {
      const liveTours = ev.tournaments.filter(
        (tour) =>
          tour.registrationStatus === 'LIVE' ||
          tour.matches.some((m) => m.status === 'LIVE'),
      );
      expect(liveTours.length).toBeLessThanOrEqual(1);

      for (const tour of ev.tournaments) {
        if (!isTournamentScheduled(tour)) continue;
        const startMin = parseTimeMinutes(tour.startTime);
        const endMin = startMin + calculateTournamentDurationMinutes(tour);

        if (tour.registrationStatus === 'LIVE') {
          expect(tour.date).toBe(PROTOTYPE_NOW_DATE);
          expect(startMin).toBeLessThanOrEqual(nowMinutes);
          expect(endMin).toBeGreaterThan(nowMinutes);
        } else if (tour.registrationStatus === 'FINISHED') {
          const endedBeforeNow =
            tour.date < PROTOTYPE_NOW_DATE ||
            (tour.date === PROTOTYPE_NOW_DATE && endMin <= nowMinutes);
          expect(endedBeforeNow).toBe(true);
        } else {
          const startsAfterNow =
            tour.date > PROTOTYPE_NOW_DATE ||
            (tour.date === PROTOTYPE_NOW_DATE && startMin > nowMinutes);
          expect(startsAfterNow).toBe(true);
        }
      }
    }

    const buchsicup = events.find((e) => e.id === 'buchsicup-2027')!;
    const liveInBuchsicup = buchsicup.tournaments.filter(
      (t) => t.registrationStatus === 'LIVE',
    );
    expect(liveInBuchsicup.map((t) => t.id)).toEqual(['buchsicup-e']);
  });

  it('enforces trainer cancellation before kickoff, policy confirmation for CONFIRMED/PAID, blocks PAID -> WAITLISTED, and blocks unpublishing with registrations', () => {
    expect(canTrainerCancelRegistration('PENDING', false)).toBe(true);
    expect(canTrainerCancelRegistration('WAITLISTED', false)).toBe(true);
    expect(canTrainerCancelRegistration('CONFIRMED', false)).toBe(true);
    expect(canTrainerCancelRegistration('PAID', false)).toBe(true);
    expect(canTrainerCancelRegistration('CONFIRMED', true)).toBe(false);
    expect(canTrainerCancelRegistration('PAID', true)).toBe(false);
    expect(canTrainerCancelRegistration('CANCELLED', false)).toBe(false);

    expect(requiresCancellationPolicyConfirmation('PENDING')).toBe(false);
    expect(requiresCancellationPolicyConfirmation('WAITLISTED')).toBe(false);
    expect(requiresCancellationPolicyConfirmation('CONFIRMED')).toBe(true);
    expect(requiresCancellationPolicyConfirmation('PAID')).toBe(true);

    // PAID teams CANNOT be moved back to WAITLISTED (money already transferred)
    const openTour = {
      maxTeams: 8,
      registrations: [{ status: 'PAID' as const }],
    };
    expect(canTransitionRegistrationStatus(openTour, 'PAID', 'WAITLISTED')).toBe(false);
    expect(canTransitionRegistrationStatus(openTour, 'PAID', 'CANCELLED')).toBe(true);

    // PUBLISHED -> PRIVATE is blocked once any team has registered
    expect(
      canUnpublishEvent({
        published: true,
        cancelled: false,
        tournaments: [{ registrations: [] } as never],
      }),
    ).toBe(true);
    expect(
      canUnpublishEvent({
        published: true,
        cancelled: false,
        tournaments: [{ registrations: [{ id: 'r1' }] } as never],
      }),
    ).toBe(false);

    expect(isActiveConfirmedRegistration('CONFIRMED')).toBe(true);
    expect(isActiveConfirmedRegistration('PAID')).toBe(true);
    expect(isActiveConfirmedRegistration('PENDING')).toBe(false);
    expect(isActiveConfirmedRegistration('CANCELLED')).toBe(false);
  });

  it('defines playing format list (4v4..11v11, SFV) and accurate indoor ceiling + free-kick presets', () => {
    expect(PLAYING_FORMATS).toEqual([
      '4v4',
      '5v5',
      '6v6',
      '7v7',
      '9v9',
      '11v11',
      'SFV',
    ]);
    // Futsal: direct free kicks (except back-pass) + ceiling hit halfway line
    expect(RULE_PRESETS.SFV_INDOOR_FUTSAL.freeKicks).toBe('DIRECT_EXCEPT_BACKPASS');
    expect(RULE_PRESETS.SFV_INDOOR_FUTSAL.ceilingHit).toBe(
      'INDIRECT_FREE_KICK_HALFWAY',
    );
    // General indoor hall: indirect free kicks + ceiling hit halfway line
    expect(RULE_PRESETS.SFV_INDOOR_HALL.freeKicks).toBe('ALL_INDIRECT');
    expect(RULE_PRESETS.SFV_INDOOR_HALL.ceilingHit).toBe(
      'INDIRECT_FREE_KICK_HALFWAY',
    );
    // Outdoor SFV: ceiling hit not applicable
    expect(RULE_PRESETS.SFV_OUTDOOR.ceilingHit).toBe('NOT_APPLICABLE');
    // Back-pass rule is waived for categories G, F, FF-7, FF-9 across all presets
    expect(
      getRulePresetForCategory('SFV_INDOOR_FUTSAL', 'JUNIOREN_G').backPassRule,
    ).toBe(false);
    expect(
      getRulePresetForCategory('SFV_INDOOR_HALL', 'JUNIOREN_F').backPassRule,
    ).toBe(false);
    expect(
      getRulePresetForCategory('SFV_OUTDOOR', 'JUNIORINNEN_FF9').backPassRule,
    ).toBe(false);
    expect(
      getRulePresetForCategory('SFV_INDOOR_FUTSAL', 'JUNIOREN_E').backPassRule,
    ).toBe(true);
  });

  it('supports multi-selecting Stärkeklassen while keeping offen mutually exclusive', () => {
    expect(toggleStrengthLevel(['LEVEL_2'], 'LEVEL_1')).toEqual([
      'LEVEL_1',
      'LEVEL_2',
    ]);
    expect(toggleStrengthLevel(['LEVEL_1', 'LEVEL_2'], 'LEVEL_3')).toEqual([
      'LEVEL_1',
      'LEVEL_2',
      'LEVEL_3',
    ]);
    expect(
      toggleStrengthLevel(['LEVEL_1', 'LEVEL_2', 'LEVEL_3'], 'LEVEL_1'),
    ).toEqual(['LEVEL_2', 'LEVEL_3']);
    expect(toggleStrengthLevel(['LEVEL_2', 'LEVEL_3'], 'OPEN')).toEqual([
      'OPEN',
    ]);
    expect(toggleStrengthLevel(['OPEN'], 'LEVEL_2')).toEqual(['LEVEL_2']);
    expect(toggleStrengthLevel(['LEVEL_2'], 'LEVEL_2')).toEqual(['LEVEL_2']);
  });

  it('enforces hard capacity limits, fresh-registration PENDING/WAITLIST rules, and CONFIRMED -> WAITLISTED', () => {
    // 2 confirmed/paid + 3 pending in a maxTeams=4 tournament -> NOT full yet -> fresh registrations go to PENDING
    const openTour = {
      maxTeams: 4,
      registrations: [
        { status: 'PAID' as const },
        { status: 'CONFIRMED' as const },
        { status: 'PENDING' as const },
        { status: 'PENDING' as const },
        { status: 'PENDING' as const },
      ],
    };
    expect(countConfirmedTeams(openTour.registrations)).toBe(2);
    expect(isTournamentFull(openTour)).toBe(false);
    expect(getInitialRegistrationStatus(openTour)).toBe('PENDING');
    expect(canTransitionRegistrationStatus(openTour, 'PENDING', 'CONFIRMED')).toBe(true);

    // 4 confirmed/paid in maxTeams=4 -> FULL -> fresh registrations automatically WAITLISTED, cannot confirm more!
    const fullTour = {
      maxTeams: 4,
      registrations: [
        { status: 'PAID' as const },
        { status: 'PAID' as const },
        { status: 'CONFIRMED' as const },
        { status: 'CONFIRMED' as const },
        { status: 'PENDING' as const },
        { status: 'WAITLISTED' as const },
      ],
    };
    expect(isTournamentFull(fullTour)).toBe(true);
    expect(getInitialRegistrationStatus(fullTour)).toBe('WAITLISTED');
    expect(canTransitionRegistrationStatus(fullTour, 'PENDING', 'CONFIRMED')).toBe(false);
    expect(canTransitionRegistrationStatus(fullTour, 'WAITLISTED', 'CONFIRMED')).toBe(false);
    // Moving a confirmed team to WAITLISTED or PAID is allowed even when full
    expect(canTransitionRegistrationStatus(fullTour, 'CONFIRMED', 'WAITLISTED')).toBe(true);
    expect(canTransitionRegistrationStatus(fullTour, 'CONFIRMED', 'PAID')).toBe(true);
  });

  it('builds full team names from required Club Name + optional Team Suffix', () => {
    expect(formatFullTeamName('FC Muster')).toBe('FC Muster');
    expect(formatFullTeamName('FC Muster', '')).toBe('FC Muster');
    expect(formatFullTeamName('FC Muster', '   ')).toBe('FC Muster');
    expect(formatFullTeamName('FC Muster', 'orange')).toBe('FC Muster orange');
    expect(formatFullTeamName('  SC Buchsi ', ' schwarz ')).toBe('SC Buchsi schwarz');
  });
});
