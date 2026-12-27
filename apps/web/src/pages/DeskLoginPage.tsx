import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { HttpApiError } from '../api/client';
import { useDeskEvent, useDeskLogin } from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Container,
  Inline,
  Input,
  PageHeader,
  Stack,
} from '../components/ui';

export function DeskLoginPage() {
  const { t } = useI18n();
  const { data: activeEvent, isLoading } = useDeskEvent();
  const deskLogin = useDeskLogin();
  const navigate = useNavigate();

  const [eventCode, setEventCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isLoading && activeEvent) {
    return <Navigate to="/desk" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      await deskLogin.mutateAsync({
        eventCode: eventCode.trim(),
        password,
      });
      navigate('/desk');
    } catch (err) {
      setError(
        err instanceof HttpApiError ? err.message : t.desk.invalidCredentials,
      );
    }
  };

  return (
    <Container size="sm">
      <Stack gap={6}>
        <PageHeader
          backTo="/"
          backLabel={t.common.backToDirectory}
          title={t.desk.loginTitle}
          subtitle={t.desk.loginSubtitle}
        />

        <Card>
          <CardBody>
            <form onSubmit={handleSubmit}>
              <Stack gap={4}>
                {error && <Alert tone="danger">{error}</Alert>}

                <Input
                  label={t.fields.eventCode}
                  value={eventCode}
                  onChange={(e) => setEventCode(e.target.value)}
                  placeholder="EVENTCODE"
                  autoComplete="username"
                  required
                />

                <Input
                  label={t.desk.passwordLabel}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />

                <Inline justify="end">
                  <Button
                    type="submit"
                    variant="primary"
                    loading={deskLogin.isPending} disabled={!eventCode.trim() || password.length === 0}
                  >
                    {deskLogin.isPending ? 'Wird angemeldet…' : t.actions.signIn}
                  </Button>
                </Inline>
              </Stack>
            </form>
          </CardBody>
        </Card>

        <Inline justify="center">
          <Link to="/demo">
            <Button variant="ghost" size="sm">
              {t.demo.launchFromDeskLogin}
            </Button>
          </Link>
        </Inline>
      </Stack>
    </Container>
  );
}
