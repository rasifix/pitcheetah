import { useI18n } from '../../i18n/I18nContext';
import { SwissClubAutocomplete } from '../../components/domain/SwissClubAutocomplete';
import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import { Grid, Input } from '../../components/ui';

type Props = {
  defaultClubName: string;
  onClubNameChange: (value: string) => void;
  onClubSelected: (club: SwissClub) => void;
  phone: string;
  onPhoneChange: (value: string) => void;
};

export function RegisterClubContactFields({
  defaultClubName,
  onClubNameChange,
  onClubSelected,
  phone,
  onPhoneChange,
}: Props) {
  const { t } = useI18n();

  return (
    <Grid columns={2} gap={4}>
      <SwissClubAutocomplete
        label={t.auth.defaultClubLabel}
        maxLength={FIELD_MAX_LENGTH.clubName}
        value={defaultClubName}
        onChange={onClubNameChange}
        onSelect={onClubSelected}
        optionLabel={(club) =>
          t.profile.clubSuggestionDetails
            .replace('{number}', club.sfvClubNumber)
            .replace(
              '{association}',
              t.regionalAssociations[club.regionalAssociation],
            )
        }
        placeholder="z.B. FC Herzogenbuchsee"
      />
      <Input
        label={t.auth.phoneOptionalLabel}
        type="tel"
        autoComplete="tel"
        maxLength={FIELD_MAX_LENGTH.phone}
        value={phone}
        onChange={(event) => onPhoneChange(event.target.value)}
        placeholder="+41 79 000 00 00"
      />
    </Grid>
  );
}
