import {
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../../../i18n/I18nContext';
import { createDefaultTournamentDraft } from '../../../../components/domain/TournamentFormFields';
import { EventSchedulePlanner } from '../EventSchedulePlanner';
import { pointerStart, trackLayout } from '../timeline';

const date = '2027-01-16';
const draft = createDefaultTournamentDraft(date);
const item = { ...draft, id: 'cup', locked: false };

function setup(initial = item) {
  const update = vi.fn();
  const view = (current: typeof item) => (
    <I18nProvider>
      <EventSchedulePlanner
        scheduleWindow={{
          startDate: date,
          endDate: date,
          dayStartTime: '08:00',
          dayEndTime: '18:00',
        }}
        items={[current]}
        onUpdateItem={update}
      />
    </I18nProvider>
  );
  const { rerender } = render(view(initial));
  return { update, refresh: (current: typeof item) => rerender(view(current)) };
}

afterEach(cleanup);

describe('event day planner', () => {
  it('places at the first free slot and omits planner metadata', () => {
    const { update } = setup({ ...item, date: '', startTime: '' });
    fireEvent.click(screen.getByTitle('Auf Tag legen ' + date));
    expect(update).toHaveBeenCalledWith(item.id, {
      ...draft,
      startTime: '08:00',
    });
  });

  it('nudges in quarter hours, unschedules and protects published blocks', () => {
    const { update, refresh } = setup();
    const block = within(screen.getByTestId('placed-item-cup'));
    fireEvent.click(block.getByTitle('+15 Min.'));
    expect(update).toHaveBeenLastCalledWith(item.id, {
      ...draft,
      startTime: '09:15',
    });
    fireEvent.click(block.getByTitle('Entfernen'));
    expect(update).toHaveBeenLastCalledWith(item.id, {
      ...draft,
      date: '',
      startTime: '',
    });
    refresh({ ...item, locked: true });
    expect(block.queryAllByRole('button')).toHaveLength(0);
    expect(screen.getByTestId('placed-item-cup').draggable).toBe(false);
  });

  it('uses the grab offset for both the preview and the drop', () => {
    const { update } = setup();
    const block = screen.getByTestId('placed-item-cup');
    const track = block.parentElement!;
    const dataTransfer = { setData: vi.fn(), getData: () => item.id };
    function drag(
      type: 'dragStart' | 'dragOver' | 'drop',
      target: HTMLElement,
      y: number,
    ) {
      const event = createEvent[type](target);
      Object.defineProperties(event, {
        clientY: { value: y },
        dataTransfer: { value: dataTransfer },
      });
      fireEvent(target, event);
    }
    drag('dragStart', block, 23);
    drag('dragOver', track, 162);
    expect(within(track).getByText(/^10:00 –/)).toBeTruthy();
    expect(update).not.toHaveBeenCalled();
    drag('drop', track, 162);
    expect(update).toHaveBeenCalledWith(item.id, {
      ...draft,
      startTime: '10:00',
    });
    expect(within(track).queryByText(/^10:00 –/)).toBeNull();
  });
  it('closes an open editor when the tournament is locked and discards its draft', () => {
    const { update, refresh } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    refresh({ ...item, locked: true });
    expect(screen.queryByRole('dialog')).toBeNull();
    refresh(item);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(update).not.toHaveBeenCalled();
  });

  it('blocks placement and editing for locked unscheduled items', () => {
    const { update } = setup({
      ...item,
      locked: true,
      date: '',
      startTime: '',
    });
    fireEvent.click(screen.getByTitle('Auf Tag legen ' + date));
    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(update).not.toHaveBeenCalled();
  });

  it('bounds pointer times and extends the ruler for a preview past closing', () => {
    expect(pointerStart(-50, 0, 480)).toBe(480);
    expect(pointerStart(2000, 0, 480)).toBe(1410);
    const layout = trackLayout([], 480, 1080, {
      date,
      startMinutes: 1065,
      durationMinutes: 90,
    });
    expect(layout.overflowExtraMin).toBe(75);
    expect(layout.totalTrackHeightPx).toBeGreaterThan(layout.baseTrackHeightPx);
    expect(layout.hourTicks.at(-1)).toBe(1140);
  });

  it('keeps a failed quick edit open until a successful retry', async () => {
    const { update } = setup();
    let finish!: (ok: boolean) => void;
    update.mockImplementationOnce(() => new Promise<boolean>(resolve => { finish = resolve; }));
    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    const dialog = within(screen.getByRole('dialog'));
    const save = dialog.getByRole('button', { name: 'Änderungen übernehmen' });
    fireEvent.click(save);
    expect(save.getAttribute('aria-busy')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('dialog')).toBeTruthy();
    finish(false);
    expect(await dialog.findByText('Die Aktion ist fehlgeschlagen.')).toBeTruthy();
    update.mockResolvedValueOnce(true);
    fireEvent.click(save);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(update).toHaveBeenCalledTimes(2);
  });

  it('commits a quick edit only on save, keeps SFV category fixed, preserves the scheduled slot, and derives backend customName', () => {
    const { update } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.queryByLabelText(/Turniername/i)).toBeNull();
    expect(dialog.queryByLabelText('Offizielle SFV-Kategorie')).toBeNull();
    expect(dialog.getByText('Junioren D7')).toBeTruthy();
    fireEvent.click(dialog.getByRole('checkbox', { name: '1. Stärkeklasse' }));
    expect(update).not.toHaveBeenCalled();
    fireEvent.click(dialog.getByRole('button', { name: 'Änderungen übernehmen' }));
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(item.id, {
      ...draft,
      strengthLevels: ['LEVEL_1', 'LEVEL_2'],
      customName: 'Junioren D7 · 1. Stärkeklasse / 2. Stärkeklasse',
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

});
