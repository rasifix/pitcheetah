import { useState } from 'react';
import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import { useI18n } from '../../i18n/I18nContext';
import { Grid, Input } from '../../components/ui';

export interface PlayerDraftFields {
  playerFirstName: string;
  setPlayerFirstName: (value: string) => void;
  playerLastName: string;
  setPlayerLastName: (value: string) => void;
  playerDob: string;
  setPlayerDob: (value: string) => void;
  playerJersey: string;
  setPlayerJersey: (value: string) => void;
  clear: () => void;
}

export function usePlayerFields(): PlayerDraftFields {
  const [playerFirstName, setPlayerFirstName] = useState('');
  const [playerLastName, setPlayerLastName] = useState('');
  const [playerDob, setPlayerDob] = useState('');
  const [playerJersey, setPlayerJersey] = useState('');
  const clear = () => {
    setPlayerFirstName('');
    setPlayerLastName('');
    setPlayerDob('');
    setPlayerJersey('');
  };
  return {
    playerFirstName,
    setPlayerFirstName,
    playerLastName,
    setPlayerLastName,
    playerDob,
    setPlayerDob,
    playerJersey,
    setPlayerJersey,
    clear,
  };
}
export function PlayerFields({
  fields,
  count,
  required = false,
}: {
  fields: PlayerDraftFields;
  count: number;
  required?: boolean;
}) {
  const { t } = useI18n();
  const {
    playerFirstName,
    setPlayerFirstName,
    playerLastName,
    setPlayerLastName,
    playerDob,
    setPlayerDob,
    playerJersey,
    setPlayerJersey,
  } = fields;
  return (
    <Grid columns={4} gap={2}>
      <Input
        size="sm"
        label={t.fields.firstName}
        maxLength={FIELD_MAX_LENGTH.playerNamePart}
        value={playerFirstName}
        onChange={(e) => setPlayerFirstName(e.target.value)}
        placeholder="Lina"
        required={required}
      />
      <Input
        size="sm"
        label={t.fields.lastName}
        maxLength={FIELD_MAX_LENGTH.playerNamePart}
        value={playerLastName}
        onChange={(e) => setPlayerLastName(e.target.value)}
        placeholder="Moser"
        required={required}
      />
      <Input
        size="sm"
        type="date"
        label={t.fields.dateOfBirth}
        value={playerDob}
        onChange={(e) => setPlayerDob(e.target.value)}
        required={required}
      />
      <Input
        size="sm"
        type="number"
        min={1}
        max={99}
        label={t.fields.jerseyNumber}
        value={playerJersey}
        onChange={(e) => setPlayerJersey(e.target.value)}
        placeholder={String(count + 1)}
      />
    </Grid>
  );
}
