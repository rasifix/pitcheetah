import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../../i18n/I18nContext';
import { GroupAssignmentBoard } from '../GroupAssignmentBoard';

afterEach(() => {
  cleanup();
});

describe('GroupAssignmentBoard', () => {
  it('allows moving teams between groups via touch/keyboard select', () => {
    const onMoveTeam = vi.fn();
    render(
      <I18nProvider>
        <GroupAssignmentBoard
          board={{
            tournamentId: 'tour-1',
            groupCount: 2,
            groups: [
              { id: 'g1', name: 'A', teamIds: ['t1'] },
              { id: 'g2', name: 'B', teamIds: [] },
            ],
            teams: [{ id: 't1', name: 'FC Belp a', clubName: 'FC Belp', groupId: 'g1' }],
          }}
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
});
