import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../../i18n/I18nContext';
import { formatTournamentLabel } from '../../components/domain/formatHelpers';
import { Badge, DateColumn, Inline, Text } from '../../components/ui';
import styles from './Directory.module.css';
import { TournamentMeta } from './TournamentMeta';
import type { DirectoryTournamentEntry } from './types';

export function TournamentRow({ event, tournament }: DirectoryTournamentEntry) {
  const { locale, t } = useI18n();
  const remaining = Math.max(
    0,
    tournament.maxTeams - tournament.confirmedTeamsCount,
  );
  const isFinished = tournament.registrationStatus === 'FINISHED';
  const isCancelled = tournament.registrationStatus === 'CANCELLED';
  const dateTone = isCancelled ? 'danger' : isFinished ? 'muted' : 'default';
  const label = isCancelled
    ? t.common.cancelled
    : isFinished && tournament.showScoresPublicly
      ? t.fields.standings
      : t.fields.schedule;
  const title = formatTournamentLabel(tournament, t);
  const cancelReason = tournament.cancellationReason ?? event.cancellationReason;

  return (
    <Link
      to={`/tournaments/${tournament.id}`}
      className={`${styles.row} ${isFinished || isCancelled ? styles.rowMuted : ''}`}
      aria-label={`${title} · ${label}`}
      data-testid={`directory-tournament-row-${tournament.id}`}
      data-tournament-date={tournament.date || event.startDate}
    >
      <DateColumn
        date={tournament.date || event.startDate}
        locale={locale}
        tone={dateTone}
      />

      <div className={styles.mainCol}>
        <Inline gap={2} wrap align="center">
          <Text size="xs" weight="medium" tone="muted">
            {event.name}
          </Text>
          {isCancelled && <Badge tone="danger">{t.common.cancelled}</Badge>}
          {tournament.registrationStatus === 'OPEN' && (
            <Badge tone="success">
              {remaining} {t.directory.spotsLeft}
            </Badge>
          )}
          {tournament.registrationStatus === 'WAITLIST' && (
            <Badge tone="warning">{t.registrationStatuses.WAITLISTED}</Badge>
          )}
        </Inline>
        <Inline gap={2} wrap align="center">
          <Text as="h3" size="base" weight="bold">
            {title}
          </Text>
        </Inline>
        <TournamentMeta event={event} tournament={tournament} compact />
        {isCancelled && cancelReason && (
          <Text size="xs" tone="danger">
            {t.event.cancellationReasonPrefix}: {cancelReason}
          </Text>
        )}
      </div>

      <FontAwesomeIcon
        className={styles.rowChevron}
        icon={faChevronRight}
        aria-hidden="true"
      />
    </Link>
  );
}
