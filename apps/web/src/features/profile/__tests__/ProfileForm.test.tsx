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
  it('disables submit when pristine and submits trimmed updates', () => {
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

    const saveBtn = screen.getByRole('button', {
      name: /Profil speichern/i,
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText(/Standard-Verein/i), {
      target: { value: '  FC Bern  ' },
    });
    expect(saveBtn.disabled).toBe(false);

    fireEvent.click(saveBtn);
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
  });
});
