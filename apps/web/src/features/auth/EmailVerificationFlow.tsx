import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { HttpApiError } from '../../api/client';
import { useConfirmEmailVerification, useCurrentUser } from '../../api/queries';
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
  Text,
} from '../../components/ui';

export function EmailVerificationFlow({ token }: { token: string }) {
  const { t } = useI18n();
  const ev = t.emailVerification;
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
        ? ev.linkInvalidError
        : null;

  const purposeLabel =
    confirm.data?.purpose === 'EVENT_CONTACT'
      ? ev.purposes.EVENT_CONTACT
      : confirm.data?.purpose === 'TEAM_COACH'
        ? ev.purposes.TEAM_COACH
        : ev.purposes.ACCOUNT;

  return (
    <Container size="sm">
      <Stack gap={6}>
        <PageHeader
          breadcrumbs={[
            { to: '/', label: t.common.allTournaments },
            { label: ev.pageTitle },
          ]}
          title={ev.pageTitle}
          subtitle={ev.pageSubtitle}
        />

        <Card>
          <CardBody>
            <Stack gap={4}>
              {!token && (
                <Alert tone="danger" title={ev.missingTokenTitle}>
                  {ev.missingTokenBody}
                </Alert>
              )}

              {token && confirm.isPending && (
                <Text tone="muted">{ev.verifying}</Text>
              )}

              {token && confirm.isSuccess && (
                <>
                  <Alert tone="success" title={ev.confirmedTitle}>
                    {ev.confirmedBefore}
                    <strong>{confirm.data.email}</strong>
                    {ev.confirmedAfter.replace('{purpose}', purposeLabel)}
                  </Alert>
                  <Inline gap={3} wrap>
                    {user ? (
                      <>
                        <Link to="/organizer">
                          <Button variant="primary">{ev.goToOrganizer}</Button>
                        </Link>
                        <Link to="/trainer">
                          <Button variant="secondary">{ev.goToTrainer}</Button>
                        </Link>
                      </>
                    ) : (
                      <Link to="/login">
                        <Button variant="primary">{ev.signInNow}</Button>
                      </Link>
                    )}
                    <Link to="/">
                      <Button variant="ghost">{t.common.allTournaments}</Button>
                    </Link>
                  </Inline>
                </>
              )}

              {token && confirm.isError && (
                <>
                  <Alert tone="danger" title={ev.failedTitle}>
                    {errorMessage}
                  </Alert>
                  <Inline gap={3} wrap>
                    <Link to="/login">
                      <Button variant="secondary">{t.auth.goToLoginLink}</Button>
                    </Link>
                    <Link to="/">
                      <Button variant="ghost">{t.common.allTournaments}</Button>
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
