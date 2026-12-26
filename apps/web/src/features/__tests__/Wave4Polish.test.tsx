import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RULE_PRESETS } from '@pitcheetah/shared/domain/regulations';
import type { ResolvedMatch } from '@pitcheetah/shared/domain/types';
import type { PublicTournamentSnapshotDto } from '../../api/types';
import { I18nProvider } from '../../i18n/I18nContext';
import { GroupAssignmentBoard } from '../../components/domain/GroupAssignmentBoard';
import { StandingsTable } from '../../components/domain/StandingsTable';
import { PublicTournamentSchedule } from '../public-tournament/PublicTournamentSchedule';
import { PlayerListEditor } from '../trainer/PlayerListEditor';

vi.mock('../../api/queries', () => ({
  useReplaceRegistrationPlayers: () => ({
    isPending: false,
    mutateAsync: vi.fn(),
  }),
  useAddSquadPlayer: () => ({
    isPending: false,
    mutateAsync: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function makeSnapshot(
  overrides: Partial<PublicTournamentSnapshotDto['tournament']> = {},
): PublicTournamentSnapshotDto {
  return {
    generatedAt: '2027-01-16T12:00:00Z',
    event: {
      id: 'ev-1',
      name: '30. Buchsi-Cup',
      clubName: 'SC Buchsi',
      regionalAssociation: 'FVBJ',
      venue: 'Bodenacker',
    },
    tournament: {
      id: 'tour-1',
      eventId: 'ev-1',
      customName: 'Junioren E · 1. Stärkeklasse',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_1'],
      date: '2027-01-16',
      startTime: '09:00',
      maxTeams: 4,
      confirmedTeamsCount: 2,
      fieldCount: 1,
      playersOnPitch: '5v5',
      maxSquadSize: 9,
      withReferee: true,
      playTimeMinutes: 12,
      pauseMinutes: 2,
      showScoresPublicly: true,
      schedulePublished: true,
      registrationOpen: false,
      registrationStatus: 'FINISHED',
      ...overrides,
    },
    rules: { ...RULE_PRESETS.SFV_INDOOR_FUTSAL },
    teams: [
      { id: 't1', name: 'FC Belp', clubName: 'FC Belp', groupId: 'g1' },
      { id: 't2', name: 'SC Bern', clubName: 'SC Bern', groupId: 'g1' },
      { id: 't3', name: 'FC Thun', clubName: 'FC Thun', groupId: 'g1' },
    ],
    groups: [{ id: 'g1', name: 'A', teamIds: ['t1', 't2'] }],
    matches: [],
    groupStandings: [],
    finalStandings: [
      { rank: 1, teamId: 't1', teamName: 'FC Belp', clubName: 'FC Belp' },
      { rank: 2, teamId: 't2', teamName: 'SC Bern', clubName: 'SC Bern' },
    ],
  };
}

const sampleMatch: ResolvedMatch = {
  id: 'm1',
  tournamentId: 'tour-1',
  stage: 'GROUP',
  groupId: 'g1',
  fieldNumber: 1,
  kickoffTime: '09:00',
  homeSlot: { type: 'TEAM', teamId: 't1' },
  awaySlot: { type: 'TEAM', teamId: 't2' },
  homeTeamId: 't1',
  awayTeamId: 't2',
  homeDisplayName: 'FC Belp',
  awayDisplayName: 'SC Bern',
  status: 'FINISHED',
  regularScore: { home: 2, away: 1 },
};

describe('Wave 4 Mobile & UX Polish', () => {
  it('keeps the team filter select accessible when filteredMatches is empty so users are never trapped', () => {
    const onChange = vi.fn();
    render(
      <I18nProvider>
        <PublicTournamentSchedule
          snapshot={makeSnapshot({ registrationStatus: 'LIVE' })}
          resolvedMatches={[sampleMatch]}
          selectedTeamId="t3"
          onSelectedTeamChange={onChange}
        />
      </I18nProvider>,
    );

    expect(
      screen.getByText('Keine Spiele für das gewählte Team gefunden.'),
    ).toBeTruthy();
    const select = screen.getByLabelText('Mein Team filtern') as HTMLSelectElement;
    expect(select.value).toBe('t3');
    fireEvent.change(select, { target: { value: 'ALL' } });
    expect(onChange).toHaveBeenCalledWith('ALL');
  });

  it('promotes Final Standings above matches for finished tournaments', () => {
    render(
      <I18nProvider>
        <PublicTournamentSchedule
          snapshot={makeSnapshot({ registrationStatus: 'FINISHED' })}
          resolvedMatches={[sampleMatch]}
          selectedTeamId="ALL"
          onSelectedTeamChange={vi.fn()}
        />
      </I18nProvider>,
    );

    const standingsHeading = screen.getByText('Schlussrangliste');
    const matchesHeading = screen.getByText('Gruppenphase');
    expect(
      standingsHeading.compareDocumentPosition(matchesHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('allows moving teams between groups via touch/keyboard select on GroupAssignmentBoard', () => {
    const onMoveTeam = vi.fn();
    render(
      <I18nProvider>
        <GroupAssignmentBoard
          tournamentId="tour-1"
          groupCount={2}
          groups={[
            { id: 'g1', name: 'A', teamIds: ['t1'] },
            { id: 'g2', name: 'B', teamIds: [] },
          ]}
          teams={[{ id: 't1', name: 'FC Belp a', clubName: 'FC Belp', groupId: 'g1' }]}
          locked={false}
          onMoveTeam={onMoveTeam}
          onSwapTeams={vi.fn()}
        />
      </I18nProvider>,
    );

    const groupSelect = screen.getByLabelText('Gruppe FC Belp a');
    fireEvent.change(groupSelect, { target: { value: 'g2' } });
    expect(onMoveTeam).toHaveBeenCalledWith('t1', 'g2');
  });

  it('blocks saving incomplete player rows instead of silently dropping them', () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <PlayerListEditor
            tournamentStarted={false}
            setErrorMessage={vi.fn()}
            savedTrainerTeams={[]}
            activeEntry={{
              role: 'COACH',
              event: {
                id: 'ev-1',
                name: 'Cup',
                clubName: 'FC Test',
                venue: 'Halle',
                startDate: '2027-06-12',
                endDate: '2027-06-12',
              },
              tournament: {
                id: 't-1',
                customName: 'Junioren E',
                sfvCategory: 'JUNIOREN_E',
                date: '2027-06-12',
                startTime: '09:00',
                maxSquadSize: 9,
                playerListRequired: true,
                registrationStatus: 'OPEN',
                schedulePublished: false,
                showScoresPublicly: true,
              },
              registration: {
                id: 'reg-1',
                eventId: 'ev-1',
                tournamentId: 't-1',
                teamName: 'FC Belp',
                clubName: 'FC Belp',
                trainerName: 'Sandra',
                trainerEmail: 'sandra@fcbelp.ch',
                trainerEmailVerified: true,
                trainerPhone: '+41 79 111 22 33',
                status: 'CONFIRMED',
                createdAt: '2027-05-01T10:00:00Z',
                players: [
                  {
                    id: 'pl-1',
                    firstName: 'Lina',
                    lastName: '',
                    dateOfBirth: '',
                    jerseyNumber: 7,
                  },
                ],
              },
            }}
          />
        </I18nProvider>
      </MemoryRouter>,
    );

    const saveBtn = screen.getByRole('button', {
      name: /Spielerliste speichern/i,
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);
    expect(screen.getByText(/Vorname, Nachname und Geburtsdatum/i)).toBeTruthy();
  });

  it('displays German Gleichstand badge instead of English Tie on unresolved group ties', () => {
    render(
      <I18nProvider>
        <StandingsTable
          groupStandings={[
            {
              groupId: 'g1',
              groupName: 'A',
              hasUnresolvedTie: true,
              allMatchesFinished: true,
              rows: [
                {
                  rank: 1,
                  teamId: 't1',
                  teamName: 'FC Belp',
                  clubName: 'FC Belp',
                  played: 1,
                  won: 0,
                  drawn: 1,
                  lost: 0,
                  goalsFor: 1,
                  goalsAgainst: 1,
                  goalDifference: 0,
                  points: 1,
                  isTiedUnresolved: true,
                },
              ],
            },
          ]}
        />
      </I18nProvider>,
    );

    expect(screen.getByText('Gleichstand')).toBeTruthy();
    expect(screen.queryByText('Tie')).toBeNull();
  });
});
