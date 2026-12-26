import { Link } from 'react-router-dom';
import { useCurrentUser } from '../api/queries';
import { ProfileForm } from '../features/profile';
import { useI18n } from '../i18n/I18nContext';
import {
  Button,
  Card,
  CardBody,
  Container,
  PageHeader,
  Stack,
  Text,
} from '../components/ui';
import styles from './ProfilePage.module.css';

export function ProfilePage() {
  const { s2, t } = useI18n();
  const profile = s2.profile;
  const currentUser = useCurrentUser();

  if (currentUser.isLoading) {
    return (
      <Container size="md">
        <Text tone="muted">{s2.loadingDirectory}</Text>
      </Container>
    );
  }
  if (!currentUser.data) {
    return (
      <Container size="md">
        <Card>
          <CardBody>
            <Stack gap={3}>
              <Text>{profile.signInRequired}</Text>
              <Link to={`/login?redirect=${encodeURIComponent('/profile')}`}>
                <Button variant="primary">{s2.organizer.signInBtn}</Button>
              </Link>
            </Stack>
          </CardBody>
        </Card>
      </Container>
    );
  }

  const user = currentUser.data;
  return (
    <Container size="md">
      <Stack gap={5}>
        <PageHeader
          eyebrow={t.appName}
          title={profile.title}
          subtitle={profile.subtitle}
        />
        <ProfileForm
          key={`${user.id}-${user.firstName}-${user.lastName}-${user.phone ?? ''}-${user.defaultClubName ?? ''}`}
          initial={{
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone ?? '',
            defaultClubName: user.defaultClubName ?? '',
          }}
        />
        <div className={styles.deleteAction}>
          <Link to="/account/deletion">
            <Button variant="danger">{profile.deleteAccount}</Button>
          </Link>
        </div>
      </Stack>
    </Container>
  );
}
