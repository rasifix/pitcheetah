import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { isPasswordPolicyValid } from '@pitcheetah/shared/domain/password';
import { HttpApiError } from '../../api/client';
import { useResetPassword } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Container,
  Inline,
  PageHeader,
  Stack,
} from '../../components/ui';
import { PasswordFields } from './PasswordFields';

export function ResetPasswordForm({ token }: { token: string }) {
  const { t } = useI18n();
  const reset = useResetPassword();
  const navigate = useNavigate();
  const { state } = useLocation();

  const [newPassword, setNewPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const canSubmit = Boolean(
    token.length >= 16 && isPasswordPolicyValid(newPassword),
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    if (!isPasswordPolicyValid(newPassword)) {
      setValidationError(t.auth.passwordPolicyError);
      return;
    }
    reset.mutate({ token, newPassword }, {
      onSuccess: () => navigate('/reset-password', { replace: true, state: { completed: true } }),
    });
  };

  const errorMessage =
    validationError ??
    (reset.error instanceof HttpApiError
      ? reset.error.message
      : reset.error
        ? 'Der Link zum Zurücksetzen ist ungültig oder abgelaufen.'
        : null);

  return (
    <Container size="sm">
      <Stack gap={6}>
        <PageHeader
          breadcrumbs={[
            { to: '/', label: t.common.allTournaments },
            { to: '/login', label: t.auth.loginBreadcrumb },
            { label: t.auth.resetPasswordBreadcrumb },
          ]}
          title="Neues Passwort festlegen"
          subtitle="Vergib ein neues Passwort für dein Pitcheetah-Konto."
        />

        <Card>
          <CardBody>
            {!token && !state?.completed ? (
              <Alert tone="danger" title="Ungültiger Link">
                Kein Zurücksetzen-Token vorhanden. Bitte fordere einen neuen Link
                auf der Anmeldeseite an.
              </Alert>
            ) : state?.completed || reset.isSuccess ? (
              <Stack gap={4}>
                <Alert tone="success" title="Passwort aktualisiert">
                  Dein Passwort wurde erfolgreich geändert. Du kannst dich jetzt mit
                  dem neuen Passwort anmelden.
                </Alert>
                <Inline>
                  <Link to="/login">
                    <Button variant="primary">Zur Anmeldung</Button>
                  </Link>
                </Inline>
              </Stack>
            ) : (
              <form onSubmit={handleSubmit}>
                <Stack gap={4}>
                  {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}

                  <PasswordFields
                    password={newPassword}
                    onPasswordChange={setNewPassword}
                    label={`Neues Passwort (${t.auth.passwordMinHint})`}
                  />

                  <Inline justify="end">
                    <Button
                      type="submit"
                      variant="primary"
                      loading={reset.isPending}
                      disabled={!canSubmit}
                    >
                      {t.actions.save}
                    </Button>
                  </Inline>
                </Stack>
              </form>
            )}
          </CardBody>
        </Card>
      </Stack>
    </Container>
  );
}
