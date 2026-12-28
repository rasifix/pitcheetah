import type { TrainerRegistrationEntryDto } from '../../api/types';

function compareByScheduleAsc(
  a: TrainerRegistrationEntryDto,
  b: TrainerRegistrationEntryDto,
): number {
  return `${a.tournament.date || a.event.startDate}-${a.tournament.startTime || '99:99'}`.localeCompare(
    `${b.tournament.date || b.event.startDate}-${b.tournament.startTime || '99:99'}`,
  );
}

export interface GroupedTrainerRegistrations {
  activeRegistrations: TrainerRegistrationEntryDto[];
  cancelledRegistrations: TrainerRegistrationEntryDto[];
  liveRegistrations: TrainerRegistrationEntryDto[];
  upcomingRegistrations: TrainerRegistrationEntryDto[];
  pastRegistrations: TrainerRegistrationEntryDto[];
}

export function groupTrainerRegistrations(
  registrations: TrainerRegistrationEntryDto[],
): GroupedTrainerRegistrations {
  const activeRegistrations: TrainerRegistrationEntryDto[] = [];
  const cancelledRegistrations: TrainerRegistrationEntryDto[] = [];
  const live: TrainerRegistrationEntryDto[] = [];
  const upcoming: TrainerRegistrationEntryDto[] = [];
  const past: TrainerRegistrationEntryDto[] = [];

  for (const entry of registrations) {
    if (entry.registration.status === 'CANCELLED') {
      cancelledRegistrations.push(entry);
      continue;
    }
    activeRegistrations.push(entry);
    if (entry.tournament.registrationStatus === 'LIVE') {
      live.push(entry);
    } else if (entry.tournament.registrationStatus === 'FINISHED') {
      past.push(entry);
    } else {
      upcoming.push(entry);
    }
  }

  live.sort(compareByScheduleAsc);
  upcoming.sort(compareByScheduleAsc);
  past.sort((a, b) => compareByScheduleAsc(b, a));

  return {
    activeRegistrations,
    cancelledRegistrations,
    liveRegistrations: live,
    upcomingRegistrations: upcoming,
    pastRegistrations: past,
  };
}
