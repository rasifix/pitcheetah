import { useState } from 'react';
import { formatFullTeamName } from '@pitcheetah/shared/domain/sfv';
import {
  FIELD_MAX_LENGTH,
  isValidClubOrTeamName,
  isValidEmail,
  isValidPersonName,
  isValidPhoneNumber,
} from '@pitcheetah/shared/domain/validation';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Grid,
  Input,
  Modal,
  Select,
  Stack,
  Text,
} from '../../components/ui';
import type { Management } from './useTournamentManagement';

export type ManualStatus = 'CONFIRMED' | 'PAID' | 'PENDING' | 'WAITLISTED';

export function ManualRegistrationModal({
  addManualReg,
  isFull,
  capacityFullMsg,
  handleApiError,
  manualOpen,
  setManualOpen,
  mStatus,
  setMStatus,
}: Pick<
  Management,
  'addManualReg' | 'isFull' | 'capacityFullMsg' | 'handleApiError'
> & {
  manualOpen: boolean;
  setManualOpen: (open: boolean) => void;
  mStatus: ManualStatus;
  setMStatus: (status: ManualStatus) => void;
}) {
  const { t } = useI18n();
  const [mTeamName, setMTeamName] = useState('');
  const [mClubName, setMClubName] = useState('');
  const [mTrainerName, setMTrainerName] = useState('');
  const [mTrainerEmail, setMTrainerEmail] = useState('');
  const [mTrainerPhone, setMTrainerPhone] = useState('');
  return (
    <Modal busy={addManualReg.isPending}
      open={manualOpen}
      title={t.organizer.addTeamManualBtn}
      closeLabel={t.actions.close}
      onClose={() => setManualOpen(false)}
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            disabled={addManualReg.isPending}
            onClick={() => setManualOpen(false)}
          >
            {t.actions.close}
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={addManualReg.isPending}
            disabled={
              !isValidClubOrTeamName(mClubName, FIELD_MAX_LENGTH.clubName) ||
              (mTeamName.trim() !== '' &&
                !isValidClubOrTeamName(mTeamName, FIELD_MAX_LENGTH.teamSuffix)) ||
              mTrainerName.trim().length < 2 ||
              !isValidPersonName(mTrainerName, FIELD_MAX_LENGTH.fullName) ||
              !isValidEmail(mTrainerEmail) ||
              mTrainerPhone.trim().length < 5 ||
              !isValidPhoneNumber(mTrainerPhone, FIELD_MAX_LENGTH.phone)
            }
            onClick={() => {
              addManualReg.mutate(
                {
                  clubName: mClubName.trim(),
                  teamSuffix: mTeamName.trim() || undefined,
                  trainerName: mTrainerName.trim(),
                  trainerEmail: mTrainerEmail.trim(),
                  trainerPhone: mTrainerPhone.trim(),
                  status: mStatus,
                },
                {
                  onSuccess: () => {
                    setMTeamName('');
                    setMClubName('');
                    setMTrainerName('');
                    setMTrainerEmail('');
                    setMTrainerPhone('');
                    setManualOpen(false);
                  },
                  onError: handleApiError,
                },
              );
            }}
          >
            {t.organizer.addManualTeamSubmitBtn}
          </Button>
        </>
      }
    >
      {addManualReg.error && <Alert tone="danger">{addManualReg.error.message}</Alert>}
      <Stack gap={3}>
        <Grid columns={2} gap={3}>
          <Input
            label={t.fields.club}
            maxLength={FIELD_MAX_LENGTH.clubName}
            value={mClubName}
            onChange={(e) => setMClubName(e.target.value)}
            placeholder="FC Muster"
            required
          />
          <Input
            label={t.fields.teamSuffix}
            maxLength={FIELD_MAX_LENGTH.teamSuffix}
            value={mTeamName}
            onChange={(e) => setMTeamName(e.target.value)}
            placeholder={t.fields.teamSuffixPlaceholder}
          />
        </Grid>
        {mClubName.trim() && (
          <Text size="xs" tone="muted">
            {t.registration.fullTeamNameLabel}:{' '}
            <strong>{formatFullTeamName(mClubName, mTeamName)}</strong>
          </Text>
        )}
        <Grid columns={3} gap={3}>
          <Input
            label={t.registration.teamResponsibleNameLabel}
            maxLength={FIELD_MAX_LENGTH.fullName}
            value={mTrainerName}
            onChange={(e) => setMTrainerName(e.target.value)}
            required
          />
          <Input
            label={t.registration.teamResponsibleEmailLabel}
            type="email"
            maxLength={FIELD_MAX_LENGTH.email}
            value={mTrainerEmail}
            onChange={(e) => setMTrainerEmail(e.target.value)}
            required
          />
          <Input
            label={t.registration.teamResponsiblePhoneLabel}
            type="tel"
            maxLength={FIELD_MAX_LENGTH.phone}
            value={mTrainerPhone}
            onChange={(e) => setMTrainerPhone(e.target.value)}
            placeholder="+41 79 123 45 67"
            required
          />
        </Grid>
        {isFull && <Alert tone="warning">{capacityFullMsg}</Alert>}
        <Select
          label={t.trainerPortal.statusLabel}
          value={
            isFull && (mStatus === 'CONFIRMED' || mStatus === 'PAID')
              ? 'WAITLISTED'
              : mStatus
          }
          onChange={(e) =>
            setMStatus(
              e.target.value as 'CONFIRMED' | 'PAID' | 'PENDING' | 'WAITLISTED',
            )
          }
        >
          <option value="PENDING">{t.registrationStatuses.PENDING}</option>
          <option value="WAITLISTED">{t.registrationStatuses.WAITLISTED}</option>
          <option value="CONFIRMED" disabled={isFull}>
            {t.registrationStatuses.CONFIRMED}
          </option>
          <option value="PAID" disabled={isFull}>
            {t.registrationStatuses.PAID}
          </option>
        </Select>
      </Stack>
    </Modal>
  );
}
