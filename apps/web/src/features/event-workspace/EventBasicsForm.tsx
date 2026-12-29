import {
  DEFAULT_DAY_END_TIME,
  DEFAULT_DAY_START_TIME,
  getEventTournamentDays,
  normalizeTournamentDays,
} from '@pitcheetah/shared/domain/planner';
import {
  FIELD_MAX_LENGTH,
  isValidClubOrTeamName,
  isValidEmail,
  isValidEventTitle,
  isValidTime24,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import { usePublishEvent, useUpdateEvent } from '../../api/queries';
import { ClubRegionalAssociationFields } from '../../components/domain/ClubRegionalAssociationFields';
import { TournamentDaysEditor } from '../../components/domain/TournamentDaysEditor';
import { useDerivedRegionalAssociation } from '../../components/domain/useDerivedRegionalAssociation';
import { useI18n } from '../../i18n/I18nContext';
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
  Stack,
  Text,
  Textarea,
  useToast,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import type { EventBasicsDraft } from './EventBasicsCard';
import { evaluateRegistrationWindowDraft } from './registrationWindowModel';
import { RegistrationWindowFields } from './RegistrationWindowFields';

export function EventBasicsForm({
  event,
  draft,
  onChange,
  onDone,
}: {
  event: OrganizerEventDetailDto;
  draft: EventBasicsDraft;
  onChange: (patch: Partial<EventBasicsDraft>) => void;
  onDone: (saved: boolean) => void;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const updateEvent = useUpdateEvent(event.id);
  const publishEvent = usePublishEvent(event.id);
  const {
    name,
    clubName,
    selectedClub,
    regionalAssociation,
    venue,
    contactEmail,
    dayStartTime,
    dayEndTime,
    tournamentDays,
    defaultEntryFee,
    description,
    registrationWindow,
  } = draft;

  const derivedAssociation = useDerivedRegionalAssociation(
    clubName,
    selectedClub?.sfvClubNumber,
    selectedClub,
  );
  const effectiveRegionalAssociation =
    derivedAssociation ?? regionalAssociation;
  const isRegionalAssociationDerived = Boolean(derivedAssociation);

  const normalizedDraftDays = normalizeTournamentDays(tournamentDays);
  const normalizedEventDays = getEventTournamentDays(event);
  const daysChanged =
    normalizedDraftDays.join(',') !== normalizedEventDays.join(',');
  const lockedEventDates = Array.from(
    new Set(
      event.tournaments
        .map((tour) => tour.date)
        .filter((d) => Boolean(d && d.trim())),
    ),
  );
  const windowState = evaluateRegistrationWindowDraft(event, registrationWindow);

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
    feeValid &&
    normalizedDraftDays.length >= 1 &&
    windowState.valid;

  const basicsDirty =
    name.trim() !== event.name ||
    clubName.trim() !== event.clubName ||
    effectiveRegionalAssociation !== event.regionalAssociation ||
    venue.trim() !== event.venue ||
    contactEmail.trim() !== event.contactEmail ||
    dayStartTime !== (event.dayStartTime ?? DEFAULT_DAY_START_TIME) ||
    dayEndTime !== (event.dayEndTime ?? DEFAULT_DAY_END_TIME) ||
    daysChanged ||
    parsedFee !== event.defaultEntryFeeChf ||
    description !== (event.description ?? '');
  const isDirty = basicsDirty || windowState.changed;
  const isPending = updateEvent.isPending || publishEvent.isPending;
  const activeError = updateEvent.error ?? publishEvent.error;

  const updateField = <K extends keyof EventBasicsDraft>(
    key: K,
    value: EventBasicsDraft[K],
  ) => onChange({ [key]: value });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || !isDirty) return;
    const onAllSaved = () => {
      notifySuccess(t.organizer.eventBasicsSaved);
      onDone(true);
    };
    const basicsPayload = {
      name: name.trim(),
      clubName: clubName.trim(),
      regionalAssociation: effectiveRegionalAssociation,
      venue: venue.trim(),
      contactEmail: contactEmail.trim(),
      dayStartTime,
      dayEndTime,
      ...(daysChanged ? { tournamentDays: normalizedDraftDays } : {}),
      ...(parsedFee !== event.defaultEntryFeeChf
        ? { defaultEntryFeeChf: parsedFee ?? null }
        : {}),
      description,
    };
    if (basicsDirty && windowState.payload) {
      const windowPayload = windowState.payload;
      updateEvent.mutate(basicsPayload, {
        onSuccess: () => {
          publishEvent.mutate(windowPayload, { onSuccess: onAllSaved });
        },
      });
    } else if (basicsDirty) {
      updateEvent.mutate(basicsPayload, { onSuccess: onAllSaved });
    } else if (windowState.payload) {
      publishEvent.mutate(windowState.payload, { onSuccess: onAllSaved });
    }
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
            {activeError && (
              <Alert tone="danger">
                {activeError instanceof HttpApiError
                  ? activeError.message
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
                  onClubNameChange: (value) =>
                    onChange({ clubName: value, selectedClub: undefined }),
                  onClubSelect: (club) =>
                    onChange({
                      clubName: club.name,
                      selectedClub: club,
                      regionalAssociation: club.regionalAssociation,
                    }),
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
            {windowState.editable && (
              <RegistrationWindowFields
                value={registrationWindow}
                lockedOpening={windowState.registrationHasStarted}
                invalidRange={!windowState.valid}
                onChange={(patch) =>
                  updateField('registrationWindow', {
                    ...registrationWindow,
                    ...patch,
                  })
                }
              />
            )}
            <TournamentDaysEditor
              days={normalizedDraftDays}
              lockedDates={lockedEventDates}
              onChange={(nextDays) => updateField('tournamentDays', nextDays)}
            />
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
          <Inline gap={2} justify="end">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isPending}
              onClick={() => onDone(false)}
            >
              {t.actions.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={isPending}
              disabled={!isValid || !isDirty || isPending}
            >
              {t.actions.save}
            </Button>
          </Inline>
        </CardFooter>
      </form>
    </Card>
  );
}
