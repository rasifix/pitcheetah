import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../../i18n/I18nContext';
import { Badge, DateColumn, Inline, Text } from '../../components/ui';
import styles from './Directory.module.css';
import { TournamentMeta } from './TournamentMeta';
import type { DirectoryTournamentEntry } from './types';

export function TournamentRow({ event, tournament }: DirectoryTournamentEntry) {
  const { t, locale } = useI18n();
  const remaining = Math.max(
    0,
    tournament.maxTeams - tournament.confirmedTeamsCount,
  );
  const isFinished = tournament.registrationStatus === 'FINISHED';
  const dateTone = isFinished ? 'muted' : 'default';
  const label =
    isFinished && tournament.showScoresPublicly
      ? t.directory.viewStandings
      : t.directory.viewSchedule;

  return (
    <Link
      to={`/tournaments/${tournament.id}`}
      className={`${styles.row} ${isFinished ? styles.rowMuted : ''}`}
      aria-label={`${tournament.customName} · ${label}`}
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
          {tournament.registrationStatus === 'OPEN' && (
            <Badge tone="success">
              {remaining} {t.directory.spotsLeft}
            </Badge>
          )}
          {tournament.registrationStatus === 'WAITLIST' && (
            <Badge tone="warning">{t.common.waitlist}</Badge>
          )}
        </Inline>
        <Inline gap={2} wrap align="center">
          <Text as="h3" size="base" weight="bold">
            {tournament.customName}
          </Text>
          <Badge tone="category">{t.categories[tournament.sfvCategory]}</Badge>
        </Inline>
        <TournamentMeta event={event} tournament={tournament} compact />
      </div>

      <FontAwesomeIcon
        className={styles.rowChevron}
        icon={faChevronRight}
        aria-hidden="true"
      />
    </Link>
  );
}
