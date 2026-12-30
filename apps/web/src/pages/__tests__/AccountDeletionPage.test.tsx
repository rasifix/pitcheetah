import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../i18n/I18nContext';
import { AccountDeletionPage } from '../AccountDeletionPage';

const mocks = vi.hoisted(() => ({
  me: {
    data: {
      id: 'u1',
      email: 'owner@example.ch',
      firstName: 'Max',
      lastName: 'Muster',
      name: 'Max Muster',
      emailVerified: true,
      platformAdmin: false,
      canCreateEvents: true,
    },
    error: null as Error | null,
    isLoading: false,
    isFetching: false,
    refetch: vi.fn(),
  },
  impact: {
    data: { items: [] } as { items: Array<{ scopeId: string; scopeName: string; role: 'ORGANIZER' | 'TRAINER' }> } | undefined,
    error: null as Error | null,
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  },
  deletion: {
    data: { request: null } as { request: null } | undefined,
    error: null as Error | null,
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  },
  createRequest: {
    isPending: false,
    mutate: vi.fn(),
  },
}));

vi.mock('../../api/queries', () => ({
  useCurrentUser: () => mocks.me,
  useAccountDeletionImpact: () => mocks.impact,
  useAccountDeletionRequest: () => mocks.deletion,
  useRequestAccountDeletion: () => mocks.createRequest,
  useCancelAccountDeletionRequest: () => ({ isPending: false, mutate: vi.fn() }),
  useUpdateAccountDeletionHandover: () => ({ isPending: false, mutate: vi.fn(), variables: undefined }),
  useAcceptAccountDeletionHandover: () => ({ isPending: false, mutate: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.impact = {
    data: { items: [] },
    error: null,
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  };
  mocks.createRequest = { isPending: false, mutate: vi.fn() };
});

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/account/deletion']}>
      <I18nProvider>
        <AccountDeletionPage />
      </I18nProvider>
    </MemoryRouter>,
  );
}

describe('AccountDeletionPage (B-11)', () => {
  it('renders a breadcrumb linking back to Profile', () => {
    renderPage();

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    const profileLink = breadcrumb.querySelector('a');
    expect(profileLink?.textContent).toBe('Profil');
    expect(profileLink?.getAttribute('href')).toBe('/profile');
    expect(
      breadcrumb.querySelector('[aria-current="page"]')?.textContent,
    ).toBe('Konto löschen');
  });

  it('blocks rendering the deletion form when impact query fails', () => {
    mocks.impact = {
      data: undefined,
      error: new Error('network error'),
      isLoading: false,
      isError: true,
      isFetching: false,
      refetch: vi.fn(),
    };

    renderPage();

    expect(screen.queryByRole('button', { name: /Löschung anfragen/i })).toBeNull();
    expect(screen.getByRole('button', { name: /Erneut versuchen/i })).toBeTruthy();
  });

  it('keeps the confirmation modal open until mutation succeeds and displays errors inside the modal on failure', () => {
    mocks.createRequest.mutate = vi.fn((_handovers, opts) => {
      opts?.onError?.(new Error('Löschung fehlgeschlagen'));
    });

    renderPage();

    fireEvent.click(screen.getByRole('button', { name: /Löschung anfragen/i }));
    const confirmBtn = screen.getByRole('button', { name: /^Konto löschen$/i });
    fireEvent.click(confirmBtn);

    expect(mocks.createRequest.mutate).toHaveBeenCalledTimes(1);
    // Modal stays open on error and shows error message
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByText('Löschung fehlgeschlagen')).toBeTruthy();
  });

  it('disables submitting deletion when required handover emails are missing or invalid', () => {
    mocks.impact.data = {
      items: [{ scopeId: 'ev-1', scopeName: 'Buchsicup', role: 'ORGANIZER' }],
    };

    renderPage();

    const submitBtn = screen.getByRole('button', {
      name: /Löschung anfragen/i,
    }) as HTMLButtonElement;
    expect(submitBtn.disabled).toBe(true);

    const input = screen.getByLabelText(/E-Mail des Nachfolgers/i);
    fireEvent.change(input, { target: { value: 'invalid' } });
    expect(submitBtn.disabled).toBe(true);

    fireEvent.change(input, { target: { value: 'nachfolger@verein.ch' } });
    expect(submitBtn.disabled).toBe(false);
  });
});
