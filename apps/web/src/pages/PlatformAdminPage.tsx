import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  FIELD_MAX_LENGTH,
  isValidEmail,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../api/client';
import {
  useAppointPlatformAdmin,
  useCreatePilotInvitation,
  useCurrentUser,
  usePlatformAdminInvitations,
  usePlatformAdminUsers,
  useRevokePilotInvitation,
} from '../api/queries';
import { failedRead, QueryFailure, QueryLoading } from '../features/query-feedback';
import { useI18n } from '../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Container,
  Input,
  PageHeader,
  Stack,
  Text,
} from '../components/ui';
import styles from './PlatformAdminPage.module.css';

export function PlatformAdminPage() {
  const { t, s2 } = useI18n();
  const a = s2.platformAdmin;
  const me = useCurrentUser();
  const [tab, setTab] = useState<'invitations' | 'users'>('invitations');
  const [email, setEmail] = useState('');
  const [expiry, setExpiry] = useState('14');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const invites = usePlatformAdminInvitations(Boolean(me.data?.platformAdmin));
  const users = usePlatformAdminUsers(search, Boolean(me.data?.platformAdmin));
  const create = useCreatePilotInvitation();
  const revoke = useRevokePilotInvitation();
  const appoint = useAppointPlatformAdmin();

  if (failedRead(me)) return <QueryFailure query={me} />;
  if (me.isLoading) return <QueryLoading />;
  if (!me.data) return <Navigate to="/login?redirect=%2Fplatform-admin" replace />;
  if (!me.data.platformAdmin) return <Container size="lg"><Alert tone="danger">{a.accessRequired}</Alert></Container>;

  const expiryNum = Number(expiry);
  const canSendInvite =
    isValidEmail(email) && Number.isInteger(expiryNum) && expiryNum >= 1 && expiryNum <= 30;
  const formatError = (err: unknown) =>
    err instanceof HttpApiError ? err.message : t.common.actionFailed;

  return <Container size="lg"><Stack gap={5}>
    <PageHeader eyebrow="Pitcheetah" title={a.title} subtitle={a.subtitle} />
    <div className={styles.tabs}>
      <Button variant={tab === 'invitations' ? 'primary' : 'secondary'} onClick={() => setTab('invitations')}>{a.invitations}</Button>
      <Button variant={tab === 'users' ? 'primary' : 'secondary'} onClick={() => setTab('users')}>{a.users}</Button>
    </div>
    {actionError && <Alert tone="danger">{actionError}</Alert>}
    {message && <Alert tone="success">{message}</Alert>}
    {tab === 'invitations' ? <>
      <Card><CardBody><form className={styles.form} onSubmit={(event) => {
        event.preventDefault();
        if (!canSendInvite) return;
        setActionError('');
        setMessage('');
        create.mutate({ email: email.trim(), expiresInDays: expiryNum }, {
          onSuccess: () => { setEmail(''); setMessage(a.sent); },
          onError: (err) => setActionError(formatError(err)),
        });
      }}>
        <Input label={a.email} type="email" maxLength={FIELD_MAX_LENGTH.email} value={email} onChange={(event) => setEmail(event.target.value)} required />
        <Input label={a.expiryDays} type="number" min="1" max="30" value={expiry} onChange={(event) => setExpiry(event.target.value)} required />
        <Button variant="primary" type="submit" loading={create.isPending} disabled={!canSendInvite}>{a.sendInvitation}</Button>
      </form></CardBody></Card>
      {failedRead(invites) ? <QueryFailure query={invites} /> : (
        <Card><CardBody><Stack gap={3}><Text weight="semibold">{a.invitations}</Text>{(invites.data?.items.length ?? 0) === 0 ? <Text tone="muted">{a.emptyInvitations}</Text> : invites.data?.items.map((item) => <div className={styles.row} key={item.id}><div><Text weight="semibold">{item.email}</Text><Text size="sm" tone="muted">{a.expiresAt}: {new Date(item.expiresAt).toLocaleDateString()}</Text></div><div className={styles.actions}><span>{a[item.status.toLowerCase() as 'pending' | 'accepted' | 'revoked' | 'expired']}</span>{item.status === 'PENDING' && <Button variant="secondary" size="sm" loading={revoke.isPending && revoke.variables === item.id} disabled={revoke.isPending} onClick={() => { setActionError(''); revoke.mutate(item.id, { onError: (err) => setActionError(formatError(err)) }); }}>{a.revoke}</Button>}</div></div>)}</Stack></CardBody></Card>
      )}
    </> : <>
      <Input label={a.searchUsers} maxLength={FIELD_MAX_LENGTH.clubName} value={search} onChange={(event) => setSearch(event.target.value)} />
      {failedRead(users) ? <QueryFailure query={users} /> : (
        <Card><CardBody><Stack gap={3}>{(users.data?.items.length ?? 0) === 0 ? <Text tone="muted">{a.emptyUsers}</Text> : users.data?.items.map((user) => <section className={styles.user} key={user.id}>
          <div className={styles.userHead}><div><Text weight="semibold">{user.name}</Text><Text size="sm" tone="muted">{user.email} · {user.emailVerified ? a.verified : a.unverified}</Text></div><div className={styles.actions}>{user.platformAdmin ? <span>{a.platformAdminRole}</span> : user.emailVerified && <Button variant="secondary" size="sm" loading={appoint.isPending && appoint.variables === user.id} disabled={appoint.isPending} onClick={() => { setActionError(''); appoint.mutate(user.id, { onError: (err) => setActionError(formatError(err)) }); }}>{a.assignAdmin}</Button>}</div></div>
          <Text size="sm">{a.pilotAccess}: {user.canCreateEvents ? a.yes : a.no}</Text>
          <Text size="sm" weight="semibold">{a.eventRoles}</Text>
          {user.eventRoles.length ? user.eventRoles.map((role) => <Text size="sm" key={role.eventId}>{role.eventName}: {role.roles.map((item) => item === 'ORGANIZER' ? a.organizerRole : a.trainerRole).join(' · ')}{role.trainerRelationship ? ` (${role.trainerRelationship === 'SUBMITTER' ? a.trainerAsSubmitter : role.trainerRelationship === 'ASSIGNED_COACH' ? a.trainerAsCoach : a.trainerAsBoth})` : ''}</Text>) : <Text size="sm" tone="muted">—</Text>}
        </section>)}</Stack></CardBody></Card>
      )}
      <Card><CardBody><Text size="sm" tone="muted">{a.bootstrapTitle}</Text></CardBody></Card>
    </>}
  </Stack></Container>;
}
