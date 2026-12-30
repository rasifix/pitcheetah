import { failedRead, QueryFailure } from '../features/query-feedback';
import { useParams, Navigate } from 'react-router-dom';
import {
  useCurrentUser,
  useTrainerTeams,
  useTrainerRegistration,
} from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import { Container, EmptyState, PageHeader, Text } from '../components/ui';
import { RegistrationPortal } from '../features/trainer';

export function TrainerPortalPage() {
  const { registrationId } = useParams<{ registrationId: string }>();
  const { t } = useI18n();

  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const regQuery = useTrainerRegistration(
    user?.emailVerified ? registrationId : undefined,
  );
  const teamsQuery = useTrainerTeams(
    Boolean(user?.emailVerified),
  );
  const activeEntry = regQuery.data;
  if (userLoading) {
    return (
      <Container size="lg">
        <Text tone="muted">{t.trainerPortal.loadingRegistration}</Text>
      </Container>
    );
  }

  if (failedRead(session)) return <QueryFailure query={session} />;
  if (!user) {
    const target = encodeURIComponent(
      `/trainer/registrations/${registrationId ?? ''}`,
    );
    return <Navigate to={`/login?redirect=${target}`} replace />;
  }

  if (regQuery.isLoading) {
    return (
      <Container size="lg">
        <Text tone="muted">{t.trainerPortal.loadingRegistration}</Text>
      </Container>
    );
  }

  if (failedRead(teamsQuery)) return <QueryFailure query={teamsQuery} />;
  if (failedRead(regQuery, [404])) return <QueryFailure query={regQuery} />;

  if (!user.emailVerified || !activeEntry) {
    return (
      <>
        <PageHeader
          variant="banner"
          containerSize="lg"
          breadcrumbs={[
            {
              to: '/trainer/registrations',
              label: t.trainerWorkspace.tabRegistrations,
            },
          ]}
          title={t.trainerPortal.title}
        />
        <Container size="lg">
          <EmptyState title={t.trainerPortal.missingRegistration} />
        </Container>
      </>
    );
  }
  return (
    <RegistrationPortal
      key={JSON.stringify([user.id, activeEntry.registration.id])}
      activeEntry={activeEntry}
      savedTrainerTeams={teamsQuery.data ?? []}
    />
  );
}
