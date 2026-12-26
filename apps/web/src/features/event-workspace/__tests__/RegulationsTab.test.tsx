import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpApiError } from '../../../api/client';
import { I18nProvider } from '../../../i18n/I18nContext';
import { RegulationsTab } from '../RegulationsTab';

const updateEventState = vi.hoisted(() => ({
  isPending: false,
  isError: false,
  error: null as Error | null,
  mutate: vi.fn(),
}));

vi.mock('../../../api/queries', () => ({
  useUpdateEvent: () => updateEventState,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  updateEventState.isError = false;
  updateEventState.error = null;
});

describe('RegulationsTab', () => {
  it('displays save errors when updating event regulations fails', () => {
    updateEventState.isError = true;
    updateEventState.error = new HttpApiError(
      400,
      'VALIDATION_ERROR',
      'Reglement enthält unzulässige Zeichen.',
    );

    render(
      <MemoryRouter>
        <I18nProvider>
          <RegulationsTab
            active
            event={{
              id: 'ev-1',
              name: 'Cup',
              clubName: 'FC Test',
              regionalAssociation: 'FVBJ',
              venue: 'Halle',
              contactEmail: 'ok@fctest.ch',
              contactEmailVerified: true,
              startDate: '2027-06-12',
              endDate: '2027-06-12',
              tournamentDays: ['2027-06-12'],
              dayStartTime: '08:00',
              dayEndTime: '19:00',
              published: false,
              organizers: [],
              pendingOrganizerInvitations: [],
              sharedDesk: { eventCode: 'CUP27' },
              regulations: {
                shinGuardsMandatory: true,
                oneTeamPerPlayerInCategory: true,
                maxCoachesOnBench: 2,
                noSmokingInVenue: true,
                noFoodInPlayingArea: true,
                cancellationPolicyText: '',
                liabilityDisclaimerText: '',
                awardsPolicyText: '',
              },
              tournaments: [],
            }}
          />
        </I18nProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Reglement enthält unzulässige Zeichen.')).toBeTruthy();
  });
});
