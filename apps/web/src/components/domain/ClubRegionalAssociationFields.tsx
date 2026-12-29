import { SFV_REGIONAL_ASSOCIATIONS } from '@pitcheetah/shared/domain/sfv';
import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';
import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import { useI18n } from '../../i18n/I18nContext';
import { Select, Stack, Text } from '../ui';
import { SwissClubAutocomplete } from './SwissClubAutocomplete';

export interface ClubRegionalAssociationValue {
  clubName: string;
  regionalAssociation: SfvRegionalAssociation | '';
  isDerived: boolean;
}

export interface ClubRegionalAssociationHandlers {
  onClubNameChange: (clubName: string) => void;
  onClubSelect: (club: SwissClub) => void;
  onAssociationChange: (association: SfvRegionalAssociation | '') => void;
}

export function ClubRegionalAssociationFields({
  value,
  handlers,
  allowEmptyAssociation = false,
  placeholder,
}: {
  value: ClubRegionalAssociationValue;
  handlers: ClubRegionalAssociationHandlers;
  allowEmptyAssociation?: boolean;
  placeholder?: string;
}) {
  const { t } = useI18n();

  return (
    <>
      <SwissClubAutocomplete
        label={t.organizer.clubName}
        maxLength={FIELD_MAX_LENGTH.clubName}
        value={value.clubName}
        onChange={handlers.onClubNameChange}
        onSelect={handlers.onClubSelect}
        optionLabel={(club) =>
          t.club.suggestionDetails
            .replace('{number}', club.sfvClubNumber)
            .replace(
              '{association}',
              t.regionalAssociations[club.regionalAssociation],
            )
        }
        placeholder={placeholder}
        required
      />
      <Stack gap={1}>
        <Select
          label={t.organizer.regionalAssociation}
          value={value.regionalAssociation}
          disabled={value.isDerived}
          aria-readonly={value.isDerived || undefined}
          onChange={(e) => {
            if (value.isDerived) return;
            handlers.onAssociationChange(
              e.target.value as SfvRegionalAssociation | '',
            );
          }}
          required
        >
          {allowEmptyAssociation && (
            <option value="">
              {t.organizer.regionalAssociationPlaceholder}
            </option>
          )}
          {SFV_REGIONAL_ASSOCIATIONS.map((assoc) => (
            <option key={assoc} value={assoc}>
              {t.regionalAssociations[assoc]}
            </option>
          ))}
        </Select>
        {value.isDerived && (
          <Text size="xs" tone="subtle">
            {t.organizer.regionalAssociationDerivedHint}
          </Text>
        )}
      </Stack>
    </>
  );
}
