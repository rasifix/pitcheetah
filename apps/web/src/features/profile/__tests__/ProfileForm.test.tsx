import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../../i18n/I18nContext';
import { ProfileForm } from '../ProfileForm';

const mocks = vi.hoisted(() => ({
  updateProfileMutate: vi.fn(),
}));

vi.mock('../../../api/queries', () => ({
  useUpdateProfile: () => ({
    isPending: false,
    error: null,
    mutate: mocks.updateProfileMutate,
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('ProfileForm', () => {
  it('starts read-only, enters edit mode on Bearbeiten, gates submit on dirty state, and cancels cleanly', () => {
    mocks.updateProfileMutate.mockImplementation((_payload, opts) =>
      opts?.onSuccess?.(),
    );
    render(
      <I18nProvider>
        <ProfileForm
          initial={{
            firstName: 'Sandra',
            lastName: 'Moser',
            email: 'sandra@fcbelp.ch',
            phone: '+41 79 111 22 33',
            defaultClubName: 'FC Belp',
            defaultClubSfvClubNumber: '',
          }}
        />
      </I18nProvider>,
    );

    expect(screen.getByText('Sandra')).toBeTruthy();
    expect(screen.getByText('FC Belp')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Profil speichern/i })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    const saveBtn = screen.getByRole('button', {
      name: /Profil speichern/i,
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);

    // Cancel discards unsaved edits and returns to read-only
    fireEvent.change(screen.getByLabelText(/Standard-Verein/i), {
      target: { value: '  FC Bern  ' },
    });
    expect(saveBtn.disabled).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Abbrechen' }));
    expect(screen.queryByRole('button', { name: /Profil speichern/i })).toBeNull();

    // Re-entering edit mode starts pristine again and submits trimmed updates
    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    const saveBtn2 = screen.getByRole('button', {
      name: /Profil speichern/i,
    }) as HTMLButtonElement;
    expect(saveBtn2.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText(/Standard-Verein/i), {
      target: { value: '  FC Bern  ' },
    });
    fireEvent.click(saveBtn2);
    expect(mocks.updateProfileMutate).toHaveBeenCalledWith(
      {
        firstName: 'Sandra',
        lastName: 'Moser',
        phone: '+41 79 111 22 33',
        defaultClubName: 'FC Bern',
        defaultClubSfvClubNumber: '',
      },
      expect.any(Object),
    );
    expect(screen.queryByRole('button', { name: /Profil speichern/i })).toBeNull();
  });
});
