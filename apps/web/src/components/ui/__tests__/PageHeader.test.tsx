import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { PageHeader } from '../PageHeader';

afterEach(() => {
  cleanup();
});

describe('PageHeader', () => {
  it('renders a semantic breadcrumb trail with clickable ancestors and current segment', () => {
    render(
      <MemoryRouter>
        <PageHeader
          variant="banner"
          breadcrumbs={[
            { to: '/', label: 'Alle Turniere' },
            { to: '/events/ev-1', label: 'Buchsicup 2026' },
            { label: 'Turnierreglement' },
          ]}
          title="Ablauf und Turnierreglement"
        />
      </MemoryRouter>,
    );

    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      'Alle Turniere',
      'Buchsicup 2026',
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/',
      '/events/ev-1',
    ]);
    expect(nav.querySelector('svg')).toBeNull();

    const current = nav.querySelector('[aria-current="page"]');
    expect(current?.textContent).toBe('Turnierreglement');
  });

  it('renders a plain eyebrow without breadcrumb navigation on root pages', () => {
    render(
      <MemoryRouter>
        <PageHeader
          variant="banner"
          eyebrow="Öffentliches Turnierverzeichnis"
          title="Fussballturniere"
        />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).toBeNull();
    expect(screen.getByText('Öffentliches Turnierverzeichnis')).toBeTruthy();
  });

  it('deduplicates trailing eyebrow when identical to the last breadcrumb label', () => {
    render(
      <MemoryRouter>
        <PageHeader
          breadcrumbs={[{ to: '/organizer', label: 'Meine Anlässe' }]}
          eyebrow="Meine Anlässe"
          title="Anlass"
        />
      </MemoryRouter>,
    );

    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(nav).getAllByRole('listitem')).toHaveLength(1);
    expect(within(nav).getByRole('link', { name: 'Meine Anlässe' })).toBeTruthy();
  });
});
