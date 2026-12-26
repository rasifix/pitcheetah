import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLocationDot } from '@fortawesome/free-solid-svg-icons';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import { useI18n } from '../../i18n/I18nContext';
import { formatEntryFeeChf } from '../../components/domain/formatHelpers';
import { Text } from '../../components/ui';
import styles from './Directory.module.css';
import type { DirectoryTournamentEntry } from './types';

export function TournamentMeta({
  event,
  tournament,
  compact = false,
}: DirectoryTournamentEntry & { compact?: boolean }) {
  const { t } = useI18n();
  if (compact) {
    return (
      <Text size="xs" tone="muted" tabular>
        <span className={styles.locationMeta}>
          <FontAwesomeIcon
            className={styles.locationPin}
            icon={faLocationDot}
            aria-hidden="true"
          />
          <span>
            {event.venue}
            {isTournamentScheduled(tournament)
              ? ` · ${tournament.startTime}`
              : ''}
          </span>
        </span>
      </Text>
    );
  }

  const fee = formatEntryFeeChf(tournament.entryFeeChf);
  return (
    <Text size="xs" tone="muted" tabular>
      {isTournamentScheduled(tournament) ? `${tournament.startTime} · ` : ''}
      {event.name}{' '}
      · {event.regionalAssociation} · {event.venue} ·{' '}
      {tournament.playersOnPitch} · {tournament.fieldCount} {t.common.field}
      {fee ? ` · ${fee}` : ''}
    </Text>
  );
}
