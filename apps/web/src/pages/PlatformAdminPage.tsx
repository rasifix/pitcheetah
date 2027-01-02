import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useCurrentUser } from '../api/queries';
import {
  PlatformAdminInvitationsTab,
  PlatformAdminUsersTab,
} from '../features/platform-admin';
import { failedRead, QueryFailure, QueryLoading } from '../features/query-feedback';
import { useI18n } from '../i18n/I18nContext';
import {
  Alert,
  Container,
  PageHeader,
  Stack,
  Tabs,
} from '../components/ui';

export function PlatformAdminPage() {
  const { t } = useI18n();
  const me = useCurrentUser();
  const location = useLocation();
  const navigate = useNavigate();
  const invitationRoute = '/platform-admin/pilot-invitations';
  const activeTab = location.pathname === invitationRoute ? 'invitations' : 'users';
  const returnTo = activeTab === 'invitations' ? invitationRoute : '/platform-admin';

  if (failedRead(me)) return <QueryFailure query={me} />;
  if (me.isLoading) return <QueryLoading />;
  if (!me.data) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(returnTo)}`} replace />;
  }
  if (!me.data.platformAdmin) {
    return (
      <Container size="lg">
        <Alert tone="danger">{t.platformAdmin.accessRequired}</Alert>
      </Container>
    );
  }

  return (
    <>
      <PageHeader
        variant="banner"
        eyebrow="Pitcheetah"
        title={t.roles.platformAdmin}
        subtitle={t.platformAdmin.subtitle}
      />
      <Container size="lg">
        <Stack gap={5}>
          <Tabs
            items={[
              { id: 'users', label: t.platformAdmin.users },
              { id: 'invitations', label: t.platformAdmin.invitations },
            ]}
            activeId={activeTab}
            onChange={(tab) => navigate(tab === 'invitations' ? invitationRoute : '/platform-admin')}
          />
          {activeTab === 'invitations' ? (
            <PlatformAdminInvitationsTab enabled />
          ) : (
            <PlatformAdminUsersTab enabled />
          )}
        </Stack>
      </Container>
    </>
  );
}
