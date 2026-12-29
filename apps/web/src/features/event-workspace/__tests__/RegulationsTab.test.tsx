import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpApiError } from '../../../api/client';
import { ToastProvider } from '../../../components/ui';
import { I18nProvider } from '../../../i18n/I18nContext';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { RegulationsTab } from '../RegulationsTab';

const updateEventState = vi.hoisted(() => ({
  isPending: false,
  isError: false,
  error: null as Error | null,
  mutate: vi.fn(),
}));

vi.mock('../../../api/queries', () => ({
  useUpdateEvent: () => updateEventState,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  updateEventState.isError = false;
  updateEventState.error = null;
});

function makeEvent(): OrganizerEventDetailDto {
  return {
    id: 'ev-1',
    name: 'Cup',
    clubName: 'FC Test',
    regionalAssociation: 'FVBJ',
    venue: 'Halle',
    contactEmail: 'ok@fctest.ch',
    contactEmailVerified: true,
    startDate: '2027-06-12',
    endDate: '2027-06-12',
    tournamentDays: ['2027-06-12'],
    dayStartTime: '08:00',
    dayEndTime: '19:00',
    published: false,
    organizers: [],
    pendingOrganizerInvitations: [],
    sharedDesk: { eventCode: 'CUP27' },
    regulations: {
      entries: [
        {
          id: 'evt_locker_rooms',
          title: 'Garderoben',
          explanation: 'Kein Essen und Trinken in den Garderoben.',
          enabled: true,
          templateKey: 'locker_rooms',
        },
      ],
    },
    tournaments: [],
  };
}

describe('RegulationsTab', () => {
  it('displays save errors when updating event regulations fails', () => {
    updateEventState.isError = true;
    updateEventState.error = new HttpApiError(
      400,
      'VALIDATION_ERROR',
      'Reglement enthält unzulässige Zeichen.',
    );

    render(
      <MemoryRouter>
        <I18nProvider>
          <ToastProvider>
            <RegulationsTab active event={makeEvent()} />
          </ToastProvider>
        </I18nProvider>
      </MemoryRouter>,
    );

    expect(
      screen.getByText('Reglement enthält unzulässige Zeichen.'),
    ).toBeTruthy();
  });

  it('shows addendum and rules read-only by default and supports inline edit, disable, and add with success toast', () => {
    updateEventState.mutate.mockImplementation((_payload, opts) =>
      opts?.onSuccess?.(),
    );
    render(
      <MemoryRouter>
        <I18nProvider>
          <ToastProvider>
            <RegulationsTab active event={makeEvent()} />
          </ToastProvider>
        </I18nProvider>
      </MemoryRouter>,
    );

    // Read-only by default: no open rule inputs or bottom save button
    expect(screen.getByText('Garderoben')).toBeTruthy();
    expect(
      screen.getByText('Kein Essen und Trinken in den Garderoben.'),
    ).toBeTruthy();
    expect(screen.queryByLabelText(/^Titel$/i)).toBeNull();
    expect(
      screen.queryByLabelText(/Zusätzlicher Hinweis zur Abmeldung/i),
    ).toBeNull();

    // Edit existing rule via Anpassen → dirty-gated Übernehmen
    const editButtons = screen.getAllByRole('button', { name: /^Anpassen$/i });
    fireEvent.click(editButtons[1]);
    const applyBtn = screen.getByRole('button', {
      name: /^Übernehmen$/i,
    }) as HTMLButtonElement;
    expect(applyBtn.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText(/Erklärung \/ Wortlaut/i), {
      target: { value: 'Garderoben sauber hinterlassen.' },
    });
    expect(applyBtn.disabled).toBe(false);
    fireEvent.click(applyBtn);

    expect(updateEventState.mutate).toHaveBeenCalledTimes(1);
    expect(updateEventState.mutate.mock.calls[0]?.[0].regulations.entries[0]).toMatchObject({
      id: 'evt_locker_rooms',
      explanation: 'Garderoben sauber hinterlassen.',
    });
    expect(screen.getByRole('status').textContent).toContain(
      'Änderungen gespeichert.',
    );

    updateEventState.mutate.mockClear();

    // Add a new custom rule via + Weisung hinzufügen → Übernehmen
    fireEvent.click(
      screen.getByRole('button', { name: /\+ Weisung hinzufügen/i }),
    );
    fireEvent.change(screen.getByLabelText(/^Titel$/i), {
      target: { value: 'Parkplätze' },
    });
    fireEvent.change(screen.getByLabelText(/Erklärung \/ Wortlaut/i), {
      target: { value: 'Nur bezeichnete Parkplätze benützen.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Übernehmen$/i }));

    expect(updateEventState.mutate).toHaveBeenCalledTimes(1);
    const [payload] = updateEventState.mutate.mock.calls[0];
    expect(payload.regulations.entries).toHaveLength(2);
    expect(payload.regulations.entries[1]).toMatchObject({
      title: 'Parkplätze',
      explanation: 'Nur bezeichnete Parkplätze benützen.',
      enabled: true,
    });
  });

  it('edits the cancellation addendum inline with dirty-gated Übernehmen and Abbrechen', () => {
    updateEventState.mutate.mockImplementation((_payload, opts) =>
      opts?.onSuccess?.(),
    );
    render(
      <MemoryRouter>
        <I18nProvider>
          <ToastProvider>
            <RegulationsTab active event={makeEvent()} />
          </ToastProvider>
        </I18nProvider>
      </MemoryRouter>,
    );

    // Index 0 is the cancellation addendum Anpassen button
    fireEvent.click(
      screen.getAllByRole('button', { name: /^Anpassen$/i })[0],
    );
    const applyBtn = screen.getByRole('button', {
      name: /^Übernehmen$/i,
    }) as HTMLButtonElement;
    expect(applyBtn.disabled).toBe(true);

    fireEvent.change(
      screen.getByLabelText(/Zusätzlicher Hinweis zur Abmeldung/i),
      { target: { value: 'Rückerstattung erfolgt per Überweisung.' } },
    );
    expect(applyBtn.disabled).toBe(false);

    // Cancel closes without saving
    fireEvent.click(screen.getByRole('button', { name: /^Abbrechen$/i }));
    expect(updateEventState.mutate).not.toHaveBeenCalled();

    // Re-open, edit, and save
    fireEvent.click(
      screen.getAllByRole('button', { name: /^Anpassen$/i })[0],
    );
    fireEvent.change(
      screen.getByLabelText(/Zusätzlicher Hinweis zur Abmeldung/i),
      { target: { value: 'Rückerstattung erfolgt per Überweisung.' } },
    );
    fireEvent.click(screen.getByRole('button', { name: /^Übernehmen$/i }));

    expect(updateEventState.mutate).toHaveBeenCalledTimes(1);
    expect(updateEventState.mutate.mock.calls[0]?.[0].regulations).toMatchObject({
      cancellationAddendum: 'Rückerstattung erfolgt per Überweisung.',
    });
  });
});
