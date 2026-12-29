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
} from '../EventBasicsCard';

const mutateSpy = vi.fn();

vi.mock('../../../api/queries', () => ({
  useUpdateEvent: () => ({
    mutate: mutateSpy,
    isPending: false,
    error: null,
  }),
}));

afterEach(() => {
  cleanup();
  mutateSpy.mockReset();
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
  const [draft, setDraft] = useState(() => createEventBasicsDraft(event));
  return (
    <EventBasicsCard
      event={event}
      draft={draft}
      onChange={(patch) => setDraft((current) => ({ ...current, ...patch }))}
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
  it('derives and locks SFV-Regionalverband when the event belongs to a known club', async () => {
    renderBasics(
      makeEvent({
        clubName: 'SC Münchenbuchsee',
        regionalAssociation: 'FVBJ',
      }),
    );

    const assocSelect = screen.getByLabelText(
      /SFV-Regionalverband/i,
    ) as HTMLSelectElement;

    await waitFor(() => {
      expect(assocSelect.disabled).toBe(true);
    });
    expect(assocSelect.value).toBe('FVBJ');
    expect(screen.getByText('Automatisch vom Verein abgeleitet.')).toBeTruthy();
  });

  it('keeps SFV-Regionalverband editable for unknown clubs and derives + locks when a known club is typed', async () => {
    renderBasics(
      makeEvent({
        clubName: 'FC Fantasie 2027',
        regionalAssociation: 'FVBJ',
      }),
    );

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
      screen.getByRole('button', { name: /Stammdaten speichern/i }),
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

    const feeInput = screen.getByLabelText(
      /Standard-Turniereinsatz/i,
    ) as HTMLInputElement;
    const saveBtn = screen.getByRole('button', {
      name: /Stammdaten speichern/i,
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
  });
});
