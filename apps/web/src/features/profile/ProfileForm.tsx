import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  FIELD_MAX_LENGTH,
  isValidClubOrTeamName,
  isValidPersonName,
  isValidPhoneNumber,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import { useUpdateProfile } from '../../api/queries';
import { SwissClubAutocomplete } from '../../components/domain/SwissClubAutocomplete';
import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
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

export interface ProfileFormInitial {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  defaultClubName: string;
  defaultClubSfvClubNumber: string;
}

export function ProfileForm({ initial }: { initial: ProfileFormInitial }) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const updateProfile = useUpdateProfile();
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState(initial.firstName);
  const [lastName, setLastName] = useState(initial.lastName);
  const [phone, setPhone] = useState(initial.phone);
  const [defaultClubName, setDefaultClubName] = useState(
    initial.defaultClubName,
  );
  const [defaultClubSfvClubNumber, setDefaultClubSfvClubNumber] = useState(
    initial.defaultClubSfvClubNumber,
  );
  const [saved, setSaved] = useState(false);

  const startEdit = () => {
    setFirstName(initial.firstName);
    setLastName(initial.lastName);
    setPhone(initial.phone);
    setDefaultClubName(initial.defaultClubName);
    setDefaultClubSfvClubNumber(initial.defaultClubSfvClubNumber);
    setSaved(false);
    setEditing(true);
  };

  const cancelEdit = () => {
    setFirstName(initial.firstName);
    setLastName(initial.lastName);
    setPhone(initial.phone);
    setDefaultClubName(initial.defaultClubName);
    setDefaultClubSfvClubNumber(initial.defaultClubSfvClubNumber);
    setEditing(false);
  };

  const isValid =
    isValidPersonName(firstName, FIELD_MAX_LENGTH.personNamePart) &&
    isValidPersonName(lastName, FIELD_MAX_LENGTH.personNamePart) &&
    (!phone.trim() || isValidPhoneNumber(phone, FIELD_MAX_LENGTH.phone)) &&
    (!defaultClubName.trim() ||
      isValidClubOrTeamName(defaultClubName, FIELD_MAX_LENGTH.clubName));

  const isDirty =
    firstName.trim() !== initial.firstName ||
    lastName.trim() !== initial.lastName ||
    phone.trim() !== initial.phone ||
    defaultClubName.trim() !== initial.defaultClubName;
  const clubNumberChanged =
    defaultClubSfvClubNumber !== initial.defaultClubSfvClubNumber;
  const profileIsDirty = isDirty || clubNumberChanged;

  const markDirty = () => {
    if (saved) setSaved(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isValid || !profileIsDirty || updateProfile.isPending) return;
    setSaved(false);
    updateProfile.mutate(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        defaultClubName: defaultClubName.trim(),
        defaultClubSfvClubNumber,
      },
      {
        onSuccess: () => {
          setSaved(true);
          setEditing(false);
          notifySuccess(t.profile.profileSaved);
        },
      },
    );
  };

  if (!editing) {
    const summaryItems = [
      { label: t.fields.firstName, value: initial.firstName },
      { label: t.fields.lastName, value: initial.lastName },
      { label: t.fields.emailAddress, value: initial.email },
      { label: t.fields.phone, value: initial.phone || '—' },
      { label: t.fields.defaultClub, value: initial.defaultClubName || '—' },
    ];
    return (
      <Card>
        <CardHeader>
          <Inline gap={2} wrap align="center">
            <Text as="h2" size="base" weight="bold">
              {t.profile.editHeading}
            </Text>
            {saved && <Badge tone="success">{t.profile.profileSaved}</Badge>}
          </Inline>
          <Button variant="secondary" size="sm" onClick={startEdit}>
            {t.actions.edit}
          </Button>
        </CardHeader>
        <CardBody>
          <Grid columns={2} gap={4}>
            {summaryItems.map((item) => (
              <Stack key={item.label} gap={1}>
                <Text size="xs" weight="semibold" tone="muted">
                  {item.label}
                </Text>
                <Text size="sm" weight="semibold">
                  {item.value}
                </Text>
              </Stack>
            ))}
          </Grid>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <Text as="h2" size="base" weight="bold">
            {t.profile.editHeading}
          </Text>
        </CardHeader>
        <CardBody>
          <Stack gap={4}>
            {updateProfile.error && (
              <Alert tone="danger">
                {updateProfile.error instanceof HttpApiError
                  ? updateProfile.error.message
                  : t.profile.profileSaveFailed}
              </Alert>
            )}
            <Grid columns={2} gap={4}>
              <Input
                label={t.fields.firstName}
                maxLength={FIELD_MAX_LENGTH.personNamePart}
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  markDirty();
                }}
                required
              />
              <Input
                label={t.fields.lastName}
                maxLength={FIELD_MAX_LENGTH.personNamePart}
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  markDirty();
                }}
                required
              />
              <Input
                label={t.fields.emailAddress}
                type="email"
                value={initial.email}
                disabled
              />
              <Input
                label={t.fields.phone}
                type="tel"
                maxLength={FIELD_MAX_LENGTH.phone}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  markDirty();
                }}
                placeholder="+41 79 123 45 67"
              />
              <SwissClubAutocomplete
                label={t.fields.defaultClub}
                maxLength={FIELD_MAX_LENGTH.clubName}
                value={defaultClubName}
                onChange={(value) => {
                  setDefaultClubName(value);
                  setDefaultClubSfvClubNumber('');
                  markDirty();
                }}
                onSelect={(club: SwissClub) => {
                  setDefaultClubSfvClubNumber(club.sfvClubNumber);
                  markDirty();
                }}
                optionLabel={(club) =>
                  t.club.suggestionDetails
                    .replace('{number}', club.sfvClubNumber)
                    .replace(
                      '{association}',
                      t.regionalAssociations[club.regionalAssociation],
                    )
                }
              />
            </Grid>
          </Stack>
        </CardBody>
        <CardFooter>
          <Inline gap={2} justify="end">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={updateProfile.isPending}
              onClick={cancelEdit}
            >
              {t.actions.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={updateProfile.isPending}
              disabled={!isValid || !profileIsDirty || updateProfile.isPending}
            >
              {t.profile.saveProfileBtn}
            </Button>
          </Inline>
        </CardFooter>
      </form>
    </Card>
  );
}
