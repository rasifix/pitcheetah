import { useState } from 'react';
import type { FormEvent } from 'react';
import { isPasswordPolicyValid } from '@pitcheetah/shared/domain/password';
import {
  FIELD_MAX_LENGTH,
  isValidPersonName,
  isValidPhoneNumber,
} from '@pitcheetah/shared/domain/validation';
import { useI18n } from '../../i18n/I18nContext';
import { Button, Grid, Inline, Input, Stack, Text } from '../../components/ui';
import { PasswordFields } from './PasswordFields';

export interface InvitationSignupValues {
  firstName: string;
  lastName: string;
  phone?: string;
  password: string;
}

export interface InvitationSignupFormProps {
  email: string;
  busy: boolean;
  onValidationError: (message: string | null) => void;
  onSubmit: (values: InvitationSignupValues) => void;
}

export function InvitationSignupForm({
  email,
  busy,
  onValidationError,
  onSubmit,
}: InvitationSignupFormProps) {
  const { t } = useI18n();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const passwordContext = { firstName, lastName, email };
  const canSubmit = Boolean(
    isValidPersonName(firstName) &&
      isValidPersonName(lastName) &&
      (!phone.trim() || isValidPhoneNumber(phone)) &&
      isPasswordPolicyValid(password, passwordContext),
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onValidationError(null);
    if (!canSubmit) {
      onValidationError(t.auth.passwordPolicyError);
      return;
    }
    onSubmit({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim() || undefined,
      password,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap={4}>
        <Text size="sm" tone="muted">
          Für diese E-Mail-Adresse besteht noch kein Pitcheetah-Konto. Erstelle
          jetzt dein Konto — deine E-Mail wird durch die Einladung direkt
          bestätigt.
        </Text>

        <Input label="Eingeladene E-Mail-Adresse" value={email} disabled />

        <Stack gap={2}>
          <Grid columns={2} gap={3}>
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
          label={t.auth.phoneOptionalLabel}
          maxLength={FIELD_MAX_LENGTH.phone}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+41 79 000 00 00"
        />

        <PasswordFields
          password={password}
          onPasswordChange={setPassword}
          context={passwordContext}
        />

        <Inline justify="end">
          <Button type="submit" variant="primary" loading={busy} disabled={!canSubmit}>
            {busy
              ? 'Konto wird erstellt…'
              : 'Konto erstellen & Einladung annehmen'}
          </Button>
        </Inline>
      </Stack>
    </form>
  );
}

export interface InvitationLoginFormProps {
  email: string;
  busy: boolean;
  onSubmit: (password: string) => void;
}

export function InvitationLoginForm({
  email,
  busy,
  onSubmit,
}: InvitationLoginFormProps) {
  const [password, setPassword] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(password);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap={4}>
        <Text size="sm" tone="muted">
          Für <strong>{email}</strong> besteht bereits ein Pitcheetah-Konto.
          Melde dich an, um die Einladung anzunehmen.
        </Text>

        <Input label="E-Mail-Adresse" value={email} disabled />

        <Input
          label="Passwort"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Inline justify="end">
          <Button
            type="submit"
            variant="primary"
            loading={busy} disabled={password.length === 0}
          >
            {busy ? 'Wird angemeldet…' : 'Anmelden & Einladung annehmen'}
          </Button>
        </Inline>
      </Stack>
    </form>
  );
}
