import { useState } from 'react';
import type { FormEvent } from 'react';
import type { OrganizerShift } from '@pitcheetah/shared';
import { HttpApiError } from '../../../api/client';
import { useAssignVolunteer } from '../../../api/queries';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Alert,
  Button,
  Inline,
  Input,
  Modal,
  Stack,
  Text,
  useToast,
} from '../../../components/ui';
import { formatDateCH } from './shiftPlanSelectors';
import styles from './ShiftPlanTab.module.css';

export interface AssignShiftContext {
  shift: OrganizerShift;
  taskTitle: string;
}

interface AssignVolunteerModalProps {
  eventId: string;
  context: AssignShiftContext | null;
  onClose: () => void;
}

export function AssignVolunteerModal({
  eventId,
  context,
  onClose,
}: AssignVolunteerModalProps) {
  const { t } = useI18n();
  const toast = useToast();
  const assignMutation = useAssignVolunteer(eventId);

  const [volunteerName, setVolunteerName] = useState('');
  const [volunteerEmail, setVolunteerEmail] = useState('');
  const [volunteerPhone, setVolunteerPhone] = useState('');
  const [clubTeamAffiliation, setClubTeamAffiliation] = useState('');
  const [overlapDetected, setOverlapDetected] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!context) return null;

  const submitAssignment = (allowOverlaps: boolean) => {
    setErrorMessage(null);
    assignMutation.mutate(
      {
        shiftId: context.shift.id,
        body: {
          volunteerName: volunteerName.trim(),
          volunteerEmail: volunteerEmail.trim(),
          ...(volunteerPhone.trim() ? { volunteerPhone: volunteerPhone.trim() } : {}),
          ...(clubTeamAffiliation.trim()
            ? { clubTeamAffiliation: clubTeamAffiliation.trim() }
            : {}),
          allowOverlaps,
        },
      },
      {
        onSuccess: () => {
          toast.notifySuccess(t.shifts.volunteerAssigned);
          onClose();
        },
        onError: (err) => {
          if (err instanceof HttpApiError && err.code === 'SHIFT_TIME_OVERLAP') {
            setOverlapDetected(true);
            return;
          }
          setErrorMessage(err.message);
        },
      },
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitAssignment(overlapDetected);
  };

  return (
    <Modal
      open
      size="lg"
      title={`${t.shifts.assignModalTitle} — ${context.taskTitle}`}
      onClose={onClose}
      closeLabel={t.actions.close}
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <Text size="sm" tone="muted">
            {`${formatDateCH(context.shift.date)} · ${context.shift.startTime}–${context.shift.endTime} (${t.shifts.arrivalPrefix} ${context.shift.arrivalTime})`}
          </Text>
          <Text size="xs" tone="subtle">
            {t.shifts.assignModalHint}
          </Text>

          {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}

          {overlapDetected && (
            <Alert tone="warning" title={t.shifts.overlapWarningTitle}>
              {t.shifts.overlapWarningBody}
            </Alert>
          )}

          <Input
            label={t.shifts.volunteerNameLabel}
            value={volunteerName}
            onChange={(e) => setVolunteerName(e.target.value)}
            required
          />
          <Input
            label={t.shifts.volunteerEmailLabel}
            type="email"
            value={volunteerEmail}
            onChange={(e) => {
              setVolunteerEmail(e.target.value);
              setOverlapDetected(false);
            }}
            required
          />
          <div className={styles.fieldRow}>
            <Input
              label={t.shifts.volunteerPhoneLabel}
              value={volunteerPhone}
              onChange={(e) => setVolunteerPhone(e.target.value)}
            />
            <Input
              label={t.shifts.volunteerAffiliationLabel}
              value={clubTeamAffiliation}
              onChange={(e) => setClubTeamAffiliation(e.target.value)}
              placeholder={t.shifts.volunteerAffiliationPlaceholder}
            />
          </div>

          <Inline justify="end" gap={2}>
            <Button type="button" variant="secondary" onClick={onClose}>
              {t.actions.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={assignMutation.isPending}
            >
              {overlapDetected
                ? t.shifts.allowOverlapAction
                : t.shifts.assignVolunteerBtn}
            </Button>
          </Inline>
        </Stack>
      </form>
    </Modal>
  );
}
