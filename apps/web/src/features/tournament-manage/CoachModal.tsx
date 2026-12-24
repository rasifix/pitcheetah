import { useState } from 'react';
import { isValidEmail } from '@pitcheetah/shared/domain/validation';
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
            loading={updateReg.isPending} disabled={!eCoachName.trim() || !isValidEmail(eCoachEmail) || !eCoachPhone.trim()}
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
          value={eCoachName}
          onChange={(e) => setECoachName(e.target.value)}
          required
        />
        <Input
          type="email"
          label={s2.registration.teamResponsibleEmailLabel}
          value={eCoachEmail}
          onChange={(e) => setECoachEmail(e.target.value)}
          required
        />
        <Input
          type="tel"
          label={s2.registration.teamResponsiblePhoneLabel}
          value={eCoachPhone}
          onChange={(e) => setECoachPhone(e.target.value)}
          required
        />
      </Stack>
    </Modal>
  );
}
