import { useEffect, useState } from 'react';
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useSearchParams,
} from 'react-router-dom';
import {
  listenForSessionChanges,
} from './api/queries';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { ToastProvider } from './components/ui';
import { PublicShell } from './components/layout/PublicShell';
import { DeskShell } from './components/layout/DeskShell';
import { OrganizerShell } from './components/layout/OrganizerShell';
import { PublicDirectoryPage } from './pages/PublicDirectoryPage';
import { PublicEventPage } from './pages/PublicEventPage';
import { PublicTournamentPage } from './pages/PublicTournamentPage';
import { RegulationsPage } from './pages/RegulationsPage';
import { TvDisplayPage } from './pages/TvDisplayPage';
import { TeamRegistrationPage } from './pages/TeamRegistrationPage';
import { TrainerPortalPage } from './pages/TrainerPortalPage';
import { TrainerReceiptPage } from './pages/TrainerReceiptPage';
import { TrainerWorkspacePage } from './pages/TrainerWorkspacePage';
import { DeskLoginPage } from './pages/DeskLoginPage';
import { DeskEventPage } from './pages/DeskEventPage';
import { ScorekeeperPage } from './pages/ScorekeeperPage';
import { SpeakerPage } from './pages/SpeakerPage';
import { DemoHubPage } from './pages/DemoHubPage';
import { DemoScorekeeperPage } from './pages/DemoScorekeeperPage';
import { DemoSpeakerPage } from './pages/DemoSpeakerPage';
import { DemoTvPage } from './pages/DemoTvPage';
import { DemoVisitorPage } from './pages/DemoVisitorPage';
import { DemoShell } from './features/demo';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { OrganizerDashboardPage } from './pages/OrganizerDashboardPage';
import { EventWizardPage } from './pages/EventWizardPage';
import { AddTournamentWizardPage } from './pages/AddTournamentWizardPage';
import { EventWorkspacePage } from './pages/EventWorkspacePage';
import { TournamentManagePage } from './pages/TournamentManagePage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { InvitationPage } from './pages/InvitationPage';
import { OAuthAuthorizePage } from './pages/OAuthAuthorizePage';
import { PlatformAdminPage } from './pages/PlatformAdminPage';
import { PilotInvitationPage } from './pages/PilotInvitationPage';
import { AccountDeletionPage } from './pages/AccountDeletionPage';
import { ProfilePage } from './pages/ProfilePage';
import { SurveyPage } from './pages/SurveyPage';
import { VolunteerPersonalPage } from './pages/VolunteerPersonalPage';
import { VolunteerSignupPage } from './pages/VolunteerSignupPage';
import { VolunteerVerifyPage } from './pages/VolunteerVerifyPage';

const createSessionClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

import { buildAuthPath, EmailLinkBoundary } from './features/auth';

function OrganizerLoginRedirect() {
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/organizer';
  return <Navigate to={buildAuthPath('/login', redirect)} replace />;
}

