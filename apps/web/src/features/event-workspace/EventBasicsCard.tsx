import { useState } from 'react';
import { SFV_REGIONAL_ASSOCIATIONS } from '@pitcheetah/shared/domain/sfv';
import {
  DEFAULT_DAY_END_TIME,
  DEFAULT_DAY_START_TIME,
} from '@pitcheetah/shared/domain/planner';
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
  Select,
  Stack,
  Text,
  Textarea,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';

export function useEventBasicsDraft(event: OrganizerEventDetailDto) {
  const updateEvent = useUpdateEvent(event.id);
  const [name, setName] = useState(event.name);
  const [clubName, setClubName] = useState(event.clubName);
  const [regionalAssociation, setRegionalAssociation] =
    useState<SfvRegionalAssociation>(event.regionalAssociation);
  const [venue, setVenue] = useState(event.venue);
  const [contactEmail, setContactEmail] = useState(event.contactEmail);
  const [dayStartTime, setDayStartTime] = useState(
    event.dayStartTime ?? DEFAULT_DAY_START_TIME,
  );
  const [dayEndTime, setDayEndTime] = useState(
    event.dayEndTime ?? DEFAULT_DAY_END_TIME,
  );
  const [defaultEntryFee, setDefaultEntryFee] = useState(
    event.defaultEntryFeeChf !== undefined
      ? String(event.defaultEntryFeeChf)
      : '',
  );
  const [description, setDescription] = useState(event.description ?? '');
  const [saved, setSaved] = useState(false);

  return {
    updateEvent,
    name,
    setName,
    clubName,
    setClubName,
    regionalAssociation,
    setRegionalAssociation,
    venue,
    setVenue,
    contactEmail,
    setContactEmail,
    dayStartTime,
    setDayStartTime,
    dayEndTime,
    setDayEndTime,
    defaultEntryFee,
    setDefaultEntryFee,
    description,
    setDescription,
    saved,
    setSaved,
  };
}

export function EventBasicsCard({
  event,
  draft,
}: {
  event: OrganizerEventDetailDto;
  draft: ReturnType<typeof useEventBasicsDraft>;
}) {
  const { t, s2 } = useI18n();
  const {
    updateEvent,
    name,
    setName,
    clubName,
    setClubName,
    regionalAssociation,
    setRegionalAssociation,
    venue,
    setVenue,
    contactEmail,
    setContactEmail,
    dayStartTime,
    setDayStartTime,
    dayEndTime,
    setDayEndTime,
    defaultEntryFee,
    setDefaultEntryFee,
    description,
    setDescription,
    saved,
    setSaved,
  } = draft;

  const parsedFee =
    defaultEntryFee.trim() === '' ? undefined : Number(defaultEntryFee);
  const feeValid =
    parsedFee === undefined ||
    (Number.isFinite(parsedFee) && parsedFee >= 0 && parsedFee <= 1000);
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
    regionalAssociation !== event.regionalAssociation ||
    venue.trim() !== event.venue ||
    contactEmail.trim() !== event.contactEmail ||
    dayStartTime !== (event.dayStartTime ?? DEFAULT_DAY_START_TIME) ||
    dayEndTime !== (event.dayEndTime ?? DEFAULT_DAY_END_TIME) ||
    parsedFee !== event.defaultEntryFeeChf ||
    description !== (event.description ?? '');

  const markDirty = () => {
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
        regionalAssociation,
        venue: venue.trim(),
        contactEmail: contactEmail.trim(),
        dayStartTime,
        dayEndTime,
        ...(parsedFee !== undefined ? { defaultEntryFeeChf: parsedFee } : {}),
        description,
      },
      { onSuccess: () => setSaved(true) },
    );
  };

  return (
    <Card>
      <form onSubmit={handleSave}>
        <CardHeader>
          <Text as="h2" size="base" weight="bold">
            {s2.organizer.eventBasicsHeading}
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
                label={s2.organizer.eventName}
                maxLength={FIELD_MAX_LENGTH.eventName}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  markDirty();
                }}
                required
              />
              <Input
                label={s2.organizer.clubName}
                maxLength={FIELD_MAX_LENGTH.clubName}
                value={clubName}
                onChange={(e) => {
                  setClubName(e.target.value);
                  markDirty();
                }}
                required
              />
              <Input
                label={s2.organizer.venue}
                maxLength={FIELD_MAX_LENGTH.venue}
                value={venue}
                onChange={(e) => {
                  setVenue(e.target.value);
                  markDirty();
                }}
                required
              />
              <Select
                label={s2.organizer.regionalAssociation}
                value={regionalAssociation}
                onChange={(e) => {
                  setRegionalAssociation(
                    e.target.value as SfvRegionalAssociation,
                  );
                  markDirty();
                }}
              >
                {SFV_REGIONAL_ASSOCIATIONS.map((assoc) => (
                  <option key={assoc} value={assoc}>
                    {t.regionalAssociations[assoc]}
                  </option>
                ))}
              </Select>
              <Input
                label={s2.organizer.contactEmail}
                type="email"
                maxLength={FIELD_MAX_LENGTH.email}
                value={contactEmail}
                onChange={(e) => {
                  setContactEmail(e.target.value);
                  markDirty();
                }}
                required
              />
              <Input
                label={s2.organizer.defaultEntryFeeLabel}
                type="number"
                min={0}
                max={1000}
                value={defaultEntryFee}
                onChange={(e) => {
                  setDefaultEntryFee(e.target.value);
                  markDirty();
                }}
              />
              <Input
                label={s2.organizer.dayStartTime}
                type="time"
                value={dayStartTime}
                onChange={(e) => {
                  setDayStartTime(e.target.value);
                  markDirty();
                }}
                required
              />
              <Input
                label={s2.organizer.dayEndTime}
                type="time"
                value={dayEndTime}
                onChange={(e) => {
                  setDayEndTime(e.target.value);
                  markDirty();
                }}
                required
              />
            </Grid>
            <Textarea
              label={s2.organizer.eventDescription}
              maxLength={FIELD_MAX_LENGTH.description}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                markDirty();
              }}
              placeholder={s2.organizer.eventDescriptionPlaceholder}
              rows={4}
            />
          </Stack>
        </CardBody>
        <CardFooter>
          <Inline justify="between">
            {saved ? (
              <Badge tone="success">{s2.organizer.eventBasicsSaved}</Badge>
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
              {s2.organizer.saveEventBasicsBtn}
            </Button>
          </Inline>
        </CardFooter>
      </form>
    </Card>
  );
}
