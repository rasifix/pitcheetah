import { failedRead, QueryFailure, QueryLoading } from '../features/query-feedback';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import {
  useCurrentUser,
  useTrainerRegistrations,
  useTrainerTeams,
} from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import {
  Alert,
  Button,
  Container,
  PageHeader,
  Stack,
  Tabs,
  Text,
} from '../components/ui';
import { buildAuthPath } from '../features/auth';
import { SavedTeams } from '../features/trainer/SavedTeams';
import { TrainerRegistrations } from '../features/trainer/TrainerRegistrations';

export function TrainerWorkspacePage() {
  const { t } = useI18n();
  const { tab: routeTab } = useParams<{ tab?: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const verified = Boolean(user?.emailVerified);
  const teamsQuery = useTrainerTeams(verified);
  const registrationsQuery = useTrainerRegistrations(verified);
  const trainerTeams = teamsQuery.data ?? [];
  const registrations = registrationsQuery.data ?? [];
  const rawTab = (routeTab ?? searchParams.get('tab') ?? 'teams').toLowerCase();
  const tab: 'teams' | 'registrations' =
    rawTab === 'registrations' || rawTab === 'anmeldungen'
      ? 'registrations'
      : 'teams';
  const activeQuery = tab === 'teams' ? teamsQuery : registrationsQuery;
  const handleTabChange = (next: 'teams' | 'registrations') => {
    navigate(`/trainer/${next}`);
  };
  if (userLoading) {
    return (
      <Container size="md">
        <Text tone="muted">{t.trainerPortal.loadingWorkspace}</Text>
      </Container>
    );
  }
  if (failedRead(session)) return <QueryFailure query={session} />;
  if (!user) {
    return (
      <Navigate
        to={buildAuthPath('/login', `${location.pathname}${location.search}`)}
        replace
      />
    );
  }
  return (
    <>
      <PageHeader
        variant="banner"
        eyebrow={t.trainerWorkspace.eyebrow}
        title={user.name}
        subtitle={[user.defaultClubName, user.email, user.phone]
          .filter(Boolean)
          .join(' · ')}
        actions={
          <Link to="/">
            <Button variant="primary" size="sm">
              {t.trainerWorkspace.browseMatchingBtn}
            </Button>
          </Link>
        }
      />
      <Container size="lg">
        <Stack gap={5}>
          {!verified ? (
            <Alert tone="warning" title={t.trainerPortal.verificationRequired}>
              {t.trainerPortal.verifyAccount.replace('{email}', user.email)}
            </Alert>
          ) : (
            <>
              <Tabs
                activeId={tab}
                onChange={(id) =>
                  handleTabChange(id as 'teams' | 'registrations')
                }
                items={[
                  {
                    id: 'teams',
                    label: `${t.trainerWorkspace.tabTeams} (${trainerTeams.length})`,
                  },
                  {
                    id: 'registrations',
                    label: `${t.trainerWorkspace.tabRegistrations} (${registrations.filter((entry) => entry.registration.status !== 'CANCELLED').length})`,
                  },
                ]}
              />

              {failedRead(activeQuery) ? (
                <QueryFailure query={activeQuery} />
              ) : activeQuery.isLoading ? (
                <QueryLoading />
              ) : tab === 'teams' ? (
                <SavedTeams key={user.id} active user={user} trainerTeams={trainerTeams} />
              ) : (
                <TrainerRegistrations registrations={registrations} />
              )}
            </>
          )}
        </Stack>
      </Container>
    </>
  );
}
