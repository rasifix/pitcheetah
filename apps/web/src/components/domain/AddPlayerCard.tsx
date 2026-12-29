import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Grid,
  Inline,
  Input,
  Stack,
  Text,
} from '../ui';
import {
  isValidPlayerDraft,
  parseJerseyNumber,
  type PlayerRowPatch,
} from './playerRoster';

export interface AddPlayerSubmitConfig {
  label: string;
  isPending?: boolean;
  error?: string | null;
  onAdd: (player: PlayerRowPatch, onDone: () => void) => void;
}

export function AddPlayerCard({
  count,
  submit,
  heading,
  extra,
  testId,
}: {
  count: number;
  submit: AddPlayerSubmitConfig;
  heading?: string;
  extra?: ReactNode;
  testId?: string;
}) {
  const { t } = useI18n();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('');

  const clear = () => {
    setFirstName('');
    setLastName('');
    setDateOfBirth('');
    setJerseyNumber('');
  };

  const canSubmit = isValidPlayerDraft({
    firstName,
    lastName,
    dateOfBirth,
    jerseyNumber,
    allowEmptyJersey: true,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit || submit.isPending) return;
    submit.onAdd(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        dateOfBirth: dateOfBirth.trim(),
        jerseyNumber: parseJerseyNumber(jerseyNumber, count + 1),
      },
      clear,
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card tone="subtle" data-testid={testId}>
        <CardBody compact>
          <Stack gap={3}>
            <Text size="sm" weight="bold">
              {heading ?? t.trainerWorkspace.addSquadPlayerBtn}
            </Text>
            {submit.error && <Alert tone="danger">{submit.error}</Alert>}
            <Grid columns={4} gap={2}>
              <Input
                size="sm"
                label={t.fields.firstName}
                maxLength={FIELD_MAX_LENGTH.playerNamePart}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Lina"
                required
              />
              <Input
                size="sm"
                label={t.fields.lastName}
                maxLength={FIELD_MAX_LENGTH.playerNamePart}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Moser"
                required
              />
              <Input
                size="sm"
                type="date"
                label={t.fields.dateOfBirth}
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                required
              />
              <Input
                size="sm"
                type="number"
                min={1}
                max={99}
                label={t.fields.jerseyNumber}
                value={jerseyNumber}
                onChange={(e) => setJerseyNumber(e.target.value)}
                placeholder={String(count + 1)}
              />
            </Grid>
            {extra}
            <Inline justify="end">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={submit.isPending}
                disabled={!canSubmit || submit.isPending}
              >
                {submit.label}
              </Button>
            </Inline>
          </Stack>
        </CardBody>
      </Card>
    </form>
  );
}
