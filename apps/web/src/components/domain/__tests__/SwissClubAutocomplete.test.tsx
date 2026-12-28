import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../../i18n/I18nContext';
import { SwissClubAutocomplete } from '../SwissClubAutocomplete';

afterEach(cleanup);

describe('SwissClubAutocomplete', () => {
  it('shows same-name clubs with their SFV numbers and selects the chosen association', async () => {
    const onSelect = vi.fn();
    render(
      <I18nProvider>
        <SwissClubAutocomplete
          label="Verein"
          value="FC Gossau"
          onChange={vi.fn()}
          onSelect={onSelect}
          optionLabel={(club) => `${club.regionalAssociation} · ${club.sfvClubNumber}`}
        />
      </I18nProvider>,
    );

    fireEvent.focus(screen.getByRole('combobox'));
    const listbox = await screen.findByRole('listbox');
    const options = within(listbox).getAllByRole('option');
    expect(options).toHaveLength(2);
    expect(options[0].textContent).toContain('11076');
    expect(options[1].textContent).toContain('12334');
    fireEvent.click(options[0]);
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ sfvClubNumber: '11076', regionalAssociation: 'FVRZ' }),
    );
  });

  it('hides suggestions immediately when cleared without leaving stale options', async () => {
    const view = (value: string) => (
      <I18nProvider>
        <SwissClubAutocomplete
          label="Verein"
          value={value}
          onChange={vi.fn()}
          onSelect={vi.fn()}
          optionLabel={(club) => `${club.regionalAssociation} · ${club.sfvClubNumber}`}
        />
      </I18nProvider>
    );
    const { rerender } = render(view('FC Gossau'));
    fireEvent.focus(screen.getByRole('combobox'));
    expect(await screen.findByRole('listbox')).toBeTruthy();

    rerender(view(''));
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});
