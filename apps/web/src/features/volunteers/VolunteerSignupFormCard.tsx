import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type {
  VolunteerEventMeta,
  VolunteerSignupResult,
} from '@pitcheetah/shared';
import { HttpApiError } from '../../api/client';
import { useSubmitVolunteerSignup } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  Grid,
  Inline,
  Input,
  Stack,
  Text,
} from '../../components/ui';
import { downloadVolunteerIcs } from './volunteerHelpers';
import styles from './Volunteers.module.css';

export interface SignupFormDefaults {
  name?: string;
  email?: string;
  phone?: string;
}

interface VolunteerSignupFormCardProps {
  token: string;
  selectedShiftIds: string[];
  hasIntraOverlaps: boolean;
  defaults?: SignupFormDefaults;
  onCompleted: (result: VolunteerSignupResult, email: string) => void;
}

export function VolunteerSignupFormCard({
  token,
  selectedShiftIds,
  hasIntraOverlaps,
  defaults,
  onCompleted,
}: VolunteerSignupFormCardProps) {
  const { t } = useI18n();
  const signupMutation = useSubmitVolunteerSignup();

  const [nameInput, setNameInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const [affiliation, setAffiliation] = useState('');
  const [serverOverlapWarning, setServerOverlapWarning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const volunteerName = nameInput ?? defaults?.name ?? '';
  const volunteerEmail = emailInput ?? defaults?.email ?? '';
  const volunteerPhone = phoneInput ?? defaults?.phone ?? '';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (selectedShiftIds.length === 0) return;
    setErrorMessage(null);
    const trimmedEmail = volunteerEmail.trim().toLowerCase();

    signupMutation.mutate(
      {
        token,
        shiftIds: selectedShiftIds,
        volunteerName: volunteerName.trim(),
        volunteerEmail: trimmedEmail,
        ...(volunteerPhone.trim() ? { volunteerPhone: volunteerPhone.trim() } : {}),
        ...(affiliation.trim() ? { clubTeamAffiliation: affiliation.trim() } : {}),
        allowOverlaps: serverOverlapWarning || hasIntraOverlaps,
      },
      {
        onSuccess: (result) => onCompleted(result, trimmedEmail),
        onError: (err) => {
          if (err instanceof HttpApiError && err.code === 'SHIFT_TIME_OVERLAP') {
            setServerOverlapWarning(true);
            return;
          }
          setErrorMessage(err.message);
        },
      },
    );
  };

  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="lg" weight="bold">
          {t.shifts.board.formHeading.replace(
            '{count}',
            String(selectedShiftIds.length),
          )}
        </Text>
      </CardHeader>
      <CardBody>
        <form onSubmit={handleSubmit}>
          <Stack gap={4}>
            {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}
            {hasIntraOverlaps && (
              <Alert tone="warning" title={t.shifts.overlapWarningTitle}>
                {t.shifts.board.intraOverlapWarning}
              </Alert>
            )}
            {serverOverlapWarning && (
              <Alert tone="warning" title={t.shifts.overlapWarningTitle}>
                {t.shifts.overlapWarningBody}
              </Alert>
            )}

            <Grid columns={2} gap={3}>
              <Input
                label={t.shifts.volunteerNameLabel}
                value={volunteerName}
                onChange={(e) => setNameInput(e.target.value)}
                required
              />
              <Input
                label={t.shifts.volunteerEmailLabel}
                type="email"
                value={volunteerEmail}
                onChange={(e) => {
                  setEmailInput(e.target.value);
                  setServerOverlapWarning(false);
                }}
                required
              />
            </Grid>

            <Grid columns={2} gap={3}>
              <Input
                label={t.shifts.volunteerPhoneLabel}
                value={volunteerPhone}
                onChange={(e) => setPhoneInput(e.target.value)}
              />
              <Input
                label={t.shifts.volunteerAffiliationLabel}
                value={affiliation}
                onChange={(e) => setAffiliation(e.target.value)}
                placeholder={t.shifts.volunteerAffiliationPlaceholder}
              />
            </Grid>

            <div className={styles.noticeBox}>
              <Text size="xs" tone="muted">
                {t.shifts.board.noCancelNotice}
              </Text>
            </div>

            <Inline justify="end">
              <Button
                type="submit"
                variant="primary"
                loading={signupMutation.isPending}
              >
                {serverOverlapWarning
                  ? t.shifts.allowOverlapSignupAction
                  : t.shifts.board.submitBtn}
              </Button>
            </Inline>
          </Stack>
        </form>
      </CardBody>
    </Card>
  );
}

interface VolunteerSignupDoneCardProps {
  event: VolunteerEventMeta;
  result: VolunteerSignupResult;
  email: string;
}

export function VolunteerSignupDoneCard({
  event,
  result,
  email,
}: VolunteerSignupDoneCardProps) {
  const { t } = useI18n();

  return (
    <Card>
      <CardBody>
        <Stack gap={4}>
          {result.mode === 'CONFIRMED' ? (
            <>
              <Alert tone="success" title={t.shifts.board.confirmedTitle}>
                {t.shifts.board.confirmedBody}
              </Alert>
              <Inline gap={3} wrap>
                {result.personalAccessToken && (
                  <Link
                    to={`/my-shifts#token=${encodeURIComponent(result.personalAccessToken)}`}
                  >
                    <Button variant="primary">
                      {t.shifts.board.openPersonalBtn}
                    </Button>
                  </Link>
                )}
                {result.personalShifts && (
                  <Button
                    variant="secondary"
                    onClick={() =>
                      downloadVolunteerIcs(
                        event,
                        result.personalShifts!.shifts,
                        result.personalAccessToken,
                      )
                    }
                  >
                    {t.shifts.board.downloadIcsBtn}
                  </Button>
                )}
              </Inline>
            </>
          ) : (
            <Alert tone="info" title={t.shifts.board.pendingTitle}>
              {t.shifts.board.pendingBody
                .replace('{count}', String(result.shiftCount))
                .replace(
                  '{time}',
                  result.expiresAt
                    ? new Date(result.expiresAt).toLocaleTimeString('de-CH', {
                        timeZone: 'Europe/Zurich',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '',
                )
                .replace('{email}', email)}
            </Alert>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
