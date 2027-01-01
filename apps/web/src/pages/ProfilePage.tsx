import { Link } from 'react-router-dom';
import { useCurrentUser } from '../api/queries';
import { OAuthGrantsCard, ProfileForm } from '../features/profile';
import { useI18n } from '../i18n/I18nContext';
import {
  Button,
  Card,
  CardBody,
  Container,
  Inline,
  PageHeader,
  Stack,
  Text,
} from '../components/ui';
import styles from './ProfilePage.module.css';

export function ProfilePage() {
  const { t } = useI18n();
  const currentUser = useCurrentUser();

  if (currentUser.isLoading) {
    return (
      <Container size="md">
        <Text tone="muted">{t.directory.loading}</Text>
      </Container>
    );
  }
  if (!currentUser.data) {
    return (
      <Container size="md">
        <Card>
          <CardBody>
            <Stack gap={3}>
              <Text>{t.profile.signInRequired}</Text>
              <Link to={`/login?redirect=${encodeURIComponent('/profile')}`}>
                <Button variant="primary">{t.actions.signIn}</Button>
              </Link>
            </Stack>
          </CardBody>
        </Card>
      </Container>
    );
  }

  const user = currentUser.data;
  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="md"
        eyebrow={t.appName}
        title={t.profile.title}
        subtitle={t.profile.subtitle}
      />
      <Container size="md">
        <Stack gap={5}>
          <ProfileForm
            key={`${user.id}-${user.firstName}-${user.lastName}-${user.phone ?? ''}-${user.defaultClubName ?? ''}-${user.defaultClubSfvClubNumber ?? ''}`}
            initial={{
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              phone: user.phone ?? '',
              defaultClubName: user.defaultClubName ?? '',
              defaultClubSfvClubNumber: user.defaultClubSfvClubNumber ?? '',
            }}
          />
          <Card>
            <CardBody>
              <Inline justify="between" align="center" wrap gap={3}>
                <Stack gap={1}>
                  <Text as="h2" size="base" weight="bold">
                    {t.shifts.personal.profileLinkTitle}
                  </Text>
                  <Text size="sm" tone="muted">
                    {t.shifts.personal.profileLinkDesc}
                  </Text>
                </Stack>
                <Link to="/my-shifts">
                  <Button variant="secondary" size="sm">
                    {t.shifts.personal.profileLinkBtn}
                  </Button>
                </Link>
              </Inline>
            </CardBody>
          </Card>
          <OAuthGrantsCard />
          <div className={styles.deleteAction}>
            <Link to="/account/deletion">
              <Button variant="danger">{t.actions.deleteAccount}</Button>
            </Link>
          </div>
        </Stack>
      </Container>
    </>
  );
}
