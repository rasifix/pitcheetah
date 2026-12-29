import { useState } from 'react';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../../i18n/I18nContext';
import { ToastProvider } from '../../../components/ui';
import type { OrganizerEventDetailDto } from '../../../api/types';
import {
  createEventBasicsDraft,
  EventBasicsCard,
  type EventBasicsDraft,
} from '../EventBasicsCard';

const mutateSpy = vi.fn();
const publishMutateSpy = vi.fn();

vi.mock('../../../api/queries', () => ({
  useUpdateEvent: () => ({
    mutate: mutateSpy,
    isPending: false,
    error: null,
  }),
  usePublishEvent: () => ({
    mutate: publishMutateSpy,
    isPending: false,
    error: null,
  }),
}));

afterEach(() => {
  cleanup();
  mutateSpy.mockReset();
  publishMutateSpy.mockReset();
});

function makeEvent(
  overrides: Partial<OrganizerEventDetailDto> = {},
): OrganizerEventDetailDto {
  return {
    id: 'ev-1',
    name: 'Testcup 2027',
    clubName: 'FC Fantasie 2027',
    regionalAssociation: 'FVBJ',
    venue: 'Sporthalle',
    contactEmail: 'ok@fctest.ch',
    contactEmailVerified: true,
    startDate: '2027-06-12',
    endDate: '2027-06-12',
    tournamentDays: ['2027-06-12'],
    dayStartTime: '08:00',
    dayEndTime: '19:00',
    published: false,
    organizers: [{ userId: 'u-1', name: 'Max Muster', email: 'ok@fctest.ch' }],
    pendingOrganizerInvitations: [],
    sharedDesk: { eventCode: 'TEST27' },
    regulations: { entries: [] },
    tournaments: [],
    ...overrides,
  };
}

function Harness({ event }: { event: OrganizerEventDetailDto }) {
  const [draft, setDraft] = useState<EventBasicsDraft | null>(null);
  return (
    <EventBasicsCard
      event={event}
      draft={draft}
      onStartEdit={() => setDraft(createEventBasicsDraft(event))}
      onChange={(patch) =>
        setDraft((current) => (current ? { ...current, ...patch } : current))
      }
      onCancel={() => setDraft(null)}
    />
  );
}

function renderBasics(event: OrganizerEventDetailDto) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <I18nProvider>
        <ToastProvider>
          <Harness event={event} />
        </ToastProvider>
      </I18nProvider>
    </QueryClientProvider>,
  );
}

