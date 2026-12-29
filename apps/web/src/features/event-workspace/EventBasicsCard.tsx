import { useState } from 'react';
import {
  DEFAULT_DAY_END_TIME,
  DEFAULT_DAY_START_TIME,
} from '@pitcheetah/shared/domain/planner';
import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';
import {
  FIELD_MAX_LENGTH,
  isValidClubOrTeamName,
  isValidEmail,
  isValidEventTitle,
  isValidTime24,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import { useUpdateEvent } from '../../api/queries';
import { ClubRegionalAssociationFields } from '../../components/domain/ClubRegionalAssociationFields';
import { useDerivedRegionalAssociation } from '../../components/domain/useDerivedRegionalAssociation';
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
  Textarea,
  useToast,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';

export interface EventBasicsDraft {
  name: string;
  clubName: string;
  selectedClub?: SwissClub;
  regionalAssociation: SfvRegionalAssociation;
  venue: string;
  contactEmail: string;
  dayStartTime: string;
  dayEndTime: string;
  defaultEntryFee: string;
  description: string;
}

export function createEventBasicsDraft(
  event: OrganizerEventDetailDto,
): EventBasicsDraft {
  return {
    name: event.name,
    clubName: event.clubName,
    regionalAssociation: event.regionalAssociation,
    venue: event.venue,
    contactEmail: event.contactEmail,
    dayStartTime: event.dayStartTime ?? DEFAULT_DAY_START_TIME,
    dayEndTime: event.dayEndTime ?? DEFAULT_DAY_END_TIME,
    defaultEntryFee:
      event.defaultEntryFeeChf !== undefined
        ? String(event.defaultEntryFeeChf)
        : '',
    description: event.description ?? '',
  };
}

export function EventBasicsCard({
  event,
  draft,
  onChange,
}: {
  event: OrganizerEventDetailDto;
  draft: EventBasicsDraft;
  onChange: (patch: Partial<EventBasicsDraft>) => void;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const updateEvent = useUpdateEvent(event.id);
  const [saved, setSaved] = useState(false);
  const {
    name,
    clubName,
    selectedClub,
    regionalAssociation,
    venue,
    contactEmail,
    dayStartTime,
    dayEndTime,
    defaultEntryFee,
    description,
  } = draft;

  const derivedAssociation = useDerivedRegionalAssociation(
    clubName,
    selectedClub?.sfvClubNumber,
    selectedClub,
  );
  const effectiveRegionalAssociation =
    derivedAssociation ?? regionalAssociation;
  const isRegionalAssociationDerived = Boolean(derivedAssociation);

  const parsedFee =
    defaultEntryFee.trim() === '' ? undefined : Number(defaultEntryFee);
  const feeValid =
    parsedFee === undefined ||
    (Number.isFinite(parsedFee) && parsedFee >= 0 && parsedFee <= 200);
  const timesValid =
    isValidTime24(dayStartTime) &&
    isValidTime24(dayEndTime) &&
    dayEndTime > dayStartTime;
  const isValid =
    isValidEventTitle(name) &&
    isValidClubOrTeamName(clubName) &&
    isValidEventTitle(venue) &&
    isValidEmail(contactEmail) &&
    timesValid &&
    feeValid;

  const isDirty =
    name.trim() !== event.name ||
    clubName.trim() !== event.clubName ||
    effectiveRegionalAssociation !== event.regionalAssociation ||
    venue.trim() !== event.venue ||
    contactEmail.trim() !== event.contactEmail ||
    dayStartTime !== (event.dayStartTime ?? DEFAULT_DAY_START_TIME) ||
    dayEndTime !== (event.dayEndTime ?? DEFAULT_DAY_END_TIME) ||
    parsedFee !== event.defaultEntryFeeChf ||
    description !== (event.description ?? '');

  const updateField = <K extends keyof EventBasicsDraft>(
    key: K,
    value: EventBasicsDraft[K],
  ) => {
    onChange({ [key]: value });
    if (saved) setSaved(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || !isDirty) return;
    setSaved(false);
    updateEvent.mutate(
      {
        name: name.trim(),
        clubName: clubName.trim(),
        regionalAssociation: effectiveRegionalAssociation,
        venue: venue.trim(),
        contactEmail: contactEmail.trim(),
        dayStartTime,
        dayEndTime,
        ...(parsedFee !== event.defaultEntryFeeChf
          ? { defaultEntryFeeChf: parsedFee ?? null }
          : {}),
        description,
      },
      {
        onSuccess: () => {
          setSaved(true);
          notifySuccess(t.organizer.eventBasicsSaved);
        },
      },
    );
  };

  return (
    <Card>
      <form onSubmit={handleSave}>
        <CardHeader>
          <Text as="h2" size="base" weight="bold">
            {t.organizer.eventBasicsHeading}
          </Text>
        </CardHeader>
        <CardBody>
          <Stack gap={4}>
            {updateEvent.error && (
              <Alert tone="danger">
                {updateEvent.error instanceof HttpApiError
                  ? updateEvent.error.message
                  : t.common.actionFailed}
              </Alert>
            )}
            <Grid columns={2} gap={4}>
              <Input
                label={t.organizer.eventName}
                maxLength={FIELD_MAX_LENGTH.eventName}
                value={name}
                onChange={(e) => updateField('name', e.target.value)}
                required
              />
              <Input
                label={t.organizer.venue}
                maxLength={FIELD_MAX_LENGTH.venue}
                value={venue}
                onChange={(e) => updateField('venue', e.target.value)}
                required
              />
              <ClubRegionalAssociationFields
                value={{
                  clubName,
                  regionalAssociation: effectiveRegionalAssociation,
                  isDerived: isRegionalAssociationDerived,
                }}
                handlers={{
                  onClubNameChange: (value) => {
                    onChange({ clubName: value, selectedClub: undefined });
                    if (saved) setSaved(false);
                  },
                  onClubSelect: (club) => {
                    onChange({
                      clubName: club.name,
                      selectedClub: club,
                      regionalAssociation: club.regionalAssociation,
                    });
                    if (saved) setSaved(false);
                  },
                  onAssociationChange: (value) => {
                    if (!value) return;
                    updateField('regionalAssociation', value);
                  },
                }}
              />
              <Input
                label={t.organizer.contactEmail}
                type="email"
                maxLength={FIELD_MAX_LENGTH.email}
                value={contactEmail}
                onChange={(e) => updateField('contactEmail', e.target.value)}
                required
              />
              <Input
                label={t.organizer.defaultEntryFeeLabel}
                type="number"
                min={0}
                max={200}
                step={5}
                value={defaultEntryFee}
                onChange={(e) => updateField('defaultEntryFee', e.target.value)}
              />
              <Input
                label={t.organizer.dayStartTime}
                type="time"
                value={dayStartTime}
                onChange={(e) => updateField('dayStartTime', e.target.value)}
                required
              />
              <Input
                label={t.organizer.dayEndTime}
                type="time"
                value={dayEndTime}
                onChange={(e) => updateField('dayEndTime', e.target.value)}
                required
              />
            </Grid>
            <Textarea
              label={t.organizer.eventDescription}
              maxLength={FIELD_MAX_LENGTH.description}
              value={description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder={t.organizer.eventDescriptionPlaceholder}
              rows={4}
            />
          </Stack>
        </CardBody>
        <CardFooter>
          <Inline justify="between">
            {saved ? (
              <Badge tone="success">{t.organizer.eventBasicsSaved}</Badge>
            ) : (
              <span />
            )}
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={updateEvent.isPending}
              disabled={!isValid || !isDirty || updateEvent.isPending}
            >
              {t.organizer.saveEventBasicsBtn}
            </Button>
          </Inline>
        </CardFooter>
      </form>
    </Card>
  );
}
