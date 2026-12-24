import type { TeamRegistrationStatus } from '@pitcheetah/shared/domain/types';
import type { BadgeTone } from '../../components/ui';

export function regTone(status: TeamRegistrationStatus): BadgeTone {
  switch (status) {
    case 'PAID':
      return 'success';
    case 'CONFIRMED':
      return 'primary';
    case 'PENDING':
      return 'neutral';
    case 'WAITLISTED':
      return 'warning';
    case 'CANCELLED':
    case 'NO_SHOW':
      return 'danger';
  }
}
