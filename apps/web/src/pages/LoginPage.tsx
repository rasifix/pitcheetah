import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Link,
  Navigate,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { isValidEmail } from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../api/client';
import {
  useCurrentUser,
  useLogin,
  useRequestPasswordReset,
} from '../api/queries';
import { buildAuthPath, resolveSafeRedirect } from '../features/auth';
import { useI18n } from '../i18n/I18nContext';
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
} from '../components/ui';

export function LoginPage() {
  const { t, s2 } = useI18n();
  const a = t.auth;
  const { data: user, isLoading } = useCurrentUser();
  const login = useLogin();
  const requestReset = useRequestPasswordReset();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const redirectTo = resolveSafeRedirect(rawRedirect, '/trainer');
  const registerHref = buildAuthPath('/register', rawRedirect);

  const [mode, setMode] = useState<'signin' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  if (!isLoading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    if (mode === 'forgot') {
      try {
        await requestReset.mutateAsync(email.trim());
        setInfoMessage(a.resetSentInfo);
      } catch (err) {
        setError(err instanceof HttpApiError ? err.message : a.resetError);
      }
      return;
    }

    try {
      await login.mutateAsync({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err instanceof HttpApiError ? err.message : s2.organizer.invalidLogin,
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
          eyebrow={a.eyebrow}
          title={mode === 'forgot' ? a.forgotPasswordTitle : a.loginTitle}
          subtitle={
            mode === 'forgot' ? a.forgotPasswordSubtitle : a.loginSubtitle
          }
        />

        <Card>
          <form onSubmit={handleSubmit}>
            <CardBody>
              <Stack gap={4}>
                {error && <Alert tone="danger">{error}</Alert>}
                {infoMessage && <Alert tone="success">{infoMessage}</Alert>}

                <Input
                  label={s2.organizer.emailLabel}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                {mode === 'signin' && (
                  <Input
                    label={s2.organizer.passwordLabel}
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
                      {a.forgotPasswordBtn}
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
                      {a.backToLoginBtn}
                    </Button>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    loading={pending} disabled={!canSubmit}
                  >
                    {pending
                      ? a.pendingBtn
                      : mode === 'forgot'
                        ? a.sendResetBtn
                        : s2.organizer.signInBtn}
                  </Button>
                </Inline>
              </Stack>
            </CardBody>
          </form>

          <CardFooter>
            <Inline justify="between" align="center" wrap gap={3}>
              <Text size="sm" tone="muted">
                {a.noAccountPrompt}
              </Text>
              <Link to={registerHref}>
                <Button variant="secondary" size="sm">
                  {a.goToRegisterLink} →
                </Button>
              </Link>
            </Inline>
          </CardFooter>
        </Card>
      </Stack>
    </Container>
  );
}
