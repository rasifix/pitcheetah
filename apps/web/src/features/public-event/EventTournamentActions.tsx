import { Link } from 'react-router-dom';
import type { PublicEventSnapshotDto, PublicTournamentSummaryDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import { Badge, Button, Inline } from '../../components/ui';

export function EventTournamentActions({
  eventId,
  tournament,
  registrationWindowOpen,
  registrationDeadlinePassed,
  registrationOpensAt,
  registrationClosesAt,
}: {
  eventId: string;
  tournament: PublicTournamentSummaryDto;
  registrationWindowOpen: boolean;
  registrationDeadlinePassed: boolean;
  registrationOpensAt?: PublicEventSnapshotDto['registrationOpensAt'];
  registrationClosesAt?: PublicEventSnapshotDto['registrationClosesAt'];
}) {
  const { t } = useI18n();
  return (
    <Inline gap={2} wrap>
      {tournament.registrationOpen &&
        !tournament.schedulePublished &&
        (registrationWindowOpen ? (
          <Link to={`/events/${eventId}/register?tournament=${tournament.id}`}>
            <Button variant="primary" size="sm">
              {t.directory.registerShort}
            </Button>
          </Link>
        ) : registrationDeadlinePassed ? (
          <Badge tone="neutral">
            {registrationClosesAt
              ? `${t.registration.closedNotice} ${registrationClosesAt.replace('T', ' ').slice(0, 16)}`
              : t.registration.closedWithoutDeadline}
          </Badge>
        ) : (
          <Badge tone="neutral">
            {t.fields.registrationOpensAt}{' '}
            {registrationOpensAt?.replace('T', ' ').slice(0, 16)}
          </Badge>
        ))}
      {tournament.schedulePublished && (
        <Link to={`/tournaments/${tournament.id}`}>
          <Button
            variant={tournament.registrationStatus === 'LIVE' ? 'primary' : 'secondary'}
            size="sm"
          >
            {tournament.registrationStatus === 'LIVE'
              ? t.common.viewLive
              : tournament.registrationStatus === 'FINISHED'
                ? tournament.showScoresPublicly
                  ? t.fields.standings
                  : t.fields.schedule
                : t.fields.schedule}
          </Button>
        </Link>
      )}
    </Inline>
  );
}
