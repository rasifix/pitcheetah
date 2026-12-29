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
  CardFooter,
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
  const [editing, setEditing] = useState(false);
  const [coachName, setCoachName] = useState(registration.trainerName);
  const [coachEmail, setCoachEmail] = useState(registration.trainerEmail);
  const [coachPhone, setCoachPhone] = useState(registration.trainerPhone);
  const [coachSavedFlag, setCoachSavedFlag] = useState(false);
  const [coachResentFlag, setCoachResentFlag] = useState(false);

  const isEditing = !tournamentStarted && editing;
  const startEdit = () => {
    setCoachName(registration.trainerName);
    setCoachEmail(registration.trainerEmail);
    setCoachPhone(registration.trainerPhone);
    setCoachSavedFlag(false);
    setEditing(true);
  };
  const cancelEdit = () => {
    setCoachName(registration.trainerName);
    setCoachEmail(registration.trainerEmail);
    setCoachPhone(registration.trainerPhone);
    setEditing(false);
  };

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
      setEditing(false);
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
          {coachSavedFlag && !isEditing && (
            <Badge tone="success">
              {t.trainerPortal.responsibleSavedFeedback}
            </Badge>
          )}
        </Inline>
        <Inline gap={2} wrap align="center">
          {registration.registeredByName && (
            <Badge tone="neutral">
              {t.registration.registeredByLabel}: {registration.registeredByName}
            </Badge>
          )}
          {!tournamentStarted && !isEditing && (
            <Button variant="secondary" size="sm" onClick={startEdit}>
              {t.actions.edit}
            </Button>
          )}
        </Inline>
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

          {isEditing ? (
            <Grid columns={3} gap={3}>
              <Input
                size="sm"
                label={t.registration.teamResponsibleNameLabel}
                maxLength={FIELD_MAX_LENGTH.fullName}
                value={coachName}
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
                onChange={(e) => {
                  setCoachPhone(e.target.value);
                  setCoachSavedFlag(false);
                }}
                required
              />
            </Grid>
          ) : (
            <Grid columns={3} gap={3}>
              <Stack gap={1}>
                <Text size="xs" weight="semibold" tone="muted">
                  {t.registration.teamResponsibleNameLabel}
                </Text>
                <Text size="sm" weight="semibold">
                  {registration.trainerName}
                </Text>
              </Stack>
              <Stack gap={1}>
                <Text size="xs" weight="semibold" tone="muted">
                  {t.registration.teamResponsibleEmailLabel}
                </Text>
                <Text size="sm" weight="semibold">
                  {registration.trainerEmail}
                </Text>
              </Stack>
              <Stack gap={1}>
                <Text size="xs" weight="semibold" tone="muted">
                  {t.registration.teamResponsiblePhoneLabel}
                </Text>
                <Text size="sm" weight="semibold">
                  {registration.trainerPhone || '—'}
                </Text>
              </Stack>
            </Grid>
          )}
        </Stack>
      </CardBody>
      {isEditing && (
        <CardFooter>
          <Inline gap={2} justify="end">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={updateCoach.isPending}
              onClick={cancelEdit}
            >
              {t.actions.cancel}
            </Button>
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
        </CardFooter>
      )}
    </Card>
  );
}
