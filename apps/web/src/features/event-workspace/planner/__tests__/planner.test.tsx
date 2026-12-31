import {
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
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
    <MemoryRouter>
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
          getTournamentHref={(id) =>
            `/organizer/events/ev-1/tournaments/${id}?tab=format`
          }
        />
      </I18nProvider>
    </MemoryRouter>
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
  it('renders the daily operating window read-only without time inputs, free-time badge, or duplicate ISO date', () => {
    setup();
    expect(screen.getByText(/08:00 – 18:00/)).toBeTruthy();
    expect(screen.queryByLabelText(/Tagesbeginn/i)).toBeNull();
    expect(screen.queryByLabelText(/Tagesende/i)).toBeNull();
    const dayCol = within(screen.getByTestId(`planner-day-${date}`));
    expect(dayCol.queryByText(/Frei:/i)).toBeNull();
    expect(dayCol.queryByText(date)).toBeNull();
  });

  it('links to the tournament format tab instead of opening an edit modal', () => {
    const { refresh } = setup();
    const placedBlock = within(screen.getByTestId('placed-item-cup'));
    const placedLink = placedBlock.getByRole('link', { name: 'Turnier →' });
    expect(placedLink.getAttribute('href')).toBe(
      '/organizer/events/ev-1/tournaments/cup?tab=format',
    );
    expect(screen.queryByRole('button', { name: 'Bearbeiten' })).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();

    refresh({ ...item, date: '', startTime: '' });
    const trayCard = within(screen.getByTestId('unscheduled-item-cup'));
    const trayLink = trayCard.getByRole('link', { name: 'Turnier →' });
    expect(trayLink.getAttribute('href')).toBe(
      '/organizer/events/ev-1/tournaments/cup?tab=format',
    );
    expect(trayCard.queryByRole('button', { name: 'Bearbeiten' })).toBeNull();
  });

  it('blocks placement for locked unscheduled items while keeping the tournament link', () => {
    const { update } = setup({
      ...item,
      locked: true,
      date: '',
      startTime: '',
    });
    fireEvent.click(screen.getByTitle('Auf Tag legen ' + date));
    expect(screen.getByRole('link', { name: 'Turnier →' }).getAttribute('href')).toBe(
      '/organizer/events/ev-1/tournaments/cup?tab=format',
    );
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

});
