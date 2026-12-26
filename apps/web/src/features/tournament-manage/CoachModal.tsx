import { useState } from 'react';
import {
  FIELD_MAX_LENGTH,
  isValidEmail,
  isValidPersonName,
  isValidPhoneNumber,
} from '@pitcheetah/shared/domain/validation';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Button, Input, Modal, Stack } from '../../components/ui';
import type { Management } from './useTournamentManagement';
import type { ApiRegistrationDto } from '../../api/types';

export function CoachModal({
  updateReg,
  handleApiError,
  reg,
  onClose,
}: Pick<Management, 'updateReg' | 'handleApiError'> & {
  reg: ApiRegistrationDto;
  onClose: () => void;
}) {
  const { t, s2 } = useI18n();
  const [eCoachName, setECoachName] = useState(reg.trainerName);
  const [eCoachEmail, setECoachEmail] = useState(reg.trainerEmail);
  const [eCoachPhone, setECoachPhone] = useState(reg.trainerPhone);
  const editCoachRegId = reg.id;
  return (
    <Modal busy={updateReg.isPending}
      open
      title={s2.trainerPortal.teamResponsibleHeading}
      closeLabel={t.common.close}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" disabled={updateReg.isPending} onClick={onClose}>
            {t.common.close}
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={updateReg.isPending}
            disabled={
              eCoachName.trim().length < 2 ||
              !isValidPersonName(eCoachName, FIELD_MAX_LENGTH.fullName) ||
              !isValidEmail(eCoachEmail) ||
              eCoachPhone.trim().length < 5 ||
              !isValidPhoneNumber(eCoachPhone, FIELD_MAX_LENGTH.phone)
            }
            onClick={() => {
              if (!editCoachRegId) return;
              updateReg.mutate(
                {
                  registrationId: editCoachRegId,
                  patch: {
                    trainerName: eCoachName.trim(),
                    trainerEmail: eCoachEmail.trim(),
                    trainerPhone: eCoachPhone.trim(),
                  },
                },
                {
                  onSuccess: onClose,
                  onError: handleApiError,
                },
              );
            }}
          >
            {s2.trainerPortal.saveResponsibleBtn}
          </Button>
        </>
      }
    >
      {updateReg.error && <Alert tone="danger">{updateReg.error.message}</Alert>}
      <Stack gap={3}>
        <Input
          label={s2.registration.teamResponsibleNameLabel}
          maxLength={FIELD_MAX_LENGTH.fullName}
          value={eCoachName}
          onChange={(e) => setECoachName(e.target.value)}
          required
        />
        <Input
          type="email"
          label={s2.registration.teamResponsibleEmailLabel}
          maxLength={FIELD_MAX_LENGTH.email}
          value={eCoachEmail}
          onChange={(e) => setECoachEmail(e.target.value)}
          required
        />
        <Input
          type="tel"
          label={s2.registration.teamResponsiblePhoneLabel}
          maxLength={FIELD_MAX_LENGTH.phone}
          value={eCoachPhone}
          onChange={(e) => setECoachPhone(e.target.value)}
          required
        />
      </Stack>
    </Modal>
  );
}
