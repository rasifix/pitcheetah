import { useState } from 'react';
import {
  FIELD_MAX_LENGTH,
  isValidClubOrTeamName,
  isValidEmail,
  isValidPersonName,
  isValidPhoneNumber,
} from '@pitcheetah/shared/domain/validation';
import { useSubmitEventRegistrations } from '../../api/queries';
import type { AuthUserDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import type { FormEvent } from 'react';
import { HttpApiError } from '../../api/client';
import type { DraftTeamRow, OpenTournaments } from './types';

function newRow(
  key: string,
  tournamentId: string,
  clubName: string,
): DraftTeamRow {
  return {
    key,
    tournamentId,
    clubName,
    teamName: '',
    sameResponsibleAsSubmitter: true,
    coachName: '',
    coachEmail: '',
    coachPhone: '',
  };
}

export function useTeamRegistration(
  eventId: string,
  user: AuthUserDto,
  openTournaments: OpenTournaments,
  preselectedId: string,
) {
  const { s2 } = useI18n();
  const submitRegistrations = useSubmitEventRegistrations(eventId);
  const [trainerName, setTrainerName] = useState(user.name);
  const [trainerEmail, setTrainerEmail] = useState(user.email);
  const [trainerPhone, setTrainerPhone] = useState(user.phone ?? '');
  const [rows, setRows] = useState(() => [
    newRow('row-1', preselectedId, user.defaultClubName ?? ''),
  ]);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function handleAddRow() {
    const key = crypto.randomUUID();
    setRows((prev) => [
      ...prev,
      newRow(
        key,
        prev.at(-1)?.tournamentId ?? preselectedId,
        prev[0]?.clubName ?? '',
      ),
    ]);
  }
  function updateRow(key: string, patch: Partial<Omit<DraftTeamRow, 'key'>>) {
    setRows((prev) =>
      prev.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );
  }
  function removeRow(key: string) {
    setRows((prev) => prev.filter((row) => row.key !== key));
  }
  const canSubmit =
    Boolean(
      trainerName.trim().length >= 2 &&
        isValidPersonName(trainerName, FIELD_MAX_LENGTH.fullName) &&
        isValidEmail(trainerEmail) &&
        trainerPhone.trim().length >= 5 &&
        isValidPhoneNumber(trainerPhone, FIELD_MAX_LENGTH.phone),
    ) &&
    rows.length > 0 &&
    rows.every((r) => {
      if (
        !openTournaments.some((tour) => tour.id === r.tournamentId) ||
        !isValidClubOrTeamName(r.clubName, FIELD_MAX_LENGTH.clubName) ||
        (r.teamName.trim() !== '' &&
          !isValidClubOrTeamName(r.teamName, FIELD_MAX_LENGTH.teamSuffix))
      ) {
        return false;
      }
      if (!r.sameResponsibleAsSubmitter) {
        return Boolean(
          r.coachName.trim().length >= 2 &&
            isValidPersonName(r.coachName, FIELD_MAX_LENGTH.fullName) &&
            isValidEmail(r.coachEmail) &&
            r.coachPhone.trim().length >= 5 &&
            isValidPhoneNumber(r.coachPhone, FIELD_MAX_LENGTH.phone),
        );
      }
      return true;
    });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitRegistrations.isPending) return;
    setSubmitError(null);
    if (!canSubmit) {
      setSubmitError(s2.registration.incomplete);
      return;
    }
    try {
      await submitRegistrations.mutateAsync({
        trainerName: trainerName.trim(),
        trainerEmail: trainerEmail.trim(),
        trainerPhone: trainerPhone.trim(),
        teams: rows.map((r) => ({
          tournamentId: r.tournamentId,
          clubName: r.clubName.trim(),
          teamSuffix: r.teamName.trim() || undefined,
          ...(r.sameResponsibleAsSubmitter
            ? {}
            : {
                trainerName: r.coachName.trim(),
                trainerEmail: r.coachEmail.trim(),
                trainerPhone: r.coachPhone.trim(),
              }),
        })),
      });
    } catch (err) {
      setSubmitError(
        err instanceof HttpApiError
          ? err.message
          : s2.registration.submitFailed,
      );
    }
  };

  return {
    rows,
    trainerName,
    setTrainerName,
    trainerEmail,
    setTrainerEmail,
    trainerPhone,
    setTrainerPhone,
    submitError,
    submitted: submitRegistrations.data?.items,
    submittedEmail: submitRegistrations.variables?.trainerEmail,
    handleSubmit,
    handleAddRow,
    updateRow,
    removeRow,
    canSubmit,
    isPending: submitRegistrations.isPending,
  };
}
