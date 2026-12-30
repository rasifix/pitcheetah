import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nContext';
import { HttpApiError } from '../../api/client';
import {
  useAcceptOrganizerInvitation,
  useCreateUser,
  useCurrentUser,
  useLogin,
  usePreviewOrganizerInvitation,
} from '../../api/queries';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Container,
  Inline,
  PageHeader,
  Stack,
  Text,
} from '../../components/ui';
import {
  InvitationLoginForm,
  InvitationSignupForm,
  type InvitationSignupValues,
} from './InvitationForms';

export function OrganizerInvitationFlow({ token }: { token: string }) {
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const { t } = useI18n();
  const [retryingPreview, setRetryingPreview] = useState(false);
  const preview = usePreviewOrganizerInvitation();
  const createUser = useCreateUser();
  const login = useLogin();
  const accept = useAcceptOrganizerInvitation();

  const previewToken = preview.mutate;
  const triggeredRef = useRef<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || triggeredRef.current === token) return;
    triggeredRef.current = token;
    previewToken(token);
  }, [token, previewToken]);

  const previewData = preview.data;
  const signedInAsInvited =
    Boolean(user && previewData) &&
    user!.email.toLowerCase() === previewData!.email.toLowerCase();

  const handleSignupAndAccept = async (values: InvitationSignupValues) => {
    if (!previewData) return;
    setFormError(null);
    try {
      const result = await createUser.mutateAsync({
        ...values,
        email: previewData.email,
        invitationToken: token,
      });
      navigate(
        result.acceptedEventId
          ? `/organizer/events/${result.acceptedEventId}`
          : '/organizer',
      );
    } catch (err) {
      setFormError(
        err instanceof HttpApiError
          ? err.message
          : 'Konto konnte nicht erstellt werden.',
      );
    }
  };

  const handleLoginAndAccept = async (password: string) => {
    if (!previewData) return;
    setFormError(null);
    try {
      await login.mutateAsync({ email: previewData.email, password });
      const accepted = await accept.mutateAsync(token);
      navigate(`/organizer/events/${accepted.eventId}`);
    } catch (err) {
      setFormError(
        err instanceof HttpApiError
          ? err.message
          : 'Anmeldung oder Annahme fehlgeschlagen.',
      );
    }
  };

  const handleAcceptDirect = async () => {
    setFormError(null);
    try {
      const accepted = await accept.mutateAsync(token);
      navigate(`/organizer/events/${accepted.eventId}`);
    } catch (err) {
      setFormError(
        err instanceof HttpApiError
          ? err.message
          : 'Einladung konnte nicht angenommen werden.',
      );
    }
  };

  return (
    <Container size="sm">
      <Stack gap={6}>
        <PageHeader
          breadcrumbs={[
            { to: '/', label: t.common.allTournaments },
            { label: t.auth.invitationBreadcrumb },
          ]}
          title="Co-Organisator-Einladung"
          subtitle="Öffnen und Annehmen dieses Links bestätigt automatisch deine E-Mail-Adresse."
        />

        <Card>
          <CardBody>
            <Stack gap={4}>
              {!token && (
                <Alert tone="danger" title="Kein Einladungstoken vorhanden">
                  Bitte öffne den vollständigen Link aus deiner Einladungs-E-Mail.
                </Alert>
              )}

              {token && preview.isPending && (
                <Text tone="muted">Einladung wird geprüft…</Text>
              )}

              {token && (preview.isError || retryingPreview) && (
                <Stack gap={3}>
                  <Alert tone="danger" title={t.common.readFailed}>
                    {preview.error instanceof HttpApiError
                      ? preview.error.message
                      : t.common.readFailed}
                  </Alert>
                  <Inline>
                    <Button
                      loading={preview.isPending}
                      onClick={() => {
                        setRetryingPreview(true);
                        previewToken(token, {
                          onSettled: () => setRetryingPreview(false),
                        });
                      }}
                    >
                      {t.actions.retry}
                    </Button>
                    <Link to="/">
                      <Button variant="secondary">{t.common.allTournaments}</Button>
                    </Link>
                  </Inline>
                </Stack>
              )}

              {previewData && (
                <>
                  <Alert
                    tone="info"
                    title={`Einladung zu «${previewData.eventName}»`}
                  >
                    <strong>{previewData.clubName}</strong> lädt dich (
                    <strong>{previewData.email}</strong>) als Co-Organisator ein.
                  </Alert>

                  {formError && <Alert tone="danger">{formError}</Alert>}

                  {!previewData.accountExists ? (
                    <InvitationSignupForm
                      email={previewData.email}
                      busy={createUser.isPending}
                      onValidationError={setFormError}
                      onSubmit={(values) => void handleSignupAndAccept(values)}
                    />
                  ) : signedInAsInvited ? (
                    <Stack gap={4}>
                      <Text size="sm" tone="muted">
                        Du bist bereits als <strong>{user?.email}</strong>{' '}
                        angemeldet.
                      </Text>
                      <Inline justify="end">
                        <Button
                          variant="primary"
                          loading={accept.isPending}
                          onClick={() => void handleAcceptDirect()}
                        >
                          {accept.isPending
                            ? 'Wird angenommen…'
                            : 'Einladung annehmen'}
                        </Button>
                      </Inline>
                    </Stack>
                  ) : (
                    <InvitationLoginForm
                      email={previewData.email}
                      busy={login.isPending || accept.isPending}
                      onSubmit={(pw) => void handleLoginAndAccept(pw)}
                    />
                  )}
                </>
              )}
            </Stack>
          </CardBody>
        </Card>
      </Stack>
    </Container>
  );
}
