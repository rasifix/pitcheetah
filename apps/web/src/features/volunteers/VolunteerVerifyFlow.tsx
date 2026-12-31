import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { HttpApiError } from '../../api/client';
import { useVerifyVolunteerSignup } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Container,
  EmptyState,
  Inline,
  PageHeader,
  Stack,
  Text,
} from '../../components/ui';
import { downloadVolunteerIcs } from './volunteerHelpers';

interface VolunteerVerifyFlowProps {
  token: string;
}

export function VolunteerVerifyFlow({ token }: VolunteerVerifyFlowProps) {
  const { t } = useI18n();
  const verify = useVerifyVolunteerSignup();
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (!token || token.length < 16 || triggeredRef.current) return;
    triggeredRef.current = true;
    verify.mutate(token);
  }, [token, verify]);

  if (!token || token.length < 16) {
    return (
      <Container size="md">
        <EmptyState
          title={t.shifts.verify.invalidTitle}
          description={t.shifts.verify.invalidBody}
        />
      </Container>
    );
  }

  const isExpired =
    verify.isError &&
    verify.error instanceof HttpApiError &&
    verify.error.code === 'SHIFT_VERIFICATION_EXPIRED';

  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="md"
        eyebrow={t.shifts.verify.eyebrow}
        title={t.shifts.verify.eyebrow}
      />
      <Container size="md">
        <Card>
          <CardBody>
            <Stack gap={4}>
              {verify.isPending && (
                <Text tone="muted">{t.shifts.verify.loading}</Text>
              )}

              {verify.isSuccess && (
                <>
                  <Alert tone="success" title={t.shifts.verify.successTitle}>
                    {t.shifts.verify.successBody.replace(
                      '{count}',
                      String(verify.data.confirmedCount),
                    )}
                  </Alert>
                  <Inline gap={3} wrap>
                    <Link
                      to={`/my-shifts#token=${encodeURIComponent(verify.data.personalAccessToken)}`}
                    >
                      <Button variant="primary">
                        {t.shifts.board.openPersonalBtn}
                      </Button>
                    </Link>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        downloadVolunteerIcs(
                          verify.data.personalShifts.event,
                          verify.data.personalShifts.shifts,
                          verify.data.personalAccessToken,
                        )
                      }
                    >
                      {t.shifts.board.downloadIcsBtn}
                    </Button>
                  </Inline>
                </>
              )}

              {verify.isError && (
                <Alert
                  tone={isExpired ? 'warning' : 'danger'}
                  title={
                    isExpired
                      ? t.shifts.verify.expiredTitle
                      : t.shifts.verify.invalidTitle
                  }
                >
                  {isExpired
                    ? t.shifts.verify.expiredBody
                    : verify.error.message || t.shifts.verify.invalidBody}
                </Alert>
              )}
            </Stack>
          </CardBody>
        </Card>
      </Container>
    </>
  );
}
