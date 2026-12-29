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
          isUpdating={false}
          onUpdateTournament={mutate}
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
    expect(mutate).toHaveBeenCalledWith({
      rules: expect.objectContaining({
        overrides: [],
      }),
    });
  });

  it('edits Forfait-Wertung via read-first Anpassen → Übernehmen / Abbrechen and supports resetting', () => {
    const mutate = vi.fn();
    const { rerender } = render(
      <I18nProvider>
        <TournamentRulesCard
          tournament={makeTournament()}
          isUpdating={false}
          onUpdateTournament={mutate}
        />
      </I18nProvider>,
    );

    // Read-only by default: shows 1:0 without an open numeric input
    expect(screen.getByText('1:0')).toBeTruthy();
    expect(screen.queryByLabelText(/Forfait-Wertung/i)).toBeNull();

    const editButtons = screen.getAllByRole('button', { name: /^Anpassen$/i });
    fireEvent.click(editButtons[0]);

    const forfeitInput = screen.getByLabelText(
      /Forfait-Wertung/i,
    ) as HTMLInputElement;
    const applyBtn = screen.getByRole('button', {
      name: /^Übernehmen$/i,
    }) as HTMLButtonElement;
    expect(applyBtn.disabled).toBe(true);

    // Typing does not save immediately
    fireEvent.change(forfeitInput, { target: { value: '3' } });
    expect(mutate).not.toHaveBeenCalled();
    expect(applyBtn.disabled).toBe(false);

    // Cancelling discards without saving
    fireEvent.click(screen.getByRole('button', { name: /^Abbrechen$/i }));
    expect(mutate).not.toHaveBeenCalled();
    expect(screen.queryByLabelText(/Forfait-Wertung/i)).toBeNull();

    // Re-open, change to 3, and apply
    fireEvent.click(
      screen.getAllByRole('button', { name: /^Anpassen$/i })[0],
    );
    fireEvent.change(screen.getByLabelText(/Forfait-Wertung/i), {
      target: { value: '3' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Übernehmen$/i }));
    expect(mutate).toHaveBeenCalledWith({
      rules: expect.objectContaining({
        forfeitScore: { winner: 3, loser: 0 },
      }),
    });

    // When overridden, reset button restores template default 1:0
    mutate.mockClear();
    rerender(
      <I18nProvider>
        <TournamentRulesCard
          tournament={makeTournament({
            rules: {
              ...makeTournament().rules,
              forfeitScore: { winner: 3, loser: 0 },
            },
          })}
          isUpdating={false}
          onUpdateTournament={mutate}
        />
      </I18nProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Vorlage \(1:0\)/i }));
    expect(mutate).toHaveBeenCalledWith({
      rules: expect.objectContaining({
        forfeitScore: { winner: 1, loser: 0 },
      }),
    });
  });

  it('allows overriding goal_scoring_zone via option selector and adding a custom rule', () => {
    const mutate = vi.fn();
    render(
      <I18nProvider>
        <TournamentRulesCard
          tournament={makeTournament()}
          isUpdating={false}
          onUpdateTournament={mutate}
        />
      </I18nProvider>,
    );

    const editButtons = screen.getAllByRole('button', { name: /^Anpassen$/i });
    // Index 0 is Forfait-Wertung, index 1 is goal_scoring_zone
    fireEvent.click(editButtons[1]);
    fireEvent.change(screen.getByLabelText(/Vordefinierte Auswahl/i), {
      target: { value: 'anywhere' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Übernehmen/i }));

    expect(mutate).toHaveBeenCalledWith({
      rules: expect.objectContaining({
        overrides: [{ ruleKey: 'goal_scoring_zone', optionId: 'anywhere' }],
      }),
    });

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

    expect(mutate).toHaveBeenCalledWith({
      rules: expect.objectContaining({
        customRules: [
          expect.objectContaining({
            title: 'Strafraum',
            explanation: 'Es gilt der 6-m-Raum des Handballfelds.',
          }),
        ],
      }),
    });
  });
});
