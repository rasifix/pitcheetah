import type { ApiRegistrationDto } from '../../api/types';

export type RegistrationFilter =
  | 'ACTIVE'
  | 'PENDING'
  | 'CONFIRMED'
  | 'PAID'
  | 'WAITLISTED'
  | 'NO_SHOW'
  | 'CANCELLED';

export interface RegistrationFilterSummary {
  activeCount: number;
  pendingCount: number;
  confirmedCount: number;
  paidCount: number;
  waitlistedCount: number;
  noShowCount: number;
  cancelledCount: number;
  filteredRegs: ApiRegistrationDto[];
}

export function summarizeRegistrations(
  registrations: ApiRegistrationDto[],
  filter: RegistrationFilter,
): RegistrationFilterSummary {
  let activeCount = 0;
  let pendingCount = 0;
  let confirmedCount = 0;
  let paidCount = 0;
  let waitlistedCount = 0;
  let noShowCount = 0;
  let cancelledCount = 0;
  const filteredRegs: ApiRegistrationDto[] = [];

  for (const reg of registrations) {
    if (reg.status === 'CANCELLED') {
      cancelledCount++;
    } else {
      activeCount++;
      if (reg.status === 'PENDING') pendingCount++;
      else if (reg.status === 'CONFIRMED') confirmedCount++;
      else if (reg.status === 'PAID') paidCount++;
      else if (reg.status === 'WAITLISTED') waitlistedCount++;
      else if (reg.status === 'NO_SHOW') noShowCount++;
    }

    if (
      filter === 'ACTIVE'
        ? reg.status !== 'CANCELLED'
        : reg.status === filter
    ) {
      filteredRegs.push(reg);
    }
  }

  return {
    activeCount,
    pendingCount,
    confirmedCount,
    paidCount,
    waitlistedCount,
    noShowCount,
    cancelledCount,
    filteredRegs,
  };
}
