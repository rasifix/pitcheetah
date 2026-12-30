import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { PublicEventSnapshotDto } from '../../../api/types';
import { I18nProvider } from '../../../i18n/I18nContext';
import { TournamentRules } from '../TournamentRules';

type Tournament = PublicEventSnapshotDto['tournaments'][number];

afterEach(() => {
  cleanup();
});

function makeTournament(
  overrides: Partial<Tournament> & Pick<Tournament, 'id' | 'sfvCategory' | 'rules'>,
): Tournament {
  return {
    eventId: 'ev-1',
    customName: '',
    strengthLevels: ['OPEN'],
    date: '2027-01-16',
    startTime: '09:00',
    maxTeams: 8,
    confirmedTeamsCount: 0,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: 120,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    showScoresPublicly: true,
    schedulePublished: false,
    registrationOpen: true,
    registrationStatus: 'OPEN',
    ...overrides,
  };
}

function renderRules(tournaments: Tournament[]) {
  return render(
    <I18nProvider>
      <TournamentRules tournaments={tournaments} />
    </I18nProvider>,
  );
}

describe('TournamentRules', () => {
  it('renders a single tournament directly without shared/differences split', () => {
    const t1 = makeTournament({
      id: 't1',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_1'],
      rules: {
        forfeitScore: { winner: 1, loser: 0 },
        entries: [
          {
            id: 'tpl_offside',
            title: 'Abseitsregel',
            summary: 'Aufgehoben',
            explanation: 'Aufgehoben.',
          },
          {
            id: 'tpl_free_kicks',
            title: 'Freistösse',
            summary: 'Alle indirekt',
            explanation: 'Sämtliche Freistösse werden indirekt ausgeführt.',
          },
        ],
      },
    });

    renderRules([t1]);

    expect(
      screen.getByRole('heading', {
        name: 'Spielregeln — Junioren E · 1. Stärkeklasse',
      }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('heading', { name: /Gemeinsame Spielregeln/ }),
    ).toBeNull();
    expect(
      screen.queryByRole('heading', {
        name: 'Kategorienspezifische Abweichungen',
      }),
    ).toBeNull();
    expect(screen.getAllByText(/^Aufgehoben\.?$/)).toHaveLength(1);
    expect(screen.getByText('1:0')).toBeTruthy();
  });

  it('deduplicates fully identical multi-category rules into one shared section', () => {
    const sharedRules = {
      forfeitScore: { winner: 1, loser: 0 },
      entries: [
        {
          id: 'tpl_offside',
          title: 'Abseitsregel',
          summary: 'Aufgehoben',
          explanation: 'Die Abseitsregel ist aufgehoben.',
        },
        {
          id: 'tpl_free_kicks',
          title: 'Freistösse',
          summary: 'Alle indirekt',
          explanation: 'Sämtliche Freistösse werden indirekt ausgeführt.',
        },
      ],
    };

    renderRules([
      makeTournament({ id: 't1', sfvCategory: 'JUNIOREN_E', rules: sharedRules }),
      makeTournament({ id: 't2', sfvCategory: 'JUNIOREN_D7', rules: sharedRules }),
      makeTournament({ id: 't3', sfvCategory: 'JUNIOREN_D9', rules: sharedRules }),
    ]);

    expect(
      screen.getByRole('heading', {
        name: 'Gemeinsame Spielregeln (alle Kategorien)',
      }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('heading', {
        name: 'Kategorienspezifische Abweichungen',
      }),
    ).toBeNull();
    expect(screen.getAllByText('Abseitsregel')).toHaveLength(1);
    expect(screen.getAllByText('Freistösse')).toHaveLength(1);
    expect(screen.getAllByText('Forfait-Wertung')).toHaveLength(1);
  });

  it('promotes majority rules to Gemeinsame Spielregeln, collapses SFV category labels, and shows only differing minority categories', () => {
    const commonOffside = {
      id: 'tpl_offside',
      title: 'Abseitsregel',
      summary: 'Aufgehoben',
      explanation: 'Die Abseitsregel ist aufgehoben.',
    };
    const standardBackPass = {
      id: 'tpl_back_pass',
      title: 'Rückpassregel',
      summary: 'Standard-Rückpassregel',
      explanation: 'Absichtliche Rückpässe nicht mit Händen.',
    };
    const yellowCard = {
      id: 'tpl_yellow_card',
      title: 'Zeitstrafe / Gelbe Karte',
      summary: '2 Minuten',
      explanation: '2 Minuten Unterzahl.',
    };

    renderRules([
      makeTournament({
        id: 'tg1',
        sfvCategory: 'JUNIOREN_G',
        strengthLevels: ['LEVEL_1'],
        rules: {
          forfeitScore: { winner: 3, loser: 0 },
          entries: [
            commonOffside,
            {
              id: 'tpl_back_pass',
              title: 'Rückpassregel',
              summary: 'Keine Rückpassregel',
              explanation: 'Rückpässe dürfen aufgenommen werden.',
            },
          ],
        },
      }),
      makeTournament({
        id: 'tg2',
        sfvCategory: 'JUNIOREN_G',
        strengthLevels: ['LEVEL_2'],
        rules: {
          forfeitScore: { winner: 3, loser: 0 },
          entries: [
            commonOffside,
            {
              id: 'tpl_back_pass',
              title: 'Rückpassregel',
              summary: 'Keine Rückpassregel',
              explanation: 'Rückpässe dürfen aufgenommen werden.',
            },
          ],
        },
      }),
      makeTournament({
        id: 'te',
        sfvCategory: 'JUNIOREN_E',
        strengthLevels: ['LEVEL_1'],
        rules: {
          forfeitScore: { winner: 1, loser: 0 },
          entries: [commonOffside, standardBackPass, yellowCard],
        },
      }),
      makeTournament({
        id: 'td7',
        sfvCategory: 'JUNIOREN_D7',
        strengthLevels: ['LEVEL_1'],
        rules: {
          forfeitScore: { winner: 1, loser: 0 },
          entries: [commonOffside, standardBackPass, yellowCard],
        },
      }),
      makeTournament({
        id: 'tc',
        sfvCategory: 'JUNIOREN_C',
        strengthLevels: ['LEVEL_1'],
        rules: {
          externalReference: {
            notice: 'SFV Outdoor-Hinweis.',
            label: 'SFV Ausführungsbestimmungen 2026/27 (PDF)',
            url: 'https://example.org/sfv.pdf',
          },
          forfeitScore: { winner: 1, loser: 0 },
          entries: [commonOffside, standardBackPass, yellowCard],
        },
      }),
    ]);

    const sharedHeading = screen.getByRole('heading', {
      name: 'Gemeinsame Spielregeln',
    });
    const diffHeading = screen.getByRole('heading', {
      name: 'Kategorienspezifische Abweichungen',
    });
    const sharedCard = sharedHeading.closest<HTMLElement>('[class*="card"]')!;
    const diffCard = diffHeading.closest<HTMLElement>('[class*="card"]')!;

    // Majority rules (3/5) live in Gemeinsame Spielregeln
    expect(within(sharedCard).getByText('Standard-Rückpassregel')).toBeTruthy();
    expect(within(sharedCard).getByText('1:0')).toBeTruthy();
    // Majority-present rule absent in G1 & G2 shows collapsed "Nicht anwendbar: Junioren G"
    expect(
      within(sharedCard).getByText('Nicht anwendbar: Junioren G'),
    ).toBeTruthy();

    // Differing section shows ONLY collapsed "Junioren G" (not strength levels, and NOT E/D7/C!)
    expect(within(diffCard).getAllByText('Junioren G')).toHaveLength(2); // Rückpassregel + Forfait-Wertung
    expect(within(diffCard).queryByText(/Stärkeklasse/)).toBeNull();
    expect(within(diffCard).queryByText('Standard-Rückpassregel')).toBeNull();
    expect(within(diffCard).queryByText('1:0')).toBeNull();
    expect(within(diffCard).getByText('Keine Rückpassregel')).toBeTruthy();
    expect(within(diffCard).getByText('3:0')).toBeTruthy();
    // External reference applies only to Junioren C (collapsed from C · 1. Stärkeklasse)
    expect(within(diffCard).getByText('Junioren C:')).toBeTruthy();
  });

  it('keeps strength-level labels when only one tournament of an SFV category differs', () => {
    const offside = {
      id: 'tpl_offside',
      title: 'Abseitsregel',
      summary: 'Aufgehoben',
      explanation: 'Die Abseitsregel ist aufgehoben.',
    };
    const standardBackPass = {
      id: 'tpl_back_pass',
      title: 'Rückpassregel',
      summary: 'Standard-Rückpassregel',
      explanation: 'Absichtliche Rückpässe nicht mit Händen.',
    };

    renderRules([
      makeTournament({
        id: 'tg1',
        sfvCategory: 'JUNIOREN_G',
        strengthLevels: ['LEVEL_1'],
        rules: {
          forfeitScore: { winner: 1, loser: 0 },
          entries: [
            offside,
            {
              id: 'tpl_back_pass',
              title: 'Rückpassregel',
              summary: 'Keine Rückpassregel',
              explanation: 'Rückpässe dürfen aufgenommen werden.',
            },
          ],
        },
      }),
      makeTournament({
        id: 'tg2',
        sfvCategory: 'JUNIOREN_G',
        strengthLevels: ['LEVEL_2'],
        rules: {
          forfeitScore: { winner: 1, loser: 0 },
          entries: [offside, standardBackPass],
        },
      }),
      makeTournament({
        id: 'te',
        sfvCategory: 'JUNIOREN_E',
        strengthLevels: ['LEVEL_1'],
        rules: {
          forfeitScore: { winner: 1, loser: 0 },
          entries: [offside, standardBackPass],
        },
      }),
    ]);

    expect(screen.getByText('Junioren G · 1. Stärkeklasse')).toBeTruthy();
    expect(screen.queryByText('Junioren G · 2. Stärkeklasse')).toBeNull();
  });
});
