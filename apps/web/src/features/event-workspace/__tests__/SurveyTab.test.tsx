import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDefaultSurveyConfig } from '@pitcheetah/shared';
import type { OrganizerEventSurveyView } from '@pitcheetah/shared';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { ToastProvider } from '../../../components/ui';
import { I18nProvider } from '../../../i18n/I18nContext';
import { SurveyTab } from '../survey/SurveyTab';

const mocks = vi.hoisted(() => ({
  surveyData: null as OrganizerEventSurveyView | null,
  saveMutate: vi.fn(),
  sendMutate: vi.fn(),
  closeMutate: vi.fn(),
  purgeMutate: vi.fn(),
}));

vi.mock('../../../api/queries', () => ({
  useOrganizerEventSurvey: () => ({
    data: mocks.surveyData,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
  useUpdateSurveyConfig: () => ({
    mutate: mocks.saveMutate,
    isPending: false,
  }),
  useSendSurveyInvitations: () => ({
    mutate: mocks.sendMutate,
    isPending: false,
  }),
  useCloseSurvey: () => ({
    mutate: mocks.closeMutate,
    isPending: false,
  }),
  usePurgeSurveyResponses: () => ({
    mutate: mocks.purgeMutate,
    isPending: false,
  }),
}));

const sampleEvent: OrganizerEventDetailDto = {
  id: 'ev-1',
  name: 'Hallenturnier FC Beispiel',
  clubName: 'FC Beispiel',
  regionalAssociation: 'FVRZ',
  venue: 'Sporthalle',
  contactEmail: 'ok@beispiel.ch',
  contactEmailVerified: true,
  startDate: '2026-06-13',
  endDate: '2026-06-14',
  tournamentDays: ['2026-06-13', '2026-06-14'],
  dayStartTime: '08:00',
  dayEndTime: '19:00',
  published: true,
  organizers: [{ userId: 'u1', name: 'Anna Meier', email: 'ok@beispiel.ch' }],
  pendingOrganizerInvitations: [],
  sharedDesk: { eventCode: 'BEISPIEL' },
  regulations: { entries: [] },
  tournaments: [
    {
      id: 't1',
      eventId: 'ev-1',
      customName: 'Junioren E',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_1'],
      date: '2026-06-13',
      startTime: '09:00',
      maxTeams: 6,
      confirmedTeamsCount: 6,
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
      schedulePublished: true,
      registrationOpen: false,
      registrationStatus: 'FINISHED',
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

function renderTab() {
  return render(
    <I18nProvider>
      <ToastProvider dismissLabel="Schliessen">
        <SurveyTab event={sampleEvent} active />
      </ToastProvider>
    </I18nProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.surveyData = null;
});

describe('SurveyTab (UI-15)', () => {
  it('displays questionnaire read-only by default, edits with dirty-gated Save/Cancel, previews on mobile, and triggers one-shot send', () => {
    mocks.surveyData = {
      eventId: 'ev-1',
      status: 'DRAFT',
      config: createDefaultSurveyConfig(),
      eligibility: {
        allTournamentsFinished: true,
        activeTournamentsCount: 1,
        finishedTournamentsCount: 1,
        eligibleCoachCount: 5,
        unverifiedCoachCount: 1,
        canSend: true,
      },
      invitedCount: 0,
      submittedCount: 0,
    };

    mocks.saveMutate.mockImplementation((_body, opts) => {
      opts?.onSuccess?.();
    });

    renderTab();

    // Read-only by default: no interactive checkboxes, Edit button visible
    const editorCard = screen.getByTestId('survey-draft-editor');
    expect(within(editorCard).queryByRole('checkbox')).toBeNull();
    expect(
      within(editorCard).getByRole('button', { name: 'Bearbeiten' }),
    ).toBeTruthy();

    // Live mobile preview simulator modal works from read-only view
    fireEvent.click(screen.getByRole('button', { name: /Mobile-Vorschau/i }));
    const previewDialog = screen.getByRole('dialog');
    expect(within(previewDialog).getByTestId('survey-mobile-preview')).toBeTruthy();
    fireEvent.click(within(previewDialog).getByRole('button', { name: /Schliessen/i }));
    expect(screen.queryByRole('dialog')).toBeNull();

    // Enter edit mode -> Save disabled until dirty; Cancel discards changes
    fireEvent.click(within(editorCard).getByRole('button', { name: 'Bearbeiten' }));
    const editCard = screen.getByTestId('survey-draft-editor');
    const saveBtn = within(editCard).getByRole('button', {
      name: 'Speichern',
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);

    const cateringCheckbox = within(editCard).getByLabelText(
      /Festwirtschaft & Verpflegung/i,
    ) as HTMLInputElement;
    fireEvent.click(cateringCheckbox);
    expect(saveBtn.disabled).toBe(false);

    fireEvent.click(within(editCard).getByRole('button', { name: 'Abbrechen' }));
    expect(mocks.saveMutate).not.toHaveBeenCalled();
    expect(
      within(screen.getByTestId('survey-draft-editor')).queryByRole('checkbox'),
    ).toBeNull();

    // Re-enter edit mode, toggle a default question, save -> returns to read-only
    fireEvent.click(
      within(screen.getByTestId('survey-draft-editor')).getByRole('button', {
        name: 'Bearbeiten',
      }),
    );
    const editCard2 = screen.getByTestId('survey-draft-editor');
    fireEvent.click(
      within(editCard2).getByLabelText(/Festwirtschaft & Verpflegung/i),
    );
    fireEvent.click(within(editCard2).getByRole('button', { name: 'Speichern' }));
    expect(mocks.saveMutate).toHaveBeenCalledTimes(1);
    expect(
      mocks.saveMutate.mock.calls[0][0].defaultQuestions.overallSatisfaction,
    ).toBe(true);
    expect(
      mocks.saveMutate.mock.calls[0][0].defaultQuestions.cateringAndHospitality,
    ).toBe(false);
    expect(
      within(screen.getByTestId('survey-draft-editor')).queryByRole('checkbox'),
    ).toBeNull();

    // Trigger one-shot send confirmation
    fireEvent.click(screen.getByRole('button', { name: /Umfrage jetzt versenden \(5\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /Jetzt einmalig versenden/i }));
    expect(mocks.sendMutate).toHaveBeenCalledTimes(1);
  });

  it('renders debrief summary, per-tournament breakdown, follow-up contacts, and close/purge dialogs', () => {
    const config = createDefaultSurveyConfig();
    mocks.surveyData = {
      eventId: 'ev-1',
      status: 'OPEN',
      config,
      eligibility: {
        allTournamentsFinished: true,
        activeTournamentsCount: 1,
        finishedTournamentsCount: 1,
        eligibleCoachCount: 5,
        unverifiedCoachCount: 0,
        canSend: false,
      },
      sentAt: '2026-06-15T10:00:00.000Z',
      closesAt: '2026-06-29T10:00:00.000Z',
      invitedCount: 4,
      submittedCount: 2,
      summary: {
        responseCount: 2,
        responseRate: 0.5,
        overall: {
          responseCount: 2,
          overallSatisfaction: { count: 2, average: 4.5, distribution: [0, 0, 0, 1, 1] },
          returnNextYear: { yes: 2, maybe: 0, no: 0, total: 2 },
          whatWentWell: [{ text: 'Top organisiert!', tournamentIds: ['t1'] }],
          whatCanImprove: [],
          customQuestions: [],
        },
        byTournament: [
          {
            tournamentId: 't1',
            customName: 'Junioren E',
            sfvCategory: 'JUNIOREN_E',
            strengthLevels: ['LEVEL_1'],
            date: '2026-06-13',
            aggregate: {
              responseCount: 2,
              overallSatisfaction: { count: 2, average: 4.5, distribution: [0, 0, 0, 1, 1] },
              whatWentWell: [{ text: 'Top organisiert!', tournamentIds: ['t1'] }],
              whatCanImprove: [],
              customQuestions: [],
            },
          },
        ],
        followUpContacts: [
          { name: 'Coach Eins', email: 'coach1@fc.ch', tournamentIds: ['t1'] },
        ],
        responses: [],
      },
    };

    renderTab();

    expect(screen.getByTestId('survey-debrief-summary')).toBeTruthy();
    expect(screen.getByText('50%')).toBeTruthy();
    expect(screen.getByText('Top organisiert!')).toBeTruthy();
    expect(screen.getByTestId('survey-followup-contacts')).toBeTruthy();
    expect(screen.getByText(/Coach Eins · coach1@fc.ch/)).toBeTruthy();

    // Early close confirm
    fireEvent.click(screen.getByRole('button', { name: /Umfrage vorzeitig schliessen/i }));
    fireEvent.click(screen.getByRole('button', { name: /Jetzt schliessen/i }));
    expect(mocks.closeMutate).toHaveBeenCalledTimes(1);

    // Manual purge confirm
    fireEvent.click(screen.getByRole('button', { name: /Antworten endgültig löschen/i }));
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: /Endgültig löschen/i }),
    );
    expect(mocks.purgeMutate).toHaveBeenCalledTimes(1);
  });

  it('shows purged notice once survey data was manually purged', () => {
    mocks.surveyData = {
      eventId: 'ev-1',
      status: 'CLOSED',
      config: createDefaultSurveyConfig(),
      eligibility: {
        allTournamentsFinished: true,
        activeTournamentsCount: 1,
        finishedTournamentsCount: 1,
        eligibleCoachCount: 5,
        unverifiedCoachCount: 0,
        canSend: false,
      },
      sentAt: '2026-06-15T10:00:00.000Z',
      closedAt: '2026-06-20T10:00:00.000Z',
      purgedAt: '2026-06-21T10:00:00.000Z',
      invitedCount: 4,
      submittedCount: 0,
    };

    renderTab();
    expect(screen.getByTestId('survey-purged-notice')).toBeTruthy();
  });
});
