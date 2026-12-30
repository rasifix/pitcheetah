import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isValidEmail } from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import { useLogin, useRequestPasswordReset } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardFooter,
  Container,
  Inline,
  Input,
  PageHeader,
  Stack,
  Text,
} from '../../components/ui';

export function LoginForm({
  redirectTo,
  registerHref,
}: {
  redirectTo: string;
  registerHref: string;
}) {
  const { t } = useI18n();
  const login = useLogin();
  const requestReset = useRequestPasswordReset();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'signin' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    if (mode === 'forgot') {
      try {
        await requestReset.mutateAsync(email.trim());
        setInfoMessage(t.auth.resetSentInfo);
      } catch (err) {
        setError(err instanceof HttpApiError ? err.message : t.auth.resetError);
      }
      return;
    }

    try {
      await login.mutateAsync({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err instanceof HttpApiError ? err.message : t.auth.invalidLogin,
      );
    }
  };

  const pending = login.isPending || requestReset.isPending;
  const canSubmit =
    mode === 'forgot'
      ? isValidEmail(email)
      : isValidEmail(email) && password.length > 0;

  return (
    <Container size="sm">
      <Stack gap={6}>
        <PageHeader
          breadcrumbs={[
            { to: '/', label: t.common.allTournaments },
            {
              label:
                mode === 'forgot'
                  ? t.auth.resetPasswordBreadcrumb
                  : t.auth.loginBreadcrumb,
            },
          ]}
          title={mode === 'forgot' ? t.auth.forgotPasswordTitle : t.actions.signIn}
          subtitle={
            mode === 'forgot' ? t.auth.forgotPasswordSubtitle : t.auth.loginSubtitle
          }
        />

        <Card>
          <form onSubmit={handleSubmit}>
            <CardBody>
              <Stack gap={4}>
                {error && <Alert tone="danger">{error}</Alert>}
                {infoMessage && <Alert tone="success">{infoMessage}</Alert>}

                <Input
                  label={t.fields.email}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                {mode === 'signin' && (
                  <Input
                    label={t.fields.password}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                )}

                <Inline justify="between" wrap gap={3}>
                  {mode === 'signin' ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setMode('forgot');
                        setError(null);
                        setInfoMessage(null);
                      }}
                    >
                      {t.auth.forgotPasswordBtn}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setMode('signin');
                        setError(null);
                        setInfoMessage(null);
                      }}
                    >
                      {t.auth.backToLoginBtn}
                    </Button>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    loading={pending}
                    disabled={!canSubmit}
                  >
                    {pending
                      ? t.auth.pendingBtn
                      : mode === 'forgot'
                        ? t.auth.sendResetBtn
                        : t.actions.signIn}
                  </Button>
                </Inline>
              </Stack>
            </CardBody>
          </form>

          <CardFooter>
            <Inline justify="between" align="center" wrap gap={3}>
              <Text size="sm" tone="muted">
                {t.auth.noAccountPrompt}
              </Text>
              <Link to={registerHref}>
                <Button variant="secondary" size="sm">
                  {t.auth.goToRegisterLink} →
                </Button>
              </Link>
            </Inline>
          </CardFooter>
        </Card>
      </Stack>
    </Container>
  );
}
