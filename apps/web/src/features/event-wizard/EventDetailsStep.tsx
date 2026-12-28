import {
  DEFAULT_DAY_END_TIME,
  DEFAULT_DAY_START_TIME,
} from '@pitcheetah/shared/domain/planner';
import { SFV_REGIONAL_ASSOCIATIONS } from '@pitcheetah/shared/domain/sfv';
import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';
import { SwissClubAutocomplete } from '../../components/domain/SwissClubAutocomplete';
import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
import { useI18n } from '../../i18n/I18nContext';
import { TournamentDaysEditor } from '../../components/domain/TournamentDaysEditor';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Grid,
  Inline,
  Input,
  Select,
  Stack,
  Text,
  Textarea,
} from '../../components/ui';
import type { EventWizardDraft } from './types';

type Props = {
  draft: EventWizardDraft;
  onChange: (patch: Partial<EventWizardDraft>) => void;
  submitState: {
    error: string | null;
    busy: boolean;
    canProceed: boolean;
  };
  onSubmit: () => void;
};

export function EventDetailsStep({
  draft,
  onChange,
  submitState,
  onSubmit,
}: Props) {
  const { error, busy, canProceed } = submitState;
  const { t } = useI18n();

  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {t.organizer.wizard.qEventTitle}
          </Text>
          <Text size="sm" tone="muted">
            {t.organizer.wizard.qEventSubtitle}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          {error && <Alert tone="danger">{error}</Alert>}
          <Input
            label={t.organizer.eventName}
            maxLength={FIELD_MAX_LENGTH.eventName}
            value={draft.eventName}
            onChange={(e) => onChange({ eventName: e.target.value })}
            placeholder="30. Buchsicup 2027"
            required
          />
          <Grid columns={2} gap={3}>
            <SwissClubAutocomplete
              label={t.organizer.clubName}
              maxLength={FIELD_MAX_LENGTH.clubName}
              value={draft.clubName}
              onChange={(value) =>
                onChange({ clubName: value, regionalAssociation: '' })
              }
              onSelect={(club: SwissClub) =>
                onChange({
                  clubName: club.name,
                  regionalAssociation: club.regionalAssociation,
                })
              }
              optionLabel={(club) =>
                t.club.suggestionDetails
                  .replace('{number}', club.sfvClubNumber)
                  .replace(
                    '{association}',
                    t.regionalAssociations[club.regionalAssociation],
                  )
              }
              placeholder="SC Münchenbuchsee"
              required
            />
            <Select
              label={t.organizer.regionalAssociation}
              value={draft.regionalAssociation}
              onChange={(e) =>
                onChange({
                  regionalAssociation: e.target.value as
                    | SfvRegionalAssociation
                    | '',
                })
              }
              required
            >
              <option value="">
                {t.organizer.regionalAssociationPlaceholder}
              </option>
              {SFV_REGIONAL_ASSOCIATIONS.map((assoc) => (
                <option key={assoc} value={assoc}>
                  {t.regionalAssociations[assoc]}
                </option>
              ))}
            </Select>
          </Grid>
          <Input
            label={t.organizer.venue}
            maxLength={FIELD_MAX_LENGTH.venue}
            value={draft.venue}
            onChange={(e) => onChange({ venue: e.target.value })}
            placeholder="Sporthalle Bodenacker"
            required
          />
          <Textarea
            label={t.organizer.eventDescription}
            maxLength={FIELD_MAX_LENGTH.description}
            value={draft.description}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder={t.organizer.eventDescriptionPlaceholder}
            rows={4}
          />
          <Grid columns={2} gap={3}>
            <Input
              label={t.organizer.contactEmail}
              type="email"
              maxLength={FIELD_MAX_LENGTH.email}
              value={draft.contactEmail}
              onChange={(e) => onChange({ contactEmail: e.target.value })}
              required
            />
            <Input
              label={t.fields.entryFee}
              type="number"
              min={0}
              step={5}
              value={draft.entryFeeChf ?? ''}
              onChange={(e) => {
                const raw = e.target.value;
                onChange({
                  entryFeeChf:
                    raw === ''
                      ? undefined
                      : Math.max(0, Number.parseInt(raw, 10) || 0),
                });
              }}
              placeholder="120"
            />
          </Grid>
          <TournamentDaysEditor
            days={draft.tournamentDays}
            minDays={0}
            onChange={(tournamentDays) => onChange({ tournamentDays })}
          />
          <Grid columns={2} gap={3}>
            <Input
              label={t.organizer.dayStartTime}
              type="time"
              value={draft.dayStartTime}
              onChange={(e) =>
                onChange({
                  dayStartTime: e.target.value || DEFAULT_DAY_START_TIME,
                })
              }
            />
            <Input
              label={t.organizer.dayEndTime}
              type="time"
              value={draft.dayEndTime}
              onChange={(e) =>
                onChange({
                  dayEndTime: e.target.value || DEFAULT_DAY_END_TIME,
                })
              }
            />
          </Grid>
        </Stack>
      </CardBody>
      <CardFooter>
        <Inline justify="end">
          <Button
            variant="primary"
            loading={busy}
            disabled={!canProceed}
            onClick={onSubmit}
          >
            {busy ? t.common.creating : t.organizer.createPrivateEvent}
          </Button>
        </Inline>
      </CardFooter>
    </Card>
  );
}
