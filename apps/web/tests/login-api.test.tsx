// @vitest-environment node
import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { buildApp } from '../../api/src/app';
import { loadConfig } from '../../api/src/config';
import { InMemoryDatabase } from '../../api/src/db/memory';
import { MemoryEmailService } from '../../api/src/services/email';
import { AppRoutes } from '../src/App';
import { I18nProvider } from '../src/i18n/I18nContext';

// Keep Fastify and its dependencies in the Node realm while rendering React into a DOM.
await vi.hoisted(async () => {
  const { JSDOM } = await import('jsdom');
  const { window } = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' });
  for (const key of ['window', 'document', 'HTMLElement', 'HTMLInputElement', 'Event', 'Node', 'MutationObserver', 'localStorage'] as const) {
    Object.defineProperty(globalThis, key, { configurable: true, value: window[key] });
  }
});

it('retries a rejected login through React and the Fastify session endpoints', async () => {
  const app = await buildApp({
    config: loadConfig({ NODE_ENV: 'test', DB_DRIVER: 'memory' }),
    db: new InMemoryDatabase(),
    emailService: new MemoryEmailService(false),
    logger: false,
  });
  const email = 'test@example.org';
  const password = 'Winter training on Saturday 2027!';
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  let respond!: () => void;
  const latency = new Promise<void>(resolve => { respond = resolve; });
  let attempts = 0;
  let sessionCookie = '';
  try {
    const created = await app.inject({
      method: 'POST', url: '/api/users', headers: { 'x-requested-with': 'pitcheetah' },
      payload: { firstName: 'Test', lastName: 'Coach', email, password },
    });
    expect(created.statusCode).toBe(201);
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, options) => {
      const url = String(input);
      if (url === '/api/sessions' && options?.method === 'POST') {
        attempts++;
        await latency;
      }
      const reply = await app.inject({
        method: options?.method as 'POST' | 'GET', url,
        headers: { ...Object.fromEntries(new Headers(options?.headers)), cookie: sessionCookie },
        payload: options?.body as string | undefined,
      });
      const cookie = reply.cookies.find(value => value.name === '__session');
      if (cookie) sessionCookie = cookie.name + '=' + cookie.value;
      return new Response(reply.statusCode === 204 ? null : reply.body, { status: reply.statusCode });
    });
    const rendered = render(
      <QueryClientProvider client={client}><I18nProvider>
        <MemoryRouter initialEntries={['/login?redirect=%2Ftrainer']}><AppRoutes /></MemoryRouter>
      </I18nProvider></QueryClientProvider>,
    );
    const view = within(rendered.container);
    fireEvent.change(await view.findByLabelText(/E-Mail/i), { target: { value: email } });
    const field = view.getByLabelText<HTMLInputElement>(/Passwort/i);
    fireEvent.change(field, { target: { value: 'Wrong password' } });
    const submit = within(view.getByRole('main')).getByRole<HTMLButtonElement>('button', { name: 'Anmelden' });
    fireEvent.click(submit);
    await waitFor(() => expect(submit.getAttribute('aria-busy')).toBe('true'));
    fireEvent.click(submit);
    expect(attempts).toBe(1);
    respond();
    await waitFor(() => expect(submit.disabled).toBe(false));
    expect(within(view.getByRole('main')).getByRole('status').textContent).toBeTruthy();
    expect(field.value).toBe('Wrong password');
    fireEvent.change(field, { target: { value: password } });
    fireEvent.click(submit);
    expect(await view.findByRole('heading', { name: 'Test Coach' })).toBeTruthy();
    expect(attempts).toBe(2);
    expect(sessionCookie).not.toBe('');
  } finally {
    respond();
    cleanup();
    client.clear();
    vi.restoreAllMocks();
    await app.close();
  }
});
