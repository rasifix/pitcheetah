import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { I18nProvider } from '../../../i18n/I18nContext';
import { StandingsTable } from '../StandingsTable';

afterEach(() => {
  cleanup();
});

describe('StandingsTable', () => {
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
