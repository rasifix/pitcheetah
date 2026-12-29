import { useState } from 'react';
import {
  FIELD_MAX_LENGTH,
  isValidEmail,
  isValidPersonName,
  isValidPhoneNumber,
} from '@pitcheetah/shared/domain/validation';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Button, Input, Modal, Stack } from '../../components/ui';
import type { ApiRegistrationDto } from '../../api/types';
import type { CoachUpdatePatch } from './types';

export function CoachModal({
  reg,
  busy,
  error,
  onSave,
  onClose,
}: {
  reg: ApiRegistrationDto;
  busy: boolean;
  error: string | null;
  onSave: (patch: CoachUpdatePatch) => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [eCoachName, setECoachName] = useState(reg.trainerName);
  const [eCoachEmail, setECoachEmail] = useState(reg.trainerEmail);
  const [eCoachPhone, setECoachPhone] = useState(reg.trainerPhone);

  const isDirty =
    eCoachName.trim() !== reg.trainerName ||
    eCoachEmail.trim() !== reg.trainerEmail ||
    eCoachPhone.trim() !== reg.trainerPhone;
  const isValid =
    eCoachName.trim().length >= 2 &&
    isValidPersonName(eCoachName, FIELD_MAX_LENGTH.fullName) &&
    isValidEmail(eCoachEmail) &&
    eCoachPhone.trim().length >= 5 &&
    isValidPhoneNumber(eCoachPhone, FIELD_MAX_LENGTH.phone);

  return (
    <Modal
      busy={busy}
      open
      title={t.roles.teamResponsible}
      closeLabel={t.actions.close}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" disabled={busy} onClick={onClose}>
            {t.actions.cancel}
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={busy}
            disabled={!isValid || !isDirty || busy}
            onClick={() =>
              onSave({
                trainerName: eCoachName.trim(),
                trainerEmail: eCoachEmail.trim(),
                trainerPhone: eCoachPhone.trim(),
              })
            }
          >
            {t.trainerPortal.saveResponsibleBtn}
          </Button>
        </>
      }
    >
      {error && <Alert tone="danger">{error}</Alert>}
      <Stack gap={3}>
        <Input
          label={t.registration.teamResponsibleNameLabel}
          maxLength={FIELD_MAX_LENGTH.fullName}
          value={eCoachName}
          onChange={(e) => setECoachName(e.target.value)}
          required
        />
        <Input
          type="email"
          label={t.registration.teamResponsibleEmailLabel}
          maxLength={FIELD_MAX_LENGTH.email}
          value={eCoachEmail}
          onChange={(e) => setECoachEmail(e.target.value)}
          required
        />
        <Input
          type="tel"
          label={t.registration.teamResponsiblePhoneLabel}
          maxLength={FIELD_MAX_LENGTH.phone}
          value={eCoachPhone}
          onChange={(e) => setECoachPhone(e.target.value)}
          required
        />
      </Stack>
    </Modal>
  );
}
