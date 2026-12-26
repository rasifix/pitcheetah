import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useCurrentUser } from '../api/queries';
import {
  PlatformAdminInvitationsTab,
  PlatformAdminUsersTab,
} from '../features/platform-admin';
import { failedRead, QueryFailure, QueryLoading } from '../features/query-feedback';
import { useI18n } from '../i18n/I18nContext';
import {
  Alert,
  Button,
  Container,
  PageHeader,
  Stack,
} from '../components/ui';
import styles from './PlatformAdminPage.module.css';

export function PlatformAdminPage() {
  const { s2 } = useI18n();
  const a = s2.platformAdmin;
  const me = useCurrentUser();
  const [tab, setTab] = useState<'invitations' | 'users'>('invitations');

  if (failedRead(me)) return <QueryFailure query={me} />;
  if (me.isLoading) return <QueryLoading />;
  if (!me.data) {
    return <Navigate to="/login?redirect=%2Fplatform-admin" replace />;
  }
  if (!me.data.platformAdmin) {
    return (
      <Container size="lg">
        <Alert tone="danger">{a.accessRequired}</Alert>
      </Container>
    );
  }

  return (
    <Container size="lg">
      <Stack gap={5}>
        <PageHeader eyebrow="Pitcheetah" title={a.title} subtitle={a.subtitle} />
        <div className={styles.tabs}>
          <Button
            variant={tab === 'invitations' ? 'primary' : 'secondary'}
            onClick={() => setTab('invitations')}
          >
            {a.invitations}
          </Button>
          <Button
            variant={tab === 'users' ? 'primary' : 'secondary'}
            onClick={() => setTab('users')}
          >
            {a.users}
          </Button>
        </div>
        {tab === 'invitations' ? (
          <PlatformAdminInvitationsTab enabled />
        ) : (
          <PlatformAdminUsersTab enabled />
        )}
      </Stack>
    </Container>
  );
}
