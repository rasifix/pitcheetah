import { describe, expect, it } from 'vitest';
import {
  canCancelEvent,
  canCancelTournament,
  canTransitionRegistrationStatus,
  type TournamentCapacityCheckInput,
} from '../sfv.js';

const openTournament: TournamentCapacityCheckInput = {
  maxTeams: 4,
  registrations: [{ status: 'CONFIRMED' }],
};

describe('canTransitionRegistrationStatus (B-7)', () => {
  it('enforces the allowed transition matrix before kickoff', () => {
    // From PENDING
    expect(canTransitionRegistrationStatus(openTournament, 'PENDING', 'CONFIRMED')).toBe(true);
    expect(canTransitionRegistrationStatus(openTournament, 'PENDING', 'WAITLISTED')).toBe(true);
    expect(canTransitionRegistrationStatus(openTournament, 'PENDING', 'CANCELLED')).toBe(true);
    expect(canTransitionRegistrationStatus(openTournament, 'PENDING', 'PAID')).toBe(false);
    expect(canTransitionRegistrationStatus(openTournament, 'PENDING', 'NO_SHOW')).toBe(false);

    // From WAITLISTED
    expect(canTransitionRegistrationStatus(openTournament, 'WAITLISTED', 'CONFIRMED')).toBe(true);
    expect(canTransitionRegistrationStatus(openTournament, 'WAITLISTED', 'CANCELLED')).toBe(true);
    expect(canTransitionRegistrationStatus(openTournament, 'WAITLISTED', 'PENDING')).toBe(false);
    expect(canTransitionRegistrationStatus(openTournament, 'WAITLISTED', 'PAID')).toBe(false);
    expect(canTransitionRegistrationStatus(openTournament, 'WAITLISTED', 'NO_SHOW')).toBe(false);

    // From CONFIRMED
    expect(canTransitionRegistrationStatus(openTournament, 'CONFIRMED', 'PAID')).toBe(true);
    expect(canTransitionRegistrationStatus(openTournament, 'CONFIRMED', 'WAITLISTED')).toBe(true);
    expect(canTransitionRegistrationStatus(openTournament, 'CONFIRMED', 'CANCELLED')).toBe(true);
    expect(canTransitionRegistrationStatus(openTournament, 'CONFIRMED', 'NO_SHOW')).toBe(true);
    expect(canTransitionRegistrationStatus(openTournament, 'CONFIRMED', 'PENDING')).toBe(false);

    // From PAID (including PAID -> CONFIRMED undo, while PAID -> WAITLISTED stays forbidden)
    expect(canTransitionRegistrationStatus(openTournament, 'PAID', 'CONFIRMED')).toBe(true);
    expect(canTransitionRegistrationStatus(openTournament, 'PAID', 'CANCELLED')).toBe(true);
    expect(canTransitionRegistrationStatus(openTournament, 'PAID', 'NO_SHOW')).toBe(true);
    expect(canTransitionRegistrationStatus(openTournament, 'PAID', 'WAITLISTED')).toBe(false);
    expect(canTransitionRegistrationStatus(openTournament, 'PAID', 'PENDING')).toBe(false);
  });

  it('blocks all outgoing transitions from terminal CANCELLED and NO_SHOW states', () => {
    for (const target of [
      'PENDING',
      'WAITLISTED',
      'CONFIRMED',
      'PAID',
      'CANCELLED',
      'NO_SHOW',
    ] as const) {
      expect(canTransitionRegistrationStatus(openTournament, 'CANCELLED', target)).toBe(false);
      expect(canTransitionRegistrationStatus(openTournament, 'NO_SHOW', target)).toBe(false);
    }
  });

  it('blocks WAITLISTED and CANCELLED after tournament kickoff while keeping PAID <-> CONFIRMED and NO_SHOW', () => {
    const startedTournament: TournamentCapacityCheckInput = {
      ...openTournament,
      hasStarted: true,
    };
    expect(canTransitionRegistrationStatus(startedTournament, 'CONFIRMED', 'WAITLISTED')).toBe(false);
    expect(canTransitionRegistrationStatus(startedTournament, 'CONFIRMED', 'CANCELLED')).toBe(false);
    expect(canTransitionRegistrationStatus(startedTournament, 'PAID', 'CANCELLED')).toBe(false);
    expect(canTransitionRegistrationStatus(startedTournament, 'PENDING', 'CANCELLED')).toBe(false);
    expect(canTransitionRegistrationStatus(startedTournament, 'CONFIRMED', 'NO_SHOW')).toBe(true);
    expect(canTransitionRegistrationStatus(startedTournament, 'PAID', 'NO_SHOW')).toBe(true);
    expect(canTransitionRegistrationStatus(startedTournament, 'CONFIRMED', 'PAID')).toBe(true);
    expect(canTransitionRegistrationStatus(startedTournament, 'PAID', 'CONFIRMED')).toBe(true);
  });

  it('blocks all transitions on a cancelled tournament and counts NO_SHOW toward occupied slots', () => {
    expect(
      canTransitionRegistrationStatus(
        { ...openTournament, cancelled: true },
        'CONFIRMED',
        'PAID',
      ),
    ).toBe(false);

    const fullWithNoShow: TournamentCapacityCheckInput = {
      maxTeams: 2,
      registrations: [{ status: 'CONFIRMED' }, { status: 'NO_SHOW' }],
    };
    expect(canTransitionRegistrationStatus(fullWithNoShow, 'WAITLISTED', 'CONFIRMED')).toBe(false);
    expect(canTransitionRegistrationStatus(fullWithNoShow, 'PENDING', 'CONFIRMED')).toBe(false);
  });

  it('evaluates event and tournament cancellation eligibility guards', () => {
    expect(canCancelTournament({ cancelled: false }, { registrationStatus: 'OPEN' })).toBe(true);
    expect(canCancelTournament({ cancelled: false }, { registrationStatus: 'LIVE' })).toBe(true);
    expect(canCancelTournament({ cancelled: false }, { registrationStatus: 'FINISHED' })).toBe(false);
    expect(canCancelTournament({ cancelled: false }, { registrationStatus: 'CANCELLED' })).toBe(false);
    expect(canCancelTournament({ cancelled: true }, { registrationStatus: 'OPEN' })).toBe(false);

    expect(canCancelEvent({ cancelled: false }, [])).toBe(true);
    expect(
      canCancelEvent({ cancelled: false }, [
        { registrationStatus: 'FINISHED' },
        { registrationStatus: 'OPEN' },
      ]),
    ).toBe(true);
    expect(
      canCancelEvent({ cancelled: false }, [
        { registrationStatus: 'FINISHED' },
        { registrationStatus: 'CANCELLED' },
      ]),
    ).toBe(false);
    expect(canCancelEvent({ cancelled: true }, [{ registrationStatus: 'OPEN' }])).toBe(false);
  });
});
