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
} from '../../components/ui';

export interface ProfileFormInitial {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  defaultClubName: string;
}

export function ProfileForm({ initial }: { initial: ProfileFormInitial }) {
  const { s2 } = useI18n();
  const profile = s2.profile;
  const updateProfile = useUpdateProfile();
  const [firstName, setFirstName] = useState(initial.firstName);
  const [lastName, setLastName] = useState(initial.lastName);
  const [phone, setPhone] = useState(initial.phone);
  const [defaultClubName, setDefaultClubName] = useState(
    initial.defaultClubName,
  );
  const [saved, setSaved] = useState(false);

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

  const markDirty = () => {
    if (saved) setSaved(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isValid || !isDirty || updateProfile.isPending) return;
    setSaved(false);
    updateProfile.mutate(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        defaultClubName: defaultClubName.trim(),
      },
      { onSuccess: () => setSaved(true) },
    );
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <Text as="h2" size="base" weight="bold">
            {profile.editHeading}
          </Text>
        </CardHeader>
        <CardBody>
          <Stack gap={4}>
            {updateProfile.error && (
              <Alert tone="danger">
                {updateProfile.error instanceof HttpApiError
                  ? updateProfile.error.message
                  : profile.profileSaveFailed}
              </Alert>
            )}
            <Grid columns={2} gap={4}>
              <Input
                label={profile.firstName}
                maxLength={FIELD_MAX_LENGTH.personNamePart}
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  markDirty();
                }}
                required
              />
              <Input
                label={profile.lastName}
                maxLength={FIELD_MAX_LENGTH.personNamePart}
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  markDirty();
                }}
                required
              />
              <Input
                label={profile.email}
                type="email"
                value={initial.email}
                disabled
              />
              <Input
                label={profile.phone}
                type="tel"
                maxLength={FIELD_MAX_LENGTH.phone}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  markDirty();
                }}
                placeholder="+41 79 123 45 67"
              />
              <Input
                label={profile.defaultClub}
                maxLength={FIELD_MAX_LENGTH.clubName}
                value={defaultClubName}
                onChange={(e) => {
                  setDefaultClubName(e.target.value);
                  markDirty();
                }}
              />
            </Grid>
          </Stack>
        </CardBody>
        <CardFooter>
          <Inline justify="between">
            {saved ? (
              <Badge tone="success">{profile.profileSaved}</Badge>
            ) : (
              <span />
            )}
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={updateProfile.isPending}
              disabled={!isValid || !isDirty || updateProfile.isPending}
            >
              {profile.saveProfileBtn}
            </Button>
          </Inline>
        </CardFooter>
      </form>
    </Card>
  );
}
