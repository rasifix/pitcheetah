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
  useToast,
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
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const { registration } = activeEntry;
  const updateCoach = useUpdateRegistrationCoach(registration.id);
  const resendCoachVerification = useRequestEmailVerification();
  const [coachName, setCoachName] = useState(registration.trainerName);
  const [coachEmail, setCoachEmail] = useState(registration.trainerEmail);
  const [coachPhone, setCoachPhone] = useState(registration.trainerPhone);
  const [coachSavedFlag, setCoachSavedFlag] = useState(false);
  const [coachResentFlag, setCoachResentFlag] = useState(false);
  const isDirty =
    coachName.trim() !== registration.trainerName ||
    coachEmail.trim() !== registration.trainerEmail ||
    coachPhone.trim() !== registration.trainerPhone;
  const canSaveCoach = Boolean(
    isDirty &&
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
      notifySuccess(t.trainerPortal.responsibleSavedFeedback);
    } catch (err) {
      setErrorMessage(
        err instanceof HttpApiError
          ? err.message
          : t.trainerPortal.coachSaveFailed,
      );
    }
  };

  return (
    <Card>
      <CardHeader>
        <Inline gap={2} wrap align="center">
          <Text as="h3" size="base" weight="bold">
            {t.roles.teamResponsible}
          </Text>
          {!registration.trainerEmailVerified && (
            <Badge tone="warning">{t.trainerPortal.unverifiedCoach}</Badge>
          )}
        </Inline>
        {registration.registeredByName && (
          <Badge tone="neutral">
            {t.registration.registeredByLabel}: {registration.registeredByName}
          </Badge>
        )}
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          <Text size="xs" tone="muted">
            {t.trainerPortal.teamResponsibleHint}
          </Text>

          {!registration.trainerEmailVerified && (
            <Alert tone="warning">
              <Inline justify="between" align="center" wrap gap={2}>
                <span>
                  {t.trainerPortal.verifyCoach.replace(
                    '{email}',
                    registration.trainerEmail,
                  )}
                  {coachResentFlag && ' ' + t.organizer.contactSent}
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
                  {t.organizer.resendContactCode}
                </Button>
              </Inline>
            </Alert>
          )}

          <Grid columns={3} gap={3}>
            <Input
              size="sm"
              label={t.registration.teamResponsibleNameLabel}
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
              label={t.registration.teamResponsibleEmailLabel}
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
              label={t.registration.teamResponsiblePhoneLabel}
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
                  {t.trainerPortal.responsibleSavedFeedback}
                </Badge>
              ) : (
                <span />
              )}
              <Button
                variant="primary"
                size="sm"
                loading={updateCoach.isPending}
                disabled={!canSaveCoach || updateCoach.isPending}
                onClick={handleSaveCoach}
              >
                {t.trainerPortal.saveResponsibleBtn}
              </Button>
            </Inline>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
