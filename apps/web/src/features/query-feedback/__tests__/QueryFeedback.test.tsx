import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { HttpApiError } from '../../../api/client';
import { I18nProvider } from '../../../i18n/I18nContext';
import { failedRead, QueryFailure } from '..';

afterEach(cleanup);

it('keeps missing resources distinct from server failures', () => {
  const query = { isFetching: false, refetch: vi.fn(), error: new HttpApiError(404, 'missing', '') };
  expect(failedRead(query, [404])).toBe(false);
  expect(failedRead({ ...query, error: new Error('offline') }, [404])).toBe(true);
});

it('displays a retry and prevents duplicate requests while fetching', () => {
  const refetch = vi.fn().mockResolvedValue(undefined);
  const view = (isFetching: boolean) => (
    <I18nProvider>
      <QueryFailure query={{ error: new Error('offline'), isFetching, refetch }} />
    </I18nProvider>
  );
  const { rerender } = render(view(false));
  const button = screen.getByRole('button');
  fireEvent.click(button);
  rerender(view(true));
  expect(button.getAttribute('aria-busy')).toBe('true');
  fireEvent.click(button);
  expect(refetch).toHaveBeenCalledTimes(1);
});
