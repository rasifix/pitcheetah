import { Link } from 'react-router-dom';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import { useI18n } from '../../i18n/I18nContext';
import { formatEntryFeeChf } from '../../components/domain/formatHelpers';
import { Text } from '../../components/ui';
import styles from './Directory.module.css';
import type { DirectoryTournamentEntry } from './types';

export function TournamentMeta({
  event,
  tournament,
}: DirectoryTournamentEntry) {
  const { t } = useI18n();
  const fee = formatEntryFeeChf(tournament.entryFeeChf);
  return (
    <Text size="xs" tone="muted" tabular>
      {isTournamentScheduled(tournament) ? `${tournament.startTime} · ` : ''}
      <Link to={`/events/${event.id}`} className={styles.eventLink}>
        {event.name}
      </Link>{' '}
      · {event.regionalAssociation} · {event.venue} ·{' '}
      {tournament.playersOnPitch} · {tournament.fieldCount} {t.common.field}
      {fee ? ` · ${fee}` : ''}
    </Text>
  );
}
