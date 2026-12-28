import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
} from '@pitcheetah/shared/domain/regulations';
import { I18nProvider } from '../../../i18n/I18nContext';
import type { OrganizerTournamentDto } from '../../../api/types';
import { ScheduleTab } from '../ScheduleTab';

afterEach(() => {
  cleanup();
});

function makeTournament(
  overrides: Partial<OrganizerTournamentDto> = {},
): OrganizerTournamentDto {
  return {
    id: 'tour-1',
    eventId: 'ev-1',
    customName: 'Junioren E · 2. Stärkeklasse',
    sfvCategory: 'JUNIOREN_E',
    strengthLevels: ['LEVEL_2'],
    date: '2027-06-12',
    startTime: '09:00',
    maxTeams: 6,
    confirmedTeamsCount: 0,
    groupCount: 1,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: 120,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    playTimeMinutes: 12,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
    showScoresPublicly: true,
    playerListRequired: true,
    schedulePublished: false,
    registrationOpen: true,
    registrationStatus: 'CLOSED',
    rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
    teams: [],
    groups: [],
    matches: [],
    ...overrides,
  };
}

describe('ScheduleTab', () => {
  it('enables schedule generation with 0 registered teams so private Events can be published', () => {
    const tournament = makeTournament({ teams: [], matches: [], maxTeams: 6 });
    const mutate = vi.fn();

    render(
      <I18nProvider>
        <ScheduleTab
          tournament={tournament}
          hasStarted={false}
          generateSchedule={{ isPending: false, mutate } as never}
          publishSchedule={{ isPending: false, mutate: vi.fn() } as never}
          replaceGroups={{ isPending: false, mutate: vi.fn() } as never}
          previewSchedule={{
            teams: [],
            groups: [],
            matches: [],
            estimatedEndTime: '11:00',
          }}
          resolvedMatches={[]}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const generateBtn = screen.getByRole('button', {
      name: /Gruppen & Spielplan/i,
    }) as HTMLButtonElement;
    expect(generateBtn.disabled).toBe(false);
    fireEvent.click(generateBtn);
    expect(mutate).toHaveBeenCalledTimes(1);
  });

  it('disables schedule generation once schedule is published or tournament has started', () => {
    const tournament = makeTournament({ schedulePublished: true });

    render(
      <I18nProvider>
        <ScheduleTab
          tournament={tournament}
          hasStarted={false}
          generateSchedule={{ isPending: false, mutate: vi.fn() } as never}
          publishSchedule={{ isPending: false, mutate: vi.fn() } as never}
          replaceGroups={{ isPending: false, mutate: vi.fn() } as never}
          previewSchedule={{
            teams: [],
            groups: [],
            matches: [],
            estimatedEndTime: '11:00',
          }}
          resolvedMatches={[]}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    const generateBtn = screen.getByRole('button', {
      name: /Gruppen & Spielplan/i,
    }) as HTMLButtonElement;
    expect(generateBtn.disabled).toBe(true);
  });

  it('focuses on group assignment and schedule preview without rendering the format editor', () => {
    const tournament = makeTournament({
      teams: [
        { id: 't1', name: 'FC Test 1', clubName: 'FC Test', groupId: 'g1' },
        { id: 't2', name: 'SC Demo 1', clubName: 'SC Demo', groupId: 'g1' },
      ],
      groups: [{ id: 'g1', name: 'A', teamIds: ['t1', 't2'] }],
      matches: [],
    });

    render(
      <I18nProvider>
        <ScheduleTab
          tournament={tournament}
          hasStarted={false}
          generateSchedule={{ isPending: false, mutate: vi.fn() } as never}
          publishSchedule={{ isPending: false, mutate: vi.fn() } as never}
          replaceGroups={{ isPending: false, mutate: vi.fn() } as never}
          previewSchedule={{
            teams: [
              { id: 't1', name: 'FC Test 1', clubName: 'FC Test', groupId: 'g1', players: [] },
              { id: 't2', name: 'SC Demo 1', clubName: 'SC Demo', groupId: 'g1', players: [] },
            ],
            groups: [{ id: 'g1', name: 'A', teamIds: ['t1', 't2'] }],
            matches: [
              {
                id: 'm1',
                tournamentId: 'tour-1',
                stage: 'GROUP',
                groupId: 'g1',
                fieldNumber: 1,
                kickoffTime: '09:00',
                homeSlot: { type: 'TEAM', teamId: 't1' },
                awaySlot: { type: 'TEAM', teamId: 't2' },
                homeDisplayName: 'FC Test 1',
                awayDisplayName: 'SC Demo 1',
                status: 'SCHEDULED',
              },
            ],
            estimatedEndTime: '10:30',
          }}
          resolvedMatches={[]}
          handleApiError={vi.fn()}
        />
      </I18nProvider>,
    );

    expect(screen.queryByText('Turnierformat anpassen')).toBeNull();
    expect(screen.queryByLabelText('Anzahl Teams')).toBeNull();
    expect(screen.getByText(/Gruppeneinteilung \(Drag & Drop\)/i)).toBeTruthy();
    expect(screen.getByText('VORSCHAU (PLATZHALTER)')).toBeTruthy();
    expect(screen.getByText(/10:30/)).toBeTruthy();
  });
});
