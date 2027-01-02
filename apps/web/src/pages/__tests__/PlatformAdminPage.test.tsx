import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpApiError } from '../../api/client';
import { I18nProvider } from '../../i18n/I18nContext';
import { PlatformAdminPage } from '../PlatformAdminPage';

const queryMocks = vi.hoisted(() => ({
  revokeMutate: vi.fn(),
  appointMutate: vi.fn(),
  createInviteMutate: vi.fn(),
}));

vi.mock('../../api/queries', () => ({
  useCurrentUser: () => ({
    data: {
      id: 'admin-1',
      email: 'admin@pitcheetah.ch',
      firstName: 'Admin',
      lastName: 'One',
      name: 'Admin One',
      emailVerified: true,
      platformAdmin: true,
      canCreateEvents: true,
    },
    error: null,
    isLoading: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
  usePlatformAdminInvitations: () => ({
    data: {
      items: [
        {
          id: 'inv-1',
          email: 'pilot1@club.ch',
          status: 'PENDING',
          createdAt: '2027-01-01T00:00:00Z',
          expiresAt: '2027-02-01T00:00:00Z',
          invitedBy: 'Admin One',
        },
        {
          id: 'inv-2',
          email: 'pilot2@club.ch',
          status: 'PENDING',
          createdAt: '2027-01-01T00:00:00Z',
          expiresAt: '2027-02-01T00:00:00Z',
          invitedBy: 'Admin One',
        },
      ],
    },
    error: null,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
  usePlatformAdminUsers: () => ({
    data: {
      items: [
        {
          id: 'u-2',
          name: 'Marco Duss',
          email: 'marco@club.ch',
          emailVerified: true,
          platformAdmin: false,
          canCreateEvents: false,
          organizedTournamentCount: 2,
          registeredTeamCount: 4,
          defaultClubName: 'FC Test',
          defaultClubSfvClubNumber: '12345',
          createdAt: '2027-01-01T00:00:00Z',
          eventRoles: [{ eventId: 'event-1', eventName: 'Frühlingscup', roles: ['ORGANIZER'] }],
        },
      ],
    },
    error: null,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
  useCreatePilotInvitation: () => ({
    isPending: false,
    isError: false,
    error: null,
    mutate: queryMocks.createInviteMutate,
  }),
  useRevokePilotInvitation: () => ({
    isPending: false,
    variables: undefined,
    mutate: queryMocks.revokeMutate,
  }),
  useAppointPlatformAdmin: () => ({
    isPending: false,
    variables: undefined,
    mutate: queryMocks.appointMutate,
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function CurrentPath() {
  const location = useLocation();
  return <output data-testid="current-path">{location.pathname}</output>;
}

function renderAdminPage(initialPath = '/platform-admin') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <I18nProvider>
        <CurrentPath />
        <PlatformAdminPage />
      </I18nProvider>
    </MemoryRouter>,
  );
}

describe('PlatformAdminPage', () => {
  it('displays errors when revoking an invitation fails', () => {
    queryMocks.revokeMutate.mockImplementation((_id, opts) => {
      opts?.onError?.(
        new HttpApiError(409, 'INVALID_STATE_TRANSITION', 'Einladung bereits verwendet.'),
      );
    });

    renderAdminPage();

    fireEvent.click(screen.getByRole('tab', { name: 'Piloteinladungen' }));
    expect(screen.getByTestId('current-path').textContent).toBe('/platform-admin/pilot-invitations');
    fireEvent.click(screen.getAllByRole('button', { name: /Widerrufen/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Einladung widerrufen/i }));
    expect(screen.getByText('Einladung bereits verwendet.')).toBeTruthy();
  });

  it('uses standard tabs and shows a compact user table with role details in the pane', () => {
    renderAdminPage();

    expect(screen.getByRole('tablist')).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Benutzer' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tab', { name: 'Piloteinladungen' }).getAttribute('aria-selected')).toBe('false');
    fireEvent.click(screen.getByRole('tab', { name: 'Benutzer' }));
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.getByText('FC Test')).toBeTruthy();
    expect(screen.getByText('2 Turniere organisiert')).toBeTruthy();
    expect(screen.getByText('4 Teams angemeldet')).toBeTruthy();
    const detailToggle = screen.getByRole('button', { name: 'Details für Marco Duss öffnen' });
    expect(detailToggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById('platform-admin-user-details')?.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByRole('img', { name: 'Darf Events erstellen: Nein' })).toBeTruthy();
    expect(screen.queryByText('Event-Rollen', { selector: 'td' })).toBeNull();
    fireEvent.click(detailToggle);
    expect(screen.getByText('Frühlingscup')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Details für Marco Duss schliessen' }).getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Detailbereich schliessen' }));
    expect(screen.queryByText('Frühlingscup')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Details für Marco Duss öffnen' }));
    fireEvent.click(screen.getByRole('button', { name: 'Details für Marco Duss schliessen' }));
    expect(screen.queryByText('Frühlingscup')).toBeNull();
  });

  it('opens pilot invitations from their dedicated route', () => {
    renderAdminPage('/platform-admin/pilot-invitations');

    expect(screen.getByRole('tab', { name: 'Piloteinladungen' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('pilot1@club.ch')).toBeTruthy();
    expect(screen.getByTestId('current-path').textContent).toBe('/platform-admin/pilot-invitations');
  });

  it('can invite a selected existing user to the pilot from the row action menu', () => {
    renderAdminPage();
    fireEvent.click(screen.getByRole('tab', { name: 'Benutzer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Aktionen für Marco Duss' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Zum Pilot einladen' }));
    fireEvent.click(screen.getByRole('button', { name: 'Einladung senden' }));
    expect(queryMocks.createInviteMutate).toHaveBeenCalledWith(
      { email: 'marco@club.ch', expiresInDays: 14 },
      expect.any(Object),
    );
  });
});
