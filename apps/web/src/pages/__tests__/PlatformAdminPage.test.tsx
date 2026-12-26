import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpApiError } from '../../api/client';
import { I18nProvider } from '../../i18n/I18nContext';
import { PlatformAdminPage } from '../PlatformAdminPage';

const queryMocks = vi.hoisted(() => ({
  revokeMutate: vi.fn(),
  appointMutate: vi.fn(),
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
          createdAt: '2027-01-01T00:00:00Z',
          eventRoles: [],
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
    mutate: vi.fn(),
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

describe('PlatformAdminPage', () => {
  it('displays errors when revoking an invitation fails', () => {
    queryMocks.revokeMutate.mockImplementation((_id, opts) => {
      opts?.onError?.(
        new HttpApiError(409, 'INVALID_STATE_TRANSITION', 'Einladung bereits verwendet.'),
      );
    });

    render(
      <MemoryRouter>
        <I18nProvider>
          <PlatformAdminPage />
        </I18nProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Widerrufen/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Einladung widerrufen/i }));
    expect(screen.getByText('Einladung bereits verwendet.')).toBeTruthy();
  });
});