export function AppRoutes() {
  const { t } = useI18n();
  return (
    <ToastProvider dismissLabel={t.actions.close}>
      <Routes>
      {/* Dedicated full-screen Venue TV routes (no nav shell) */}
      <Route path="/tournaments/:tournamentId/tv" element={<TvDisplayPage />} />
      <Route path="/demo/tv" element={<DemoTvPage />} />

      {/* Client-Side Live Demo Area (/demo/*) — zero backend writes */}
      <Route
        path="/demo/*"
        element={
          <DemoShell>
            <Routes>
              <Route index element={<DemoHubPage />} />
              <Route path="scorekeeper" element={<DemoScorekeeperPage />} />
              <Route path="speaker" element={<DemoSpeakerPage />} />
              <Route path="visitor" element={<DemoVisitorPage />} />
              <Route path="*" element={<Navigate to="/demo" replace />} />
            </Routes>
          </DemoShell>
        }
      />

      {/* AREA 2: Matchday Desk Area (/desk/*) — isolated operations shell */}
      <Route
        path="/desk/*"
        element={
          <DeskShell>
            <Routes>
              <Route path="login" element={<DeskLoginPage />} />
              <Route index element={<DeskEventPage />} />
              <Route path="scorekeeper" element={<ScorekeeperPage />} />
              <Route path="speaker" element={<SpeakerPage />} />
              <Route
                path=":tournamentId/scorekeeper"
                element={<ScorekeeperPage />}
              />
              <Route path=":tournamentId/speaker" element={<SpeakerPage />} />
              <Route path="*" element={<Navigate to="/desk" replace />} />
            </Routes>
          </DeskShell>
        }
      />

      {/* AREA 3: Organizer Area (/organizer/*) — shared header, workspace shell */}
      <Route
        path="/organizer/*"
        element={
          <OrganizerShell>
            <Routes>
              <Route path="login" element={<OrganizerLoginRedirect />} />
              <Route index element={<OrganizerDashboardPage />} />
              <Route path="events/new" element={<EventWizardPage />} />
              <Route path="events/:eventId" element={<EventWorkspacePage />} />
              <Route
                path="events/:eventId/tournaments/new"
                element={<AddTournamentWizardPage />}
              />
              <Route
                path="events/:eventId/tournaments/:tournamentId"
                element={<TournamentManagePage />}
              />
              <Route path="*" element={<Navigate to="/organizer" replace />} />
            </Routes>
          </OrganizerShell>
        }
      />

      {/* AREA 1: Public, Unified Account & Trainer Area */}
      <Route
        path="*"
        element={
          <PublicShell>
            <Routes>
              <Route path="/" element={<PublicDirectoryPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/oauth/authorize" element={<OAuthAuthorizePage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/invitations" element={<InvitationPage />} />
              <Route path="/pilot-invitations" element={<PilotInvitationPage />} />
              <Route path="/survey" element={<SurveyPage />} />
              <Route path="/shifts" element={<VolunteerSignupPage />} />
              <Route path="/shifts/verify" element={<VolunteerVerifyPage />} />
              <Route path="/my-shifts" element={<VolunteerPersonalPage />} />
              <Route path="/account/deletion" element={<AccountDeletionPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/platform-admin" element={<PlatformAdminPage />} />
              <Route path="/platform-admin/pilot-invitations" element={<PlatformAdminPage />} />
              <Route path="/events/:eventId" element={<PublicEventPage />} />
              <Route
                path="/events/:eventId/regulations"
                element={<RegulationsPage />}
              />
              <Route
                path="/events/:eventId/register"
                element={<TeamRegistrationPage />}
              />
              <Route path="/trainer" element={<TrainerWorkspacePage />} />
              <Route
                path="/trainer/registrations/:registrationId"
                element={<TrainerPortalPage />}
              />
              <Route
                path="/trainer/registrations/:registrationId/receipt"
                element={<TrainerReceiptPage />}
              />
              <Route path="/trainer/:tab" element={<TrainerWorkspacePage />} />
              <Route
                path="/tournaments/:tournamentId"
                element={<PublicTournamentPage />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </PublicShell>
        }
      />
      </Routes>
    </ToastProvider>
  );
}

export function App() {
  const [session, setSession] = useState(() => ({ client: createSessionClient(), generation: 0 }));

  useEffect(() => listenForSessionChanges(session.client, () => {
    // Late mutation callbacks retain only the discarded client. Remounting
    // the routes also discards private form state and observer placeholders.
    const client = createSessionClient();
    setSession({ client, generation: session.generation + 1 });
  }), [session]);

  return (
    <BrowserRouter>
      <EmailLinkBoundary>
        <QueryClientProvider client={session.client} key={session.generation}>
          <I18nProvider>
            <AppRoutes />
          </I18nProvider>
        </QueryClientProvider>
      </EmailLinkBoundary>
    </BrowserRouter>
  );
}
