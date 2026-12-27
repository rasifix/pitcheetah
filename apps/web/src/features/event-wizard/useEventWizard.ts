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
import { HttpApiError } from '../../api/client';
import { useCreateEvent, useCurrentUser } from '../../api/queries';
import type { EventWizardDraft } from './types';
import { inferRegionalAssociation } from '@pitcheetah/shared/domain/swissClubs';

export function useEventWizard() {
  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const createEvent = useCreateEvent();
  const navigate = useNavigate();

  const [draft, setDraft] = useState<EventWizardDraft>({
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
  });
  const [eventError, setEventError] = useState<string | null>(null);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);

  useEffect(() => {
    if (user?.email) {
      setDraft((current) => ({
        ...current,
        contactEmail: current.contactEmail || user.email,
      }));
    }
    if (user?.defaultClubName) {
      let active = true;
      void inferRegionalAssociation(
        user.defaultClubName,
        user.defaultClubSfvClubNumber,
      ).then((inferredAssociation) => {
        if (!active) return;
        setDraft((current) => ({
          ...current,
          clubName: current.clubName || user.defaultClubName || '',
          regionalAssociation:
            current.regionalAssociation ||
            (current.clubName ? '' : inferredAssociation || ''),
        }));
      });
      return () => {
        active = false;
      };
    }
  }, [user]);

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
    setDraft,
    eventError,
    verifyModalOpen,
    setVerifyModalOpen,
    canProceedEvent,
    busy: createEvent.isPending,
    handleCreateEvent,
  };
}
