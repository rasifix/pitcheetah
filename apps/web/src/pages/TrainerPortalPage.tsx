import { failedRead, QueryFailure } from '../features/query-feedback';
import { useParams, Navigate } from 'react-router-dom';
import {
  useCurrentUser,
  useTrainerTeams,
  useTrainerRegistration,
} from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import { Container, EmptyState, PageHeader, Text } from '../components/ui';
import { RegistrationPortal } from '../features/trainer/RegistrationPortal';

export function TrainerPortalPage() {
  const { registrationId } = useParams<{ registrationId: string }>();
  const { s2, ta } = useI18n();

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
      <Container size="md">
        <Text tone="muted">{s2.trainerPortal.loadingRegistration}</Text>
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
      <Container size="md">
        <Text tone="muted">{s2.trainerPortal.loadingRegistration}</Text>
      </Container>
    );
  }

  if (failedRead(teamsQuery)) return <QueryFailure query={teamsQuery} />;
  if (failedRead(regQuery, [404])) return <QueryFailure query={regQuery} />;

  if (!user.emailVerified || !activeEntry) {
    return (
      <Container size="md">
        <PageHeader
          backTo="/trainer/registrations"
          backLabel={ta.tabRegistrations}
          title={s2.trainerPortal.title}
        />
        <EmptyState title={s2.trainerPortal.missingRegistration} />
      </Container>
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
