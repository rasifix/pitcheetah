import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DEFAULT_DAY_END_TIME,
  DEFAULT_DAY_START_TIME,
} from '@pitcheetah/shared/domain/planner';
import {
  FIELD_MAX_LENGTH,
  hasNoControlOrEmoji,
  isValidClubOrTeamName,
  isValidEmail,
  isValidEventTitle,
  isValidIsoDate,
  isValidTime24,
} from '@pitcheetah/shared/domain/validation';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';
import { HttpApiError } from '../../api/client';
import { useCreateEvent, useCurrentUser } from '../../api/queries';
import type { EventWizardDraft } from './types';
import { inferRegionalAssociation } from '@pitcheetah/shared/domain/swissClubs';

const BASE_DRAFT: EventWizardDraft = {
  eventName: '',
  clubName: '',
  regionalAssociation: '',
  venue: '',
  description: '',
  contactEmail: '',
  tournamentDays: [],
  dayStartTime: DEFAULT_DAY_START_TIME,
  dayEndTime: DEFAULT_DAY_END_TIME,
  entryFeeChf: 120,
};

export function useEventWizard() {
  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const createEvent = useCreateEvent();
  const navigate = useNavigate();

  const [overrides, setOverrides] = useState<Partial<EventWizardDraft>>({});
  const [inferredClub, setInferredClub] = useState<{
    key: string;
    association?: SfvRegionalAssociation;
  } | null>(null);
  const [eventError, setEventError] = useState<string | null>(null);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);

  const clubKey = user?.defaultClubName
    ? `${user.id}|${user.defaultClubName}|${user.defaultClubSfvClubNumber ?? ''}`
    : '';

  useEffect(() => {
    if (!clubKey || !user?.defaultClubName) return;
    let active = true;
    void inferRegionalAssociation(
      user.defaultClubName,
      user.defaultClubSfvClubNumber,
    ).then((association) => {
      if (active) setInferredClub({ key: clubKey, association });
    });
    return () => {
      active = false;
    };
  }, [clubKey, user?.defaultClubName, user?.defaultClubSfvClubNumber]);

  const inferredAssociation =
    clubKey && inferredClub?.key === clubKey
      ? inferredClub.association
      : undefined;

  const draft: EventWizardDraft = {
    ...BASE_DRAFT,
    contactEmail: user?.email ?? '',
    clubName: user?.defaultClubName ?? '',
    regionalAssociation:
      overrides.clubName !== undefined ? '' : (inferredAssociation ?? ''),
    ...overrides,
  };

  const patchDraft = (patch: Partial<EventWizardDraft>) => {
    setOverrides((current) => ({ ...current, ...patch }));
  };

  const canProceedEvent = Boolean(
    draft.eventName.trim().length >= 2 &&
      isValidEventTitle(draft.eventName, FIELD_MAX_LENGTH.eventName) &&
      draft.clubName.trim().length >= 2 &&
      isValidClubOrTeamName(draft.clubName, FIELD_MAX_LENGTH.clubName) &&
      draft.regionalAssociation &&
      draft.venue.trim().length >= 2 &&
      isValidEventTitle(draft.venue, FIELD_MAX_LENGTH.venue) &&
      hasNoControlOrEmoji(draft.description, FIELD_MAX_LENGTH.description) &&
      isValidEmail(draft.contactEmail) &&
      draft.tournamentDays.length > 0 &&
      draft.tournamentDays.every(isValidIsoDate) &&
      isValidTime24(draft.dayStartTime) &&
      isValidTime24(draft.dayEndTime) &&
      draft.dayStartTime < draft.dayEndTime,
  );

  const handleCreateEvent = async () => {
    if (!canProceedEvent || !draft.regionalAssociation) return;
    setEventError(null);
    try {
      const createdEvent = await createEvent.mutateAsync({
        name: draft.eventName.trim(),
        clubName: draft.clubName.trim(),
        regionalAssociation: draft.regionalAssociation,
        venue: draft.venue.trim(),
        description: draft.description.trim() || undefined,
        contactEmail: draft.contactEmail.trim(),
        tournamentDays: draft.tournamentDays,
        dayStartTime: draft.dayStartTime,
        dayEndTime: draft.dayEndTime,
        defaultEntryFeeChf: draft.entryFeeChf,
      });
      navigate(`/organizer/events/${createdEvent.id}`);
    } catch (err) {
      setEventError(
        err instanceof HttpApiError
          ? err.message
          : 'Anlass konnte nicht erstellt werden.',
      );
    }
  };

  return {
    user,
    session,
    userLoading,
    draft,
    patchDraft,
    eventError,
    verifyModalOpen,
    setVerifyModalOpen,
    canProceedEvent,
    busy: createEvent.isPending,
    handleCreateEvent,
  };
}
