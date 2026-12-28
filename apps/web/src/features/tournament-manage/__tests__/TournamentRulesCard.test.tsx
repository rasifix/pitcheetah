import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RuleTemplateCatalog } from '@pitcheetah/shared/domain/types';
import { I18nProvider } from '../../../i18n/I18nContext';
import type { OrganizerTournamentDto } from '../../../api/types';
import { TournamentRulesCard } from '../TournamentRulesCard';

const mockCatalog: RuleTemplateCatalog = {
  defaultEventTemplate: {
    id: 'event-default',
    version: '2026-27.1',
    name: 'Standard',
    entries: [],
  },
  tournamentTemplates: [
    {
      id: 'sfv-indoor-futsal',
      version: '2026-27.1',
      name: 'Futsal (Indoor)',
      defaultForfeitScore: { winner: 1, loser: 0 },
      rules: [
        {
          key: 'goal_scoring_zone',
          title: 'Torschuss-Zone',
          defaultOptionId: 'opponent_half_only',
          summary: 'Nur aus gegnerischer Platzhälfte',
          explanation:
            'Ein Tor ist nur gültig, wenn der Torschuss in der gegnerischen Platzhälfte abgegeben oder der Ball dort von einem Spieler berührt wird. Eigentore können vom ganzen Spielfeld aus erzielt werden.',
          options: [
            {
              id: 'opponent_half_only',
              summary: 'Nur aus gegnerischer Platzhälfte',
              explanation:
                'Ein Tor ist nur gültig, wenn der Torschuss in der gegnerischen Platzhälfte abgegeben oder der Ball dort von einem Spieler berührt wird. Eigentore können vom ganzen Spielfeld aus erzielt werden.',
            },
            {
              id: 'anywhere',
              summary: 'Vom ganzen Spielfeld erlaubt',
              explanation: 'Tore können direkt vom ganzen Spielfeld erzielt werden.',
            },
          ],
        },
        {
          key: 'ceiling_hit',
          title: 'Schuss an die Hallendecke',
          summary: 'Einkick auf der Seitenlinie (Futsal)',
          explanation: 'Einkick an der nächstgelegenen Stelle der Seitenlinie.',
        },
      ],
    },
  ],
};

vi.mock('../../../api/queries', () => ({
  useRuleTemplates: () => ({
    data: mockCatalog,
    isLoading: false,
    isError: false,
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function makeTournament(
  overrides: Partial<OrganizerTournamentDto> = {},
): OrganizerTournamentDto {
  return {
    id: 'tour-1',
    eventId: 'ev-1',
    customName: 'Junioren E',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_1'],
    date: '2027-01-16',
    startTime: '09:00',
    maxTeams: 6,
    confirmedTeamsCount: 0,
    groupCount: 1,
    fieldCount: 2,
    playersOnPitch: '4v4',
    maxSquadSize: 7,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    playTimeMinutes: 12,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: false,
    registrationOpen: true,
    registrationStatus: 'OPEN',
    rules: {
      templateId: 'sfv-indoor-futsal',
      templateVersion: '2026-27.1',
      forfeitScore: { winner: 1, loser: 0 },
      overrides: [],
      customRules: [],
    },
    teams: [],
    groups: [],
    matches: [],
    ...overrides,
  };
}

describe('TournamentRulesCard', () => {
  it('shows TEMPLATE, OVERRIDDEN, EXCLUDED, and CUSTOM provenance clearly and supports overriding & resetting rules', () => {
    const mutate = vi.fn();
    const tournament = makeTournament({
      rules: {
        templateId: 'sfv-indoor-futsal',
        templateVersion: '2026-27.1',
        forfeitScore: { winner: 1, loser: 0 },
        overrides: [{ ruleKey: 'goal_scoring_zone', optionId: 'anywhere' }],
        customRules: [
          {
            id: 'custom_1',
            title: 'Kumulierte Fouls',
            explanation: 'Turnierleitung führt Statistik.',
          },
        ],
      },
    });

    render(
      <I18nProvider>
        <TournamentRulesCard
          tournament={tournament}
          updateTournament={{ isPending: false, mutate } as never}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    expect(screen.getByText('Angepasst')).toBeTruthy();
    expect(screen.getAllByText('Aus Vorlage').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Eigene Regel')).toBeTruthy();
    expect(screen.getByText(/Vorlage: Nur aus gegnerischer Platzhälfte/i)).toBeTruthy();
    expect(screen.getByText('Futsal (Indoor)')).toBeTruthy();
    expect(
      screen.getByText(/Die Regel-Vorlage wird im Tab «Turnierformat» gewählt/i),
    ).toBeTruthy();
    expect(screen.queryByRole('combobox', { name: /Regel-Vorlage/i })).toBeNull();
    expect(
      screen.queryByLabelText('Resultate & Rangliste öffentlich anzeigen'),
    ).toBeNull();

    // Resetting the overridden rule removes it from overrides[]
    fireEvent.click(
      screen.getByRole('button', { name: /Auf Vorlage zurücksetzen/i }),
    );
    expect(mutate).toHaveBeenCalledWith(
      {
        tournamentId: 'tour-1',
        patch: {
          rules: expect.objectContaining({
            overrides: [],
          }),
        },
      },
      expect.any(Object),
    );
  });

  it('allows overriding goal_scoring_zone via option selector and adding a custom rule', () => {
    const mutate = vi.fn();
    render(
      <I18nProvider>
        <TournamentRulesCard
          tournament={makeTournament()}
          updateTournament={{ isPending: false, mutate } as never}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const editButtons = screen.getAllByRole('button', { name: /^Anpassen$/i });
    fireEvent.click(editButtons[0]);
    fireEvent.change(screen.getByLabelText(/Vordefinierte Auswahl/i), {
      target: { value: 'anywhere' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Übernehmen/i }));

    expect(mutate).toHaveBeenCalledWith(
      {
        tournamentId: 'tour-1',
        patch: {
          rules: expect.objectContaining({
            overrides: [{ ruleKey: 'goal_scoring_zone', optionId: 'anywhere' }],
          }),
        },
      },
      expect.any(Object),
    );

    mutate.mockClear();

    fireEvent.click(
      screen.getByRole('button', { name: /\+ Eigene Spielregel hinzufügen/i }),
    );
    fireEvent.change(screen.getByLabelText(/^Titel$/i), {
      target: { value: 'Strafraum' },
    });
    fireEvent.change(screen.getByLabelText(/Erklärung \/ Wortlaut/i), {
      target: { value: 'Es gilt der 6-m-Raum des Handballfelds.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Übernehmen/i }));

    expect(mutate).toHaveBeenCalledWith(
      {
        tournamentId: 'tour-1',
        patch: {
          rules: expect.objectContaining({
            customRules: [
              expect.objectContaining({
                title: 'Strafraum',
                explanation: 'Es gilt der 6-m-Raum des Handballfelds.',
              }),
            ],
          }),
        },
      },
      expect.any(Object),
    );
  });
});
