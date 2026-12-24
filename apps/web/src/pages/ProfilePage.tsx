import { Link } from 'react-router-dom';
import { useCurrentUser } from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import { Button, Card, CardBody, Container, PageHeader, Stack, Text } from '../components/ui';
import styles from './ProfilePage.module.css';

export function ProfilePage() {
  const { s2, t } = useI18n();
  const profile = s2.profile;
  const currentUser = useCurrentUser();

  if (currentUser.isLoading) return <Container size="md"><Text tone="muted">{s2.loadingDirectory}</Text></Container>;
  if (!currentUser.data) {
    return <Container size="md"><Card><CardBody><Stack gap={3}>
      <Text>{profile.signInRequired}</Text>
      <Link to={`/login?redirect=${encodeURIComponent('/profile')}`}><Button variant="primary">{s2.organizer.signInBtn}</Button></Link>
    </Stack></CardBody></Card></Container>;
  }

  const fields = [
    { label: profile.name, value: currentUser.data.name },
    { label: profile.email, value: currentUser.data.email },
    { label: profile.phone, value: currentUser.data.phone || profile.notProvided },
    { label: profile.defaultClub, value: currentUser.data.defaultClubName || profile.notProvided },
  ];

  return <Container size="md"><Stack gap={5}>
    <PageHeader eyebrow={t.appName} title={profile.title} subtitle={profile.subtitle} />
    <Card><CardBody><dl className={styles.details}>
      {fields.map((field) => <div className={styles.row} key={field.label}>
        <dt><Text size="sm" tone="muted">{field.label}</Text></dt>
        <dd><Text weight="semibold">{field.value}</Text></dd>
      </div>)}
    </dl></CardBody></Card>
    <div className={styles.deleteAction}>
      <Link to="/account/deletion"><Button variant="danger">{profile.deleteAccount}</Button></Link>
    </div>
  </Stack></Container>;
}
