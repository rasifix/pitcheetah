import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isPasswordPolicyValid } from '@pitcheetah/shared/domain/password';
import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
import {
  FIELD_MAX_LENGTH,
  isValidClubOrTeamName,
  isValidEmail,
  isValidPersonName,
  isValidPhoneNumber,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import { useCreateUser } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardFooter,
  Container,
  Grid,
  Inline,
  Input,
  PageHeader,
  Stack,
  Text,
} from '../../components/ui';
import { AccountBenefits } from './AccountBenefits';
import { PasswordFields } from './PasswordFields';
import { RegisterClubContactFields } from './RegisterClubContactFields';

export function RegisterForm({
  redirectTo,
  loginHref,
  pilotInvitationToken,
}: {
  redirectTo: string;
  loginHref: string;
  pilotInvitationToken?: string;
}) {
  const { t } = useI18n();
  const createUser = useCreateUser();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [defaultClubName, setDefaultClubName] = useState('');
  const [defaultClubSfvClubNumber, setDefaultClubSfvClubNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const passwordContext = { firstName, lastName, email };
  const canSubmit = Boolean(
    isValidPersonName(firstName) &&
      isValidPersonName(lastName) &&
      (!defaultClubName.trim() || isValidClubOrTeamName(defaultClubName)) &&
      (!phone.trim() || isValidPhoneNumber(phone)) &&
      isValidEmail(email) &&
      isPasswordPolicyValid(password, passwordContext),
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isPasswordPolicyValid(password, passwordContext)) {
      setError(t.auth.passwordPolicyError);
      return;
    }

    try {
      await createUser.mutateAsync({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        defaultClubName: defaultClubName.trim() || undefined,
        defaultClubSfvClubNumber: defaultClubSfvClubNumber || undefined,
        ...(pilotInvitationToken ? { pilotInvitationToken } : {}),
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err instanceof HttpApiError ? err.message : t.auth.emailExists,
      );
    }
  };

  return (
    <Container size="md">
      <Stack gap={6}>
        <PageHeader
          breadcrumbs={[
            { to: '/', label: t.common.allTournaments },
            { label: t.auth.registerBreadcrumb },
          ]}
          title={t.actions.signUp}
          subtitle={t.auth.registerSubtitle}
        />

        <Card>
          <form onSubmit={handleSubmit}>
            <CardBody>
              <Stack gap={4}>
                {error && <Alert tone="danger">{error}</Alert>}

                <Stack gap={2}>
                  <Grid columns={2} gap={4}>
                    <Input
                      label={t.fields.firstName}
                      autoComplete="given-name"
                      placeholder={t.auth.firstNamePlaceholder}
                      maxLength={FIELD_MAX_LENGTH.personNamePart}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                    <Input
                      label={t.fields.lastName}
                      autoComplete="family-name"
                      placeholder={t.auth.lastNamePlaceholder}
                      maxLength={FIELD_MAX_LENGTH.personNamePart}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </Grid>
                  <Text size="xs" tone="muted">
                    {t.auth.personalNameHint}
                  </Text>
                </Stack>

                <Input
                  label={t.fields.email}
                  type="email"
                  autoComplete="email"
                  maxLength={FIELD_MAX_LENGTH.email}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <RegisterClubContactFields
                  defaultClubName={defaultClubName}
                  onClubNameChange={(value) => {
                    setDefaultClubName(value);
                    setDefaultClubSfvClubNumber('');
                  }}
                  onClubSelected={(club: SwissClub) =>
                    setDefaultClubSfvClubNumber(club.sfvClubNumber)
                  }
                  phone={phone}
                  onPhoneChange={setPhone}
                />

                <PasswordFields
                  password={password}
                  onPasswordChange={setPassword}
                  context={passwordContext}
                />

                <Inline justify="between" align="center" wrap gap={3}>
                  <Text size="xs" tone="muted">
                    {t.auth.verificationEmailNote}
                  </Text>
                  <Button
                    type="submit"
                    variant="primary"
                    loading={createUser.isPending}
                    disabled={!canSubmit}
                  >
                    {createUser.isPending
                      ? t.auth.pendingBtn
                      : t.actions.signUp}
                  </Button>
                </Inline>
              </Stack>
            </CardBody>
          </form>

          <CardFooter>
            <Inline justify="between" align="center" wrap gap={3}>
              <Text size="sm" tone="muted">
                {t.auth.hasAccountPrompt}
              </Text>
              <Link to={loginHref}>
                <Button variant="ghost" size="sm">
                  {t.auth.goToLoginLink}
                </Button>
              </Link>
            </Inline>
          </CardFooter>
        </Card>

        <AccountBenefits />
      </Stack>
    </Container>
  );
}
