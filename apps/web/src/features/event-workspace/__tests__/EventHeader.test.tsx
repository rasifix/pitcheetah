import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../../i18n/I18nContext';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { EventHeader } from '../EventHeader';

const mocks = vi.hoisted(() => ({
  deleteEventMutate: vi.fn(),
  unpublishEventMutate: vi.fn(),
  publishEventMutate: vi.fn(),
  cancelEventMutate: vi.fn(),
}));

vi.mock('../../../api/queries', () => ({
  useDeleteEvent: () => ({
    isPending: false,
    error: null,
    reset: vi.fn(),
    mutate: mocks.deleteEventMutate,
  }),
  useUnpublishEvent: () => ({
    isPending: false,
    error: null,
    reset: vi.fn(),
    mutate: mocks.unpublishEventMutate,
  }),
  usePublishEvent: () => ({
    isPending: false,
    isError: false,
    error: null,
    mutate: mocks.publishEventMutate,
  }),
  useCancelEvent: () => ({
    isPending: false,
    error: null,
    reset: vi.fn(),
    mutate: mocks.cancelEventMutate,
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function makeEvent(
  overrides: Partial<OrganizerEventDetailDto> = {},
): OrganizerEventDetailDto {
  return {
    id: 'ev-1',
    name: '30. Buchsi-Cup 2027',
    clubName: 'SC Münchenbuchsee',
    regionalAssociation: 'FVBJ',
    venue: 'Bodenackerhalle',
    contactEmail: 'ok@scbuchsi.ch',
    contactEmailVerified: true,
    startDate: '2027-06-12',
    endDate: '2027-06-13',
    tournamentDays: ['2027-06-12', '2027-06-13'],
    dayStartTime: '08:00',
    dayEndTime: '19:00',
    published: false,
    organizers: [{ userId: 'u-1', name: 'Marc Keller', email: 'ok@scbuchsi.ch' }],
    pendingOrganizerInvitations: [],
    sharedDesk: { eventCode: 'BUCHSI27' },
    regulations: {
      entries: [],
    },
    tournaments: [],
    ...overrides,
  };
}

describe('EventHeader', () => {
  it('exposes Delete Draft on private events and status badge + Unpublish on published events without deadline controls in banner', () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <EventHeader event={makeEvent({ published: false })} setActionError={vi.fn()} />
        </I18nProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('ENTWURF')).toBeTruthy();
    expect(screen.getByText('Bodenackerhalle')).toBeTruthy();
    expect(screen.getByText('SC Münchenbuchsee')).toBeTruthy();
    expect(screen.queryByText(/FVBJ/)).toBeNull();
    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Entwurf löschen/i }));
    const delDialog = within(screen.getByRole('dialog'));
    fireEvent.click(delDialog.getByRole('button', { name: /Entwurf löschen/i }));
    expect(mocks.deleteEventMutate).toHaveBeenCalledWith('ev-1', expect.any(Object));

    cleanup();
    render(
      <MemoryRouter>
        <I18nProvider>
          <EventHeader
            event={makeEvent({
              published: true,
              registrationOpensAt: '2026-01-01T10:00:00.000Z',
              registrationClosesAt: '2026-01-02T10:00:00.000Z',
            })}
            setActionError={vi.fn()}
          />
        </I18nProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('VERÖFFENTLICHT')).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /Anmeldefrist/i }),
    ).toBeNull();
    expect(screen.queryByText(/Anmeldefrist:/i)).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: /Auf Privat zurücksetzen/i }),
    );
    const unpubDialog = within(screen.getByRole('dialog'));
    fireEvent.click(
      unpubDialog.getByRole('button', { name: /Auf Privat zurücksetzen/i }),
    );
    expect(mocks.unpublishEventMutate).toHaveBeenCalledTimes(1);
    fireEvent.click(unpubDialog.getAllByRole('button', { name: /^Abbrechen$/i })[0]);

    fireEvent.click(screen.getByRole('button', { name: /Anlass absagen/i }));
    const cancelDialog = within(
      screen.getByRole('dialog', { name: /Anlass endgültig absagen/i }),
    );
    fireEvent.change(cancelDialog.getByLabelText(/Begründung/i), {
      target: { value: 'Hallensperrung' },
    });
    fireEvent.click(cancelDialog.getByRole('button', { name: /Anlass absagen/i }));
    expect(mocks.cancelEventMutate).toHaveBeenCalledWith(
      'Hallensperrung',
      expect.any(Object),
    );
  });
});
