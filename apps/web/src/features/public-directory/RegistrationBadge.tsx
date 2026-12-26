import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../../i18n/I18nContext';
import { Badge } from '../../components/ui';
import styles from './Directory.module.css';
import type { RegistrationSummary } from './types';

export function RegistrationBadge({
  tournamentId,
  registrations = [],
  compact = false,
}: {
  tournamentId: string;
  registrations?: RegistrationSummary[];
  compact?: boolean;
}) {
  const { t } = useI18n();
  if (!registrations.length) return null;
  const myRegsLabel =
    registrations.length === 1
      ? t.registration.registeredOneTeamBadge
      : t.registration.registeredMultiTeamsBadge.replace(
          '{count}',
          String(registrations.length),
        );
  if (compact) {
    return (
      <Link
        to={`/trainer/registrations/${registrations[0].id}`}
        className={styles.registrationIndicator}
        aria-label={myRegsLabel}
        title={registrations.map((registration) => registration.teamName).join(', ')}
        data-testid={`trainer-registered-badge-${tournamentId}`}
      >
        <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
      </Link>
    );
  }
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
