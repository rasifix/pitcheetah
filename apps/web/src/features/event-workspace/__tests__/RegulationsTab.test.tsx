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
          <RegulationsTab active event={makeEvent()} />
        </I18nProvider>
      </MemoryRouter>,
    );

    expect(
      screen.getByText('Reglement enthält unzulässige Zeichen.'),
    ).toBeTruthy();
  });

  it('disables Save until regulations change, allows adding a rule, and emits a success notification', () => {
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

    const saveBtn = screen.getByRole('button', {
      name: /Reglement speichern/i,
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);

    fireEvent.click(
      screen.getByRole('button', { name: /\+ Weisung hinzufügen/i }),
    );
    const titleInputs = screen.getAllByLabelText(/^Titel$/i);
    const explanationInputs = screen.getAllByLabelText(/Erklärung \/ Wortlaut/i);
    fireEvent.change(titleInputs[1], { target: { value: 'Parkplätze' } });
    fireEvent.change(explanationInputs[1], {
      target: { value: 'Nur bezeichnete Parkplätze benützen.' },
    });

    expect(saveBtn.disabled).toBe(false);
    fireEvent.click(saveBtn);
    expect(updateEventState.mutate).toHaveBeenCalledTimes(1);
    const [payload] = updateEventState.mutate.mock.calls[0];
    expect(payload.regulations.entries).toHaveLength(2);
    expect(payload.regulations.entries[1]).toMatchObject({
      title: 'Parkplätze',
      explanation: 'Nur bezeichnete Parkplätze benützen.',
      enabled: true,
    });
    expect(screen.getByRole('status').textContent).toContain(
      'Änderungen gespeichert.',
    );
  });
});
