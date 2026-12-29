import { useState } from 'react';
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
import { useToast } from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import { useDerivedRegionalAssociation } from '../../components/domain/useDerivedRegionalAssociation';
import type { EventWizardDraft } from './types';

type EventWizardDraftOverrides = Partial<
  Omit<EventWizardDraft, 'isRegionalAssociationDerived'>
>;

const BASE_DRAFT: Omit<EventWizardDraft, 'isRegionalAssociationDerived'> = {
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
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const createEvent = useCreateEvent();
  const navigate = useNavigate();

  const [overrides, setOverrides] = useState<EventWizardDraftOverrides>({});
  const [eventError, setEventError] = useState<string | null>(null);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);

  const effectiveClubName = overrides.clubName ?? user?.defaultClubName ?? '';
  const effectiveClubSfvNumber =
    overrides.clubName !== undefined
      ? overrides.clubSfvNumber
      : user?.defaultClubSfvClubNumber;
  const derivedAssociation = useDerivedRegionalAssociation(
    effectiveClubName,
    effectiveClubSfvNumber,
    overrides.selectedClub,
  );

  const draft: EventWizardDraft = {
    ...BASE_DRAFT,
    contactEmail: user?.email ?? '',
    clubName: effectiveClubName,
    clubSfvNumber: effectiveClubSfvNumber,
    ...overrides,
    regionalAssociation:
      derivedAssociation ?? overrides.regionalAssociation ?? '',
    isRegionalAssociationDerived: Boolean(derivedAssociation),
  };

  const patchDraft = (patch: EventWizardDraftOverrides) => {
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
      draft.dayStartTime < draft.dayEndTime &&
      (draft.entryFeeChf === undefined ||
        (Number.isFinite(draft.entryFeeChf) &&
          draft.entryFeeChf >= 0 &&
          draft.entryFeeChf <= 200)),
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
      notifySuccess(t.common.changesSaved);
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
