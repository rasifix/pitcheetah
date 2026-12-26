import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { HttpApiError } from '../api/client';
import { useAcceptPilotInvitation, useCurrentUser, usePilotInvitationPreview } from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import { Alert, Button, Card, CardBody, Container, PageHeader, Stack, Text } from '../components/ui';

export function PilotInvitationPage() {
  const { s2 } = useI18n();
  const a = s2.platformAdmin;
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const me = useCurrentUser();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const preview = usePilotInvitationPreview(token);
  const accept = useAcceptPilotInvitation();
  if (!token || preview.isError) return <Container size="md"><Alert tone="danger">{a.pilotInvitationLoadFailed}</Alert></Container>;
  if (preview.isLoading || me.isLoading) return <Container size="md"><Text tone="muted">{s2.loadingDirectory}</Text></Container>;
  const invitation = preview.data;
  return <Container size="md"><Stack gap={4}><PageHeader eyebrow="Pitcheetah" title={a.pilotInvitationTitle} subtitle={a.createEventAccess} />
    <Card><CardBody><Stack gap={3}>
      {(error || (accept.error instanceof HttpApiError ? accept.error.message : '')) && <Alert tone="danger">{error || (accept.error instanceof HttpApiError ? accept.error.message : '')}</Alert>}
      <Text>{a.email}: <strong>{invitation?.email}</strong></Text>
      <Text>{a.expiresAt}: {invitation ? new Date(invitation.expiresAt).toLocaleDateString('de-CH') : ''}</Text>
      {me.data ? me.data.email.toLowerCase() === invitation?.email.toLowerCase() ? <Button variant="primary" loading={accept.isPending} onClick={() => { setError(''); accept.mutate(token, { onSuccess: () => navigate('/organizer', { replace: true }), onError: (err) => setError(err instanceof HttpApiError ? err.message : a.pilotInvitationLoadFailed) }); }}>{a.acceptInvitation}</Button> : <Alert tone="warning">{a.emailVerification}: {invitation?.email}</Alert> : <div><Link to={`/register?pilotInvitationToken=${encodeURIComponent(token)}&redirect=%2Forganizer`}>{s2.organizer.signUpBtn}</Link>{invitation?.accountExists && <> · <Link to={`/login?redirect=${encodeURIComponent(`/pilot-invitations?token=${encodeURIComponent(token)}`)}`}>{s2.organizer.signInBtn}</Link></>}</div>}
    </Stack></CardBody></Card>
  </Stack></Container>;
}
