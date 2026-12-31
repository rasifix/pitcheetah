import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { I18nProvider } from '../../../i18n/I18nContext';
import { OrganizerEventRail } from '../OrganizerEventRail';

const sampleEvent: OrganizerEventDetailDto = {
  id: 'ev-1',
  name: 'Hallenturnier FC Buchsi 2027',
  clubName: 'FC Buchsi',
  regionalAssociation: 'FVBJ',
  venue: 'Sporthalle Buchsi',
  contactEmail: 'ok@fcbuchsi.ch',
  contactEmailVerified: true,
  startDate: '2027-01-16',
  endDate: '2027-01-17',
  tournamentDays: ['2027-01-16', '2027-01-17'],
  dayStartTime: '08:00',
  dayEndTime: '19:00',
  published: true,
  organizers: [{ userId: 'u1', name: 'Marc Keller', email: 'ok@fcbuchsi.ch' }],
  pendingOrganizerInvitations: [],
  sharedDesk: { eventCode: 'BUCHSI' },
  regulations: { entries: [] },
  tournaments: [
    {
      id: 'tour-1',
      eventId: 'ev-1',
      customName: 'Junioren E',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_1'],
      date: '2027-01-16',
      startTime: '09:00',
      maxTeams: 8,
      confirmedTeamsCount: 8,
      pendingRegistrationsCount: 2,
      groupCount: 2,
      fieldCount: 2,
      playersOnPitch: '5v5',
      maxSquadSize: 10,
      withReferee: true,
      playingMode: 'GROUP_ONLY',
      includeLowerPlacementGames: false,
      playTimeMinutes: 10,
      pauseMinutes: 2,
      tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
      showScoresPublicly: true,
      playerListRequired: false,
      schedulePublished: true,
      registrationOpen: false,
      registrationStatus: 'OPEN',
      rules: {
        templateId: 'indoor-hall',
        forfeitScore: { winner: 3, loser: 0 },
        overrides: [],
        customRules: [],
      },
      teams: [],
      groups: [],
      matches: [],
    },
    {
      id: 'tour-2',
      eventId: 'ev-1',
      customName: 'Junioren D7',
      sfvCategory: 'JUNIOREN_D7',
      strengthLevels: ['LEVEL_2'],
      date: '',
      startTime: '',
      maxTeams: 6,
      confirmedTeamsCount: 4,
      pendingRegistrationsCount: 1,
      groupCount: 1,
      fieldCount: 1,
      playersOnPitch: '5v5',
      maxSquadSize: 10,
      withReferee: true,
      playingMode: 'GROUP_ONLY',
      includeLowerPlacementGames: false,
      playTimeMinutes: 10,
      pauseMinutes: 2,
      tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
      showScoresPublicly: true,
      playerListRequired: false,
      schedulePublished: false,
      registrationOpen: true,
      registrationStatus: 'OPEN',
      rules: {
        templateId: 'indoor-hall',
        forfeitScore: { winner: 3, loser: 0 },
        overrides: [],
        customRules: [],
      },
      teams: [],
      groups: [],
      matches: [],
    },
  ],
};

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('OrganizerEventRail', () => {
  it('renders Event sections as interactive buttons and direct Tournament links on Event workspace routes', () => {
    const onSelectSection = vi.fn();
    render(
      <MemoryRouter>
        <I18nProvider>
          <OrganizerEventRail
            event={sampleEvent}
            activeSection="survey"
            onSelectSection={onSelectSection}
          >
            <div>Event Content</div>
          </OrganizerEventRail>
        </I18nProvider>
      </MemoryRouter>,
    );

    const rail = screen.getByTestId('organizer-event-rail');
    const backLink = within(rail).getByRole('link', { name: /Meine Anlässe/ });
    expect(backLink.getAttribute('href')).toBe('/organizer');
    const surveyBtn = within(rail).getByRole('button', { name: 'Umfrage' });
    expect(surveyBtn.getAttribute('aria-current')).toBe('page');

    // Shows pending registrations total (3) and unscheduled count (1)
    expect(within(rail).getByRole('button', { name: /Anmeldungen.*3/ })).toBeTruthy();
    expect(within(rail).getByRole('button', { name: /Tagesplaner.*1/ })).toBeTruthy();

    fireEvent.click(within(rail).getByRole('button', { name: /Reglement/ }));
    expect(onSelectSection).toHaveBeenCalledWith('regulations');

    // Direct 1-click tournament links with capacity counters
    const t1Link = within(rail).getByRole('link', { name: /Junioren E.*8\/8/ });
    expect(t1Link.getAttribute('href')).toBe('/organizer/events/ev-1/tournaments/tour-1');
    const t2Link = within(rail).getByRole('link', { name: /Junioren D7.*4\/6/ });
    expect(t2Link.getAttribute('href')).toBe('/organizer/events/ev-1/tournaments/tour-2');
  });

  it('keeps Event section links navigable and marks the active Tournament on Tournament routes', () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <OrganizerEventRail event={sampleEvent} activeTournamentId="tour-1">
            <div>Tournament Content</div>
          </OrganizerEventRail>
        </I18nProvider>
      </MemoryRouter>,
    );

    const rail = screen.getByTestId('organizer-event-rail');
    const t1Link = within(rail).getByRole('link', { name: /Junioren E.*8\/8/ });
    expect(t1Link.getAttribute('aria-current')).toBe('page');

    const surveyLink = within(rail).getByRole('link', { name: 'Umfrage' });
    expect(surveyLink.getAttribute('href')).toBe('/organizer/events/ev-1?tab=survey');
    expect(surveyLink.getAttribute('aria-current')).toBeNull();

    const settingsLink = within(rail).getByRole('link', { name: 'Einstellungen' });
    expect(settingsLink.getAttribute('href')).toBe('/organizer/events/ev-1?tab=settings');
    const accessLink = within(rail).getByRole('link', { name: 'Zugänge' });
    expect(accessLink.getAttribute('href')).toBe('/organizer/events/ev-1?tab=access');
  });

  it('collapses to icon-only mode and expands back while keeping icons and accessible labels', () => {
    const onSelectSection = vi.fn();
    render(
      <MemoryRouter>
        <I18nProvider>
          <OrganizerEventRail
            event={sampleEvent}
            activeSection="overview"
            onSelectSection={onSelectSection}
          >
            <div>Event Content</div>
          </OrganizerEventRail>
        </I18nProvider>
      </MemoryRouter>,
    );

    const rail = screen.getByTestId('organizer-event-rail');
    expect(rail.getAttribute('data-collapsed')).toBe('false');
    expect(within(rail).getByText('Übersicht')).toBeTruthy();
    expect(within(rail).getByText('8/8')).toBeTruthy();

    // Every nav button/link has an SVG icon
    const buttons = within(rail).getAllByRole('button');
    for (const btn of buttons) {
      expect(btn.querySelector('svg')).not.toBeNull();
    }

    // Collapse rail -> text labels & counts hidden, icons + aria-labels preserved
    fireEvent.click(
      within(rail).getByRole('button', { name: 'Seitenleiste einklappen' }),
    );
    expect(rail.getAttribute('data-collapsed')).toBe('true');
    expect(within(rail).queryByText('Übersicht')).toBeNull();
    expect(within(rail).queryByText('8/8')).toBeNull();

    const shiftsIconBtn = within(rail).getByRole('button', {
      name: 'Helferplan',
    });
    expect(shiftsIconBtn.querySelector('svg')).not.toBeNull();
    fireEvent.click(shiftsIconBtn);
    expect(onSelectSection).toHaveBeenCalledWith('shifts');

    // Expand rail -> labels restored
    fireEvent.click(
      within(rail).getByRole('button', { name: 'Seitenleiste ausklappen' }),
    );
    expect(rail.getAttribute('data-collapsed')).toBe('false');
    expect(within(rail).getByText('Übersicht')).toBeTruthy();
  });
});
