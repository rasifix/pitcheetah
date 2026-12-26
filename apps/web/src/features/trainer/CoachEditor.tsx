import { useState } from 'react';
import {
  FIELD_MAX_LENGTH,
  isValidEmail,
  isValidPersonName,
  isValidPhoneNumber,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import {
  useRequestEmailVerification,
  useUpdateRegistrationCoach,
} from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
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
import type { TrainerRegistrationEntryDto } from '../../api/types';

export function CoachEditor({
  activeEntry,
  tournamentStarted,
  setErrorMessage,
}: {
  activeEntry: TrainerRegistrationEntryDto;
  tournamentStarted: boolean;
  setErrorMessage: (message: string | null) => void;
}) {
  const { t, s2 } = useI18n();
  const { registration } = activeEntry;
  const updateCoach = useUpdateRegistrationCoach(registration.id);
  const resendCoachVerification = useRequestEmailVerification();
  const [coachName, setCoachName] = useState(registration.trainerName);
  const [coachEmail, setCoachEmail] = useState(registration.trainerEmail);
  const [coachPhone, setCoachPhone] = useState(registration.trainerPhone);
  const [coachSavedFlag, setCoachSavedFlag] = useState(false);
  const [coachResentFlag, setCoachResentFlag] = useState(false);
  const canSaveCoach = Boolean(
    coachName.trim().length >= 2 &&
      isValidPersonName(coachName, FIELD_MAX_LENGTH.fullName) &&
      isValidEmail(coachEmail) &&
      coachPhone.trim().length >= 5 &&
      isValidPhoneNumber(coachPhone, FIELD_MAX_LENGTH.phone),
  );

  const handleSaveCoach = async () => {
    if (!canSaveCoach) return;
    setErrorMessage(null);
    try {
      await updateCoach.mutateAsync({
        trainerName: coachName.trim(),
        trainerEmail: coachEmail.trim(),
        trainerPhone: coachPhone.trim(),
      });
      setCoachSavedFlag(true);
    } catch (err) {
      setErrorMessage(
        err instanceof HttpApiError
          ? err.message
          : s2.trainerPortal.coachSaveFailed,
      );
    }
  };

  return (
    <Card>
      <CardHeader>
        <Inline gap={2} wrap align="center">
          <Text as="h3" size="base" weight="bold">
            {s2.trainerPortal.teamResponsibleHeading}
          </Text>
          {!registration.trainerEmailVerified && (
            <Badge tone="warning">{s2.trainerPortal.unverifiedCoach}</Badge>
          )}
        </Inline>
        {registration.registeredByName && (
          <Badge tone="neutral">
            {s2.registration.registeredByLabel}: {registration.registeredByName}
          </Badge>
        )}
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          <Text size="xs" tone="muted">
            {s2.trainerPortal.teamResponsibleHint}
          </Text>

          {!registration.trainerEmailVerified && (
            <Alert tone="warning">
              <Inline justify="between" align="center" wrap gap={2}>
                <span>
                  {s2.trainerPortal.verifyCoach.replace(
                    '{email}',
                    registration.trainerEmail,
                  )}
                  {coachResentFlag && ' ' + s2.organizer.contactSent}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  loading={resendCoachVerification.isPending}
                  onClick={() => {
                    setCoachResentFlag(false);
                    setErrorMessage(null);
                    resendCoachVerification.mutate(
                      {
                        purpose: 'TEAM_COACH',
                        targetId: registration.id,
                      },
                      {
                        onSuccess: () => setCoachResentFlag(true),
                        onError: (err) =>
                          setErrorMessage(
                            err instanceof HttpApiError
                              ? err.message
                              : t.common.actionFailed,
                          ),
                      },
                    );
                  }}
                >
                  {s2.organizer.resendContactCode}
                </Button>
              </Inline>
            </Alert>
          )}

          <Grid columns={3} gap={3}>
            <Input
              size="sm"
              label={s2.registration.teamResponsibleNameLabel}
              maxLength={FIELD_MAX_LENGTH.fullName}
              value={coachName}
              disabled={tournamentStarted}
              onChange={(e) => {
                setCoachName(e.target.value);
                setCoachSavedFlag(false);
              }}
              required
            />
            <Input
              size="sm"
              type="email"
              label={s2.registration.teamResponsibleEmailLabel}
              maxLength={FIELD_MAX_LENGTH.email}
              value={coachEmail}
              disabled={tournamentStarted}
              onChange={(e) => {
                setCoachEmail(e.target.value);
                setCoachSavedFlag(false);
              }}
              required
            />
            <Input
              size="sm"
              type="tel"
              label={s2.registration.teamResponsiblePhoneLabel}
              maxLength={FIELD_MAX_LENGTH.phone}
              value={coachPhone}
              disabled={tournamentStarted}
              onChange={(e) => {
                setCoachPhone(e.target.value);
                setCoachSavedFlag(false);
              }}
              required
            />
          </Grid>

          {!tournamentStarted && (
            <Inline justify="between" align="center">
              {coachSavedFlag ? (
                <Badge tone="success">
                  {s2.trainerPortal.responsibleSavedFeedback}
                </Badge>
              ) : (
                <span />
              )}
              <Button
                variant="secondary"
                size="sm"
                loading={updateCoach.isPending} disabled={!canSaveCoach}
                onClick={handleSaveCoach}
              >
                {s2.trainerPortal.saveResponsibleBtn}
              </Button>
            </Inline>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
