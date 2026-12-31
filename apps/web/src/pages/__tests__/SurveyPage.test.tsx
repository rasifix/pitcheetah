import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDefaultSurveyConfig } from '@pitcheetah/shared';
import type { SurveyInvitationPreview } from '@pitcheetah/shared';
import { EmailLinkBoundary } from '../../features/auth';
import { I18nProvider } from '../../i18n/I18nContext';
import { SurveyPage } from '../SurveyPage';

const mocks = vi.hoisted(() => ({
  previewData: null as SurveyInvitationPreview | null,
  previewError: false,
  previewTokenSeen: '',
  submitMutate: vi.fn(),
}));

vi.mock('../../api/queries', () => ({
  useSurveyInvitationPreview: (token: string) => {
    mocks.previewTokenSeen = token;
    return {
      data: mocks.previewError ? undefined : mocks.previewData,
      isLoading: false,
      isError: mocks.previewError,
      error: mocks.previewError ? new Error('not found') : null,
    };
  },
  useSubmitSurveyResponse: () => ({
    mutate: mocks.submitMutate,
    isPending: false,
    error: null,
  }),
}));

function LocationSpy() {
  const loc = useLocation();
  return <div data-testid="loc-spy">{`${loc.pathname}${loc.search}${loc.hash}`}</div>;
}

function renderAt(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <EmailLinkBoundary>
        <I18nProvider>
          <LocationSpy />
          <Routes>
            <Route path="/survey" element={<SurveyPage />} />
          </Routes>
        </I18nProvider>
      </EmailLinkBoundary>
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.previewData = null;
  mocks.previewError = false;
  mocks.previewTokenSeen = '';
});

describe('SurveyPage (UI-07c)', () => {
  it('consumes fragment token in memory, strips URL, validates overall satisfaction, and submits anonymously', () => {
    const token = 'secret_survey_token_1234567890';
    mocks.previewData = {
      state: 'OPEN',
      event: {
        name: 'Hallenturnier FC Beispiel',
        clubName: 'FC Beispiel',
        venue: 'Sporthalle',
        startDate: '2026-06-13',
        endDate: '2026-06-14',
      },
      closesAt: '2026-06-29T10:00:00.000Z',
      eligibleTournaments: [
        {
          id: 't1',
          customName: 'E',
          sfvCategory: 'JUNIOREN_E',
          strengthLevels: ['LEVEL_1'],
          date: '2026-06-13',
        },
        {
          id: 't2',
          customName: 'D7',
          sfvCategory: 'JUNIOREN_D7',
          strengthLevels: ['LEVEL_2'],
          date: '2026-06-14',
        },
      ],
      config: {
        ...createDefaultSurveyConfig(),
        customQuestions: [
          { id: 'cq-1', type: 'TEXT', prompt: 'Anreise-Hinweis?' },
        ],
      },
    };
    mocks.submitMutate.mockImplementation((_body, opts) => {
      opts?.onSuccess?.({ submitted: true });
    });

    renderAt(`/survey#token=${token}`);

    // Token consumed in memory & stripped from URL
    expect(screen.getByTestId('loc-spy').textContent).toBe('/survey');
    expect(mocks.previewTokenSeen).toBe(token);
    expect(screen.getByText('Hallenturnier FC Beispiel')).toBeTruthy();

    // Submitting without overallSatisfaction shows validation error
    fireEvent.click(screen.getByRole('button', { name: /Anonymes Feedback absenden/i }));
    expect(screen.getByText(/Bitte wähle eine Gesamtzufriedenheit/i)).toBeTruthy();
    expect(mocks.submitMutate).not.toHaveBeenCalled();

    // Select 5 stars on Gesamtzufriedenheit (first radiogroup) & submit
    const groups = screen.getAllByRole('radiogroup');
    const overallStars = groups[0].querySelectorAll('[role="radio"]');
    fireEvent.click(overallStars[4]); // 5 stars

    fireEvent.click(screen.getByRole('button', { name: /Anonymes Feedback absenden/i }));
    expect(mocks.submitMutate).toHaveBeenCalledTimes(1);
    expect(mocks.submitMutate.mock.calls[0][0]).toMatchObject({
      token,
      tournamentIds: ['t1', 't2'],
      overallSatisfaction: 5,
    });
    expect(screen.getByTestId('survey-thank-you')).toBeTruthy();
  });

  it('shows already-submitted state when token was already redeemed', () => {
    mocks.previewData = {
      state: 'ALREADY_SUBMITTED',
      event: {
        name: 'Hallenturnier FC Beispiel',
        clubName: 'FC Beispiel',
        venue: 'Sporthalle',
        startDate: '2026-06-13',
        endDate: '2026-06-14',
      },
    };

    renderAt('/survey#token=already_used_token_1234567890');
    expect(screen.getByTestId('survey-already-submitted')).toBeTruthy();
    expect(screen.getByText(/Feedback bereits übermittelt/i)).toBeTruthy();
  });

  it('shows closed state when 14-day window ended or manually closed', () => {
    mocks.previewData = {
      state: 'CLOSED',
      event: {
        name: 'Hallenturnier FC Beispiel',
        clubName: 'FC Beispiel',
        venue: 'Sporthalle',
        startDate: '2026-06-13',
        endDate: '2026-06-14',
      },
    };

    renderAt('/survey#token=closed_survey_token_1234567890');
    expect(screen.getByTestId('survey-closed')).toBeTruthy();
    expect(screen.getByText(/Diese Umfrage ist bereits geschlossen/i)).toBeTruthy();
  });

  it('shows invalid link notice when token is missing', () => {
    renderAt('/survey');
    expect(screen.getByText(/Kein gültiger Umfrage-Link/i)).toBeTruthy();
  });
});
