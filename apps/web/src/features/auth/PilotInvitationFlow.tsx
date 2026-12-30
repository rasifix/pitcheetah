import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HttpApiError } from '../../api/client';
import {
  useAcceptPilotInvitation,
  useCurrentUser,
  usePilotInvitationPreview,
} from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Container,
  PageHeader,
  Stack,
  Text,
} from '../../components/ui';

export function PilotInvitationFlow({ token }: { token: string }) {
  const { t } = useI18n();
  const me = useCurrentUser();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const preview = usePilotInvitationPreview(token);
  const accept = useAcceptPilotInvitation();

  if (!token || preview.isError) {
    return (
      <Container size="md">
        <Alert tone="danger">{t.platformAdmin.pilotInvitationLoadFailed}</Alert>
      </Container>
    );
  }
  if (preview.isLoading || me.isLoading) {
    return (
      <Container size="md">
        <Text tone="muted">{t.directory.loading}</Text>
      </Container>
    );
  }
  const invitation = preview.data;
  const errorMessage =
    error || (accept.error instanceof HttpApiError ? accept.error.message : '');

  return (
    <Container size="md">
      <Stack gap={4}>
        <PageHeader
          breadcrumbs={[
            { to: '/', label: t.common.allTournaments },
            { label: t.platformAdmin.pilotInvitationTitle },
          ]}
          title={t.platformAdmin.pilotInvitationTitle}
          subtitle={t.platformAdmin.createEventAccess}
        />
        <Card>
          <CardBody>
            <Stack gap={3}>
              {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}
              <Text>
                {t.fields.emailAddress}: <strong>{invitation?.email}</strong>
              </Text>
              <Text>
                {t.platformAdmin.expiresAt}:{' '}
                {invitation
                  ? new Date(invitation.expiresAt).toLocaleDateString('de-CH')
                  : ''}
              </Text>
              {me.data ? (
                me.data.email.toLowerCase() ===
                invitation?.email.toLowerCase() ? (
                  <Button
                    variant="primary"
                    loading={accept.isPending}
                    onClick={() => {
                      setError('');
                      accept.mutate(token, {
                        onSuccess: () =>
                          navigate('/organizer', { replace: true }),
                        onError: (err) =>
                          setError(
                            err instanceof HttpApiError
                              ? err.message
                              : t.platformAdmin.pilotInvitationLoadFailed,
                          ),
                      });
                    }}
                  >
                    {t.platformAdmin.acceptInvitation}
                  </Button>
                ) : (
                  <Alert tone="warning">
                    {t.fields.email}: {invitation?.email}
                  </Alert>
                )
              ) : (
                <div>
                  <Link
                    to={`/register?pilotInvitationToken=${encodeURIComponent(token)}&redirect=%2Forganizer`}
                  >
                    {t.actions.signUp}
                  </Link>
                  {invitation?.accountExists && (
                    <>
                      {' · '}
                      <Link
                        to={`/login?redirect=${encodeURIComponent(`/pilot-invitations?token=${encodeURIComponent(token)}`)}`}
                      >
                        {t.actions.signIn}
                      </Link>
                    </>
                  )}
                </div>
              )}
            </Stack>
          </CardBody>
        </Card>
      </Stack>
    </Container>
  );
}
