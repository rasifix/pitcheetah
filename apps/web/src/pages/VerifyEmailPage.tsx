import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { HttpApiError } from '../api/client';
import { useConfirmEmailVerification, useCurrentUser } from '../api/queries';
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
} from '../components/ui';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  const { data: user } = useCurrentUser();
  const confirm = useConfirmEmailVerification();
  const confirmToken = confirm.mutate;
  const triggeredRef = useRef<string | null>(null);

  useEffect(() => {
    if (!token) return;
    if (triggeredRef.current === token) return;
    triggeredRef.current = token;
    confirmToken(token);
  }, [token, confirmToken]);

  const errorMessage =
    confirm.error instanceof HttpApiError
      ? confirm.error.message
      : confirm.error
        ? 'Der Bestätigungslink ist ungültig oder abgelaufen.'
        : null;

  const purposeLabel =
    confirm.data?.purpose === 'EVENT_CONTACT'
      ? 'Kontakt-E-Mail des Anlasses'
      : confirm.data?.purpose === 'TEAM_COACH'
        ? 'Trainer-E-Mail der Team-Anmeldung'
        : 'Pitcheetah-Konto';

  return (
    <Container size="sm">
      <Stack gap={6}>
        <PageHeader
          backTo="/"
          backLabel="Zur Turnierübersicht"
          title="E-Mail-Bestätigung"
          subtitle="Bestätigung deiner E-Mail-Adresse für Pitcheetah."
        />

        <Card>
          <CardBody>
            <Stack gap={4}>
              {!token && (
                <Alert tone="danger" title="Kein Bestätigungstoken gefunden">
                  Bitte öffne den vollständigen Link aus deiner Bestätigungs-E-Mail.
                </Alert>
              )}

              {token && confirm.isPending && (
                <Text tone="muted">E-Mail-Adresse wird überprüft…</Text>
              )}

              {token && confirm.isSuccess && (
                <>
                  <Alert tone="success" title="E-Mail-Adresse bestätigt">
                    Die E-Mail-Adresse <strong>{confirm.data.email}</strong> (
                    {purposeLabel}) wurde erfolgreich bestätigt.
                  </Alert>
                  <Inline gap={3} wrap>
                    {user ? (
                      <>
                        <Link to="/organizer">
                          <Button variant="primary">Zum Organisatorbereich</Button>
                        </Link>
                        <Link to="/trainer">
                          <Button variant="secondary">Zum Trainerbereich</Button>
                        </Link>
                      </>
                    ) : (
                      <Link to="/login">
                        <Button variant="primary">Jetzt anmelden</Button>
                      </Link>
                    )}
                    <Link to="/">
                      <Button variant="ghost">Zur Turnierübersicht</Button>
                    </Link>
                  </Inline>
                </>
              )}

              {token && confirm.isError && (
                <>
                  <Alert tone="danger" title="Bestätigung fehlgeschlagen">
                    {errorMessage}
                  </Alert>
                  <Inline gap={3} wrap>
                    <Link to="/login">
                      <Button variant="secondary">Zur Anmeldung</Button>
                    </Link>
                    <Link to="/">
                      <Button variant="ghost">Zur Turnierübersicht</Button>
                    </Link>
                  </Inline>
                </>
              )}
            </Stack>
          </CardBody>
        </Card>
      </Stack>
    </Container>
  );
}
