import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Link,
  Navigate,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { isPasswordPolicyValid } from '@pitcheetah/shared/domain/password';
import {
  FIELD_MAX_LENGTH,
  isValidClubOrTeamName,
  isValidEmail,
  isValidPersonName,
  isValidPhoneNumber,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../api/client';
import { useCreateUser, useCurrentUser } from '../api/queries';
import {
  AccountBenefits,
  buildAuthPath,
  PasswordFields,
  resolveSafeRedirect,
} from '../features/auth';
import { useI18n } from '../i18n/I18nContext';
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
} from '../components/ui';

export function RegisterPage() {
  const { t, s2 } = useI18n();
  const a = t.auth;
  const { data: user, isLoading } = useCurrentUser();
  const createUser = useCreateUser();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const pilotInvitationToken = searchParams.get('pilotInvitationToken') ?? undefined;
  const redirectTo = resolveSafeRedirect(rawRedirect, '/trainer');
  const loginHref = buildAuthPath('/login', rawRedirect);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [defaultClubName, setDefaultClubName] = useState('');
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

  if (!isLoading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isPasswordPolicyValid(password, passwordContext)) {
      setError(a.passwordPolicyError);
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
        ...(pilotInvitationToken ? { pilotInvitationToken } : {}),
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err instanceof HttpApiError ? err.message : s2.organizer.emailExists,
      );
    }
  };

  return (
    <Container size="md">
      <Stack gap={6}>
        <PageHeader
          eyebrow={a.eyebrow}
          title={a.registerTitle}
          subtitle={a.registerSubtitle}
        />

        <Card>
          <form onSubmit={handleSubmit}>
            <CardBody>
              <Stack gap={4}>
                {error && <Alert tone="danger">{error}</Alert>}

                <Stack gap={2}>
                  <Grid columns={2} gap={4}>
                    <Input
                      label={a.firstNameLabel}
                      autoComplete="given-name"
                      placeholder={a.firstNamePlaceholder}
                      maxLength={FIELD_MAX_LENGTH.personNamePart}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                    <Input
                      label={a.lastNameLabel}
                      autoComplete="family-name"
                      placeholder={a.lastNamePlaceholder}
                      maxLength={FIELD_MAX_LENGTH.personNamePart}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </Grid>
                  <Text size="xs" tone="muted">
                    {a.personalNameHint}
                  </Text>
                </Stack>

                <Input
                  label={s2.organizer.emailLabel}
                  type="email"
                  autoComplete="email"
                  maxLength={FIELD_MAX_LENGTH.email}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <Grid columns={2} gap={4}>
                  <Input
                    label={a.defaultClubLabel}
                    maxLength={FIELD_MAX_LENGTH.clubName}
                    value={defaultClubName}
                    onChange={(e) => setDefaultClubName(e.target.value)}
                    placeholder="z.B. FC Herzogenbuchsee"
                  />
                  <Input
                    label={a.phoneOptionalLabel}
                    type="tel"
                    autoComplete="tel"
                    maxLength={FIELD_MAX_LENGTH.phone}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+41 79 000 00 00"
                  />
                </Grid>

                <PasswordFields
                  password={password}
                  onPasswordChange={setPassword}
                  context={passwordContext}
                />

                <Inline justify="between" align="center" wrap gap={3}>
                  <Text size="xs" tone="muted">
                    {a.verificationEmailNote}
                  </Text>
                  <Button
                    type="submit"
                    variant="primary"
                    loading={createUser.isPending} disabled={!canSubmit}
                  >
                    {createUser.isPending
                      ? a.pendingBtn
                      : s2.organizer.signUpBtn}
                  </Button>
                </Inline>
              </Stack>
            </CardBody>
          </form>

          <CardFooter>
            <Inline justify="between" align="center" wrap gap={3}>
              <Text size="sm" tone="muted">
                {a.hasAccountPrompt}
              </Text>
              <Link to={loginHref}>
                <Button variant="ghost" size="sm">
                  {a.goToLoginLink}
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
