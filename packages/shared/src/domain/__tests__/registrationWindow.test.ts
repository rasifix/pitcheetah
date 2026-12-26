import { describe, expect, it } from 'vitest';
import { deriveEffectivePublicRegistrationStatus } from '../sfv.js';

describe('deriveEffectivePublicRegistrationStatus', () => {
  const now = new Date('2026-12-26T14:00:00Z');
  const openWindow = {
    registrationOpensAt: '2026-12-20T08:00:00Z',
    registrationClosesAt: '2027-01-10T18:00:00Z',
  };
  const baseTournament = {
    registrationOpen: true,
    schedulePublished: false,
    confirmedTeamsCount: 2,
    maxTeams: 8,
  };

  it('promotes a stale CLOSED snapshot to OPEN when registrationOpensAt is in the past and registrationClosesAt is in the future', () => {
    expect(
      deriveEffectivePublicRegistrationStatus(
        openWindow,
        { ...baseTournament, registrationStatus: 'CLOSED' },
        now,
      ),
    ).toBe('OPEN');
  });

  it('promotes a stale CLOSED snapshot to WAITLIST when the window is open and tournament is full', () => {
    expect(
      deriveEffectivePublicRegistrationStatus(
        openWindow,
        {
          ...baseTournament,
          confirmedTeamsCount: 8,
          maxTeams: 8,
          registrationStatus: 'CLOSED',
        },
        now,
      ),
    ).toBe('WAITLIST');
  });

  it('closes a stale OPEN snapshot once registrationClosesAt has passed or before registrationOpensAt', () => {
    expect(
      deriveEffectivePublicRegistrationStatus(
        {
          registrationOpensAt: '2026-12-01T08:00:00Z',
          registrationClosesAt: '2026-12-25T18:00:00Z',
        },
        { ...baseTournament, registrationStatus: 'OPEN' },
        now,
      ),
    ).toBe('CLOSED');

    expect(
      deriveEffectivePublicRegistrationStatus(
        {
          registrationOpensAt: '2026-12-27T08:00:00Z',
          registrationClosesAt: '2027-01-10T18:00:00Z',
        },
        { ...baseTournament, registrationStatus: 'OPEN' },
        now,
      ),
    ).toBe('CLOSED');
  });

  it('keeps CLOSED when tournament.registrationOpen is false or schedulePublished is true', () => {
    expect(
      deriveEffectivePublicRegistrationStatus(
        openWindow,
        { ...baseTournament, registrationOpen: false, registrationStatus: 'CLOSED' },
        now,
      ),
    ).toBe('CLOSED');

    expect(
      deriveEffectivePublicRegistrationStatus(
        openWindow,
        { ...baseTournament, schedulePublished: true, registrationStatus: 'CLOSED' },
        now,
      ),
    ).toBe('CLOSED');
  });

  it('preserves LIVE, FINISHED, and CANCELLED regardless of window timestamps', () => {
    expect(
      deriveEffectivePublicRegistrationStatus(
        openWindow,
        { ...baseTournament, registrationStatus: 'LIVE' },
        now,
      ),
    ).toBe('LIVE');
    expect(
      deriveEffectivePublicRegistrationStatus(
        openWindow,
        { ...baseTournament, registrationStatus: 'FINISHED' },
        now,
      ),
    ).toBe('FINISHED');
    expect(
      deriveEffectivePublicRegistrationStatus(
        openWindow,
        { ...baseTournament, registrationStatus: 'CANCELLED' },
        now,
      ),
    ).toBe('CANCELLED');
  });
});