describe('EventBasicsCard SFV-Regionalverband derivation', () => {
  it('shows event basics read-only by default and derives + locks SFV-Regionalverband in edit mode for a known club', async () => {
    renderBasics(
      makeEvent({
        clubName: 'SC Münchenbuchsee',
        regionalAssociation: 'FVBJ',
      }),
    );

    expect(screen.getByText('Testcup 2027')).toBeTruthy();
    expect(screen.getByText('SC Münchenbuchsee')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Speichern' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));

    const assocSelect = screen.getByLabelText(
      /SFV-Regionalverband/i,
    ) as HTMLSelectElement;

    await waitFor(() => {
      expect(assocSelect.disabled).toBe(true);
    });
    expect(assocSelect.value).toBe('FVBJ');
    expect(screen.getByText('Automatisch vom Verein abgeleitet.')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Abbrechen' }));
    expect(screen.queryByRole('button', { name: 'Speichern' })).toBeNull();
  });

  it('keeps SFV-Regionalverband editable for unknown clubs and derives + locks when a known club is typed', async () => {
    renderBasics(
      makeEvent({
        clubName: 'FC Fantasie 2027',
        regionalAssociation: 'FVBJ',
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));

    const clubInput = screen.getByLabelText(
      /Veranstaltender Verein/i,
    ) as HTMLInputElement;
    const assocSelect = screen.getByLabelText(
      /SFV-Regionalverband/i,
    ) as HTMLSelectElement;

    expect(assocSelect.disabled).toBe(false);
    expect(assocSelect.value).toBe('FVBJ');

    // Typing a known club derives FVNWS and locks the field read-only
    fireEvent.change(clubInput, { target: { value: 'FC Basel 1893' } });

    await waitFor(() => {
      expect(assocSelect.value).toBe('FVNWS');
      expect(assocSelect.disabled).toBe(true);
    });

    // Submitting sends the derived regionalAssociation
    fireEvent.click(
      screen.getByRole('button', { name: 'Speichern' }),
    );
    expect(mutateSpy).toHaveBeenCalledTimes(1);
    expect(mutateSpy.mock.calls[0]?.[0]).toMatchObject({
      clubName: 'FC Basel 1893',
      regionalAssociation: 'FVNWS',
    });
  });

  it('disambiguates duplicate club names via autocomplete selection and unlocks when switched to a custom club', async () => {
    renderBasics(
      makeEvent({
        clubName: 'FC Fantasie 2027',
        regionalAssociation: 'FVBJ',
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));

    const clubInput = screen.getByLabelText(
      /Veranstaltender Verein/i,
    ) as HTMLInputElement;
    const assocSelect = screen.getByLabelText(
      /SFV-Regionalverband/i,
    ) as HTMLSelectElement;

    fireEvent.focus(clubInput);
    fireEvent.change(clubInput, { target: { value: 'FC Gossau' } });

    const ofvOption = await screen.findByRole('option', {
      name: /12334.*OFV/i,
    });
    fireEvent.click(ofvOption);

    expect(clubInput.value).toBe('FC Gossau');
    expect(assocSelect.value).toBe('OFV');
    expect(assocSelect.disabled).toBe(true);

    // Changing to an unknown custom club unlocks SFV-Regionalverband again
    fireEvent.change(clubInput, { target: { value: 'FC Eigenbau' } });
    await waitFor(() => {
      expect(assocSelect.disabled).toBe(false);
    });
    fireEvent.change(assocSelect, { target: { value: 'SOFV' } });
    expect(assocSelect.value).toBe('SOFV');
  });

  it('caps defaultEntryFeeChf at 200 CHF, sends null when cleared, and shows a success notification', () => {
    mutateSpy.mockImplementation((_payload, opts) => opts?.onSuccess?.());
    renderBasics(makeEvent({ defaultEntryFeeChf: 120 }));

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));

    const feeInput = screen.getByLabelText(
      /Standard-Turniereinsatz/i,
    ) as HTMLInputElement;
    const saveBtn = screen.getByRole('button', {
      name: 'Speichern',
    }) as HTMLButtonElement;

    expect(saveBtn.disabled).toBe(true);

    // Exceeding 200 CHF keeps Save disabled
    fireEvent.change(feeInput, { target: { value: '201' } });
    expect(saveBtn.disabled).toBe(true);

    // Clearing the fee enables Save and sends defaultEntryFeeChf: null
    fireEvent.change(feeInput, { target: { value: '' } });
    expect(saveBtn.disabled).toBe(false);

    fireEvent.click(saveBtn);
    expect(mutateSpy).toHaveBeenCalledTimes(1);
    expect(mutateSpy.mock.calls[0]?.[0]).toMatchObject({
      defaultEntryFeeChf: null,
    });
    expect(screen.getByRole('status').textContent).toContain(
      'Stammdaten gespeichert.',
    );
    expect(screen.queryByRole('button', { name: 'Speichern' })).toBeNull();
  });

  it('shows Turniertage read-only and saves tournament day changes only when submitting Event Basics', () => {
    mutateSpy.mockImplementation((_payload, opts) => opts?.onSuccess?.());
    renderBasics(makeEvent({ tournamentDays: ['2027-06-12'] }));

    expect(screen.getByText(/Turniertage \(1\)/i)).toBeTruthy();
    expect(screen.getByText(/12\.06\.2027/)).toBeTruthy();
    expect(screen.queryByTestId('tournament-days-editor')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    expect(screen.getByTestId('tournament-days-editor')).toBeTruthy();

    // Adding a day updates draft locally without immediate PATCH
    fireEvent.click(screen.getByRole('button', { name: /\+ Folgetag/i }));
    expect(mutateSpy).not.toHaveBeenCalled();
    expect(screen.getByTestId('tournament-day-chip-2027-06-13')).toBeTruthy();

    // Cancel discards unsaved day changes
    fireEvent.click(screen.getByRole('button', { name: 'Abbrechen' }));
    expect(screen.queryByText(/13\.06\.2027/)).toBeNull();

    // Re-enter edit mode, add day, and save atomically
    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    fireEvent.click(screen.getByRole('button', { name: /\+ Folgetag/i }));
    fireEvent.click(
      screen.getByRole('button', { name: 'Speichern' }),
    );
    expect(mutateSpy).toHaveBeenCalledTimes(1);
    expect(mutateSpy.mock.calls[0]?.[0]).toMatchObject({
      tournamentDays: ['2027-06-12', '2027-06-13'],
    });
  });

  it('displays and edits Anmeldestart and Anmeldefrist inside Anlass-Stammdaten for published events', () => {
    publishMutateSpy.mockImplementation((_payload, opts) => opts?.onSuccess?.());
    renderBasics(
      makeEvent({
        published: true,
        registrationOpensAt: '2026-01-01T08:00:00.000Z',
        registrationClosesAt: '2027-06-10T18:00:00.000Z',
      }),
    );

    expect(screen.getByText('Anmeldung ab')).toBeTruthy();
    expect(screen.getByText('Anmeldung bis')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    // Opening already passed, so opening inputs are locked and deadline inputs are editable
    expect(screen.queryByLabelText(/Anmeldestart · Datum/i)).toBeNull();
    const closeDateInput = screen.getByLabelText(
      /Anmeldefrist · Datum/i,
    ) as HTMLInputElement;
    const saveBtn = screen.getByRole('button', {
      name: 'Speichern',
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);

    fireEvent.change(closeDateInput, { target: { value: '2027-06-11' } });
    expect(saveBtn.disabled).toBe(false);

    fireEvent.click(saveBtn);
    expect(mutateSpy).not.toHaveBeenCalled();
    expect(publishMutateSpy).toHaveBeenCalledTimes(1);
    expect(publishMutateSpy.mock.calls[0]?.[0]).toMatchObject({
      registrationOpensAt: '2026-01-01T08:00:00.000Z',
      registrationClosesAt: expect.stringContaining('2027-06-11'),
    });
  });
});
