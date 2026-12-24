import { Link } from 'react-router-dom';
import { isRegistrationWindowOpen } from '@pitcheetah/shared/domain/sfv';
import type { RegistrationStatus } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { Badge, Button, DateColumn, Inline, Text } from '../../components/ui';
import type { BadgeTone } from '../../components/ui';
import styles from './Directory.module.css';
import { RegistrationBadge } from './RegistrationBadge';
import { TournamentMeta } from './TournamentMeta';
import type { DirectoryTournamentEntry, RegistrationSummary } from './types';

function statusBadgeTone(status: RegistrationStatus): BadgeTone {
  switch (status) {
    case 'LIVE':
      return 'live';
    case 'OPEN':
      return 'success';
    case 'WAITLIST':
      return 'warning';
    case 'FINISHED':
      return 'neutral';
    case 'CLOSED':
      return 'neutral';
    case 'CANCELLED':
      return 'danger';
  }
}
export function TournamentRow({
  event,
  tournament,
  registrations,
}: DirectoryTournamentEntry & { registrations?: RegistrationSummary[] }) {
  const { t, s2, locale } = useI18n();
  const statusLabel = (
    status: RegistrationStatus,
    remaining: number,
  ): string => {
    switch (status) {
      case 'LIVE':
        return t.common.live;
      case 'OPEN':
        return `${remaining} ${t.directory.spotsLeft}`;
      case 'WAITLIST':
        return t.common.waitlist;
      case 'FINISHED':
        return t.common.finished;
      case 'CLOSED':
        return t.common.closed;
      case 'CANCELLED':
        return s2.organizer.cancelledBadge;
    }
  };
  const remaining = Math.max(
    0,
    tournament.maxTeams - tournament.confirmedTeamsCount,
  );
  const regWindowOpen = isRegistrationWindowOpen({
    published: true,
    registrationOpensAt: event.registrationOpensAt,
  });
  const canRegisterNow =
    tournament.registrationOpen &&
    !tournament.schedulePublished &&
    regWindowOpen;
  const primaryHref = tournament.schedulePublished
    ? `/tournaments/${tournament.id}`
    : `/events/${event.id}`;

  const isFinished = tournament.registrationStatus === 'FINISHED';
  const dateTone = isFinished ? 'muted' : 'default';

  const finishedCtaLabel = tournament.showScoresPublicly
    ? t.directory.viewStandings
    : t.directory.viewSchedule;

  return (
    <article
      className={`${styles.row} ${isFinished ? styles.rowMuted : ''}`}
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
          <Link to={primaryHref} className={styles.titleLink}>
            <Text as="h3" size="base" weight="bold">
              {tournament.customName}
            </Text>
          </Link>
          <Badge tone="category">{t.categories[tournament.sfvCategory]}</Badge>
          <Badge tone={statusBadgeTone(tournament.registrationStatus)}>
            {statusLabel(tournament.registrationStatus, remaining)}
          </Badge>
          <RegistrationBadge
            tournamentId={tournament.id}
            registrations={registrations}
          />
        </Inline>
        <TournamentMeta event={event} tournament={tournament} />{' '}
      </div>

      <div className={styles.actionCol}>
        {isFinished ? (
          <Link to={`/tournaments/${tournament.id}`}>
            <Button variant="secondary" size="sm">
              {finishedCtaLabel}
            </Button>
          </Link>
        ) : canRegisterNow ? (
          <Link to={`/events/${event.id}/register?tournament=${tournament.id}`}>
            <Button variant="primary" size="sm">
              {s2.registerTeam}
            </Button>
          </Link>
        ) : tournament.schedulePublished ? (
          <Link to={`/tournaments/${tournament.id}`}>
            <Button variant="secondary" size="sm">
              {t.directory.viewSchedule}
            </Button>
          </Link>
        ) : (
          <Link to={`/events/${event.id}`}>
            <Button variant="ghost" size="sm">
              {t.directory.viewEvent}
            </Button>
          </Link>
        )}
      </div>
    </article>
  );
}
