import { useState } from 'react';
import { formatFullTeamName } from '@pitcheetah/shared/domain/sfv';
import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
import {
  FIELD_MAX_LENGTH,
  isValidClubOrTeamName,
  isValidEmail,
  isValidPersonName,
  isValidPhoneNumber,
} from '@pitcheetah/shared/domain/validation';
import { SwissClubAutocomplete } from '../../components/domain/SwissClubAutocomplete';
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
import type { ManualRegistrationActions } from './types';

export type ManualStatus = 'CONFIRMED' | 'PAID' | 'PENDING' | 'WAITLISTED';

export function ManualRegistrationModal({
  isFull,
  capacityFullMsg,
  manualAdd,
  onClose,
}: {
  isFull: boolean;
  capacityFullMsg: string;
  manualAdd: ManualRegistrationActions;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [mTeamName, setMTeamName] = useState('');
  const [mClubName, setMClubName] = useState('');
  const [mTrainerName, setMTrainerName] = useState('');
  const [mTrainerEmail, setMTrainerEmail] = useState('');
  const [mTrainerPhone, setMTrainerPhone] = useState('');
  const [mStatus, setMStatus] = useState<ManualStatus>(
    isFull ? 'WAITLISTED' : 'PENDING',
  );

  return (
    <Modal
      busy={manualAdd.isPending}
      open
      title={t.organizer.addTeamManualBtn}
      closeLabel={t.actions.close}
      onClose={onClose}
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            disabled={manualAdd.isPending}
            onClick={onClose}
          >
            {t.actions.cancel}
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={manualAdd.isPending}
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
              manualAdd.onAdd(
                {
                  clubName: mClubName.trim(),
                  teamSuffix: mTeamName.trim() || undefined,
                  trainerName: mTrainerName.trim(),
                  trainerEmail: mTrainerEmail.trim(),
                  trainerPhone: mTrainerPhone.trim(),
                  status: mStatus,
                },
                onClose,
              );
            }}
          >
            {t.organizer.addManualTeamSubmitBtn}
          </Button>
        </>
      }
    >
      {manualAdd.error && <Alert tone="danger">{manualAdd.error}</Alert>}
      <Stack gap={3}>
        <Grid columns={2} gap={3}>
          <SwissClubAutocomplete
            label={t.fields.club}
            maxLength={FIELD_MAX_LENGTH.clubName}
            value={mClubName}
            onChange={setMClubName}
            onSelect={(club: SwissClub) => setMClubName(club.name)}
            optionLabel={(club) =>
              t.club.suggestionDetails
                .replace('{number}', club.sfvClubNumber)
                .replace(
                  '{association}',
                  t.regionalAssociations[club.regionalAssociation],
                )
            }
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
          onChange={(e) => setMStatus(e.target.value as ManualStatus)}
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
