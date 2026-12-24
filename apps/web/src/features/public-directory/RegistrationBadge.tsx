import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nContext';
import { Badge } from '../../components/ui';
import type { RegistrationSummary } from './types';

export function RegistrationBadge({
  tournamentId,
  registrations = [],
}: {
  tournamentId: string;
  registrations?: RegistrationSummary[];
}) {
  const { ta } = useI18n();
  if (!registrations.length) return null;
  const myRegsLabel =
    registrations.length === 1
      ? ta.registeredOneTeamBadge
      : ta.registeredMultiTeamsBadge.replace(
          '{count}',
          String(registrations.length),
        );
  return (
    <Link
      to={`/trainer/registrations/${registrations[0].id}`}
      title={registrations.map((r) => r.teamName).join(', ')}
      data-testid={`trainer-registered-badge-${tournamentId}`}
    >
      <Badge tone="primary">✓ {myRegsLabel}</Badge>
    </Link>
  );
}
